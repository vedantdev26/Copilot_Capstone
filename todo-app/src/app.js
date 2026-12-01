'use strict';

const fs = require('node:fs/promises');
const path = require('node:path');
const {
  AppError,
  BadRequestError,
  NotFoundError,
  MethodNotAllowedError,
  PayloadTooLargeError,
  UnsupportedMediaTypeError,
} = require('./errors');

const MAX_BODY_BYTES = 10 * 1024;
const CONTENT_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.ico': 'image/x-icon',
  '.svg': 'image/svg+xml',
};

function sendJson(res, status, body, headers = {}) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', ...headers });
  res.end(body === undefined ? '' : JSON.stringify(body));
}

function sendError(res, err, logger) {
  if (!(err instanceof AppError)) {
    logger(`Unexpected error: ${err.message}`);
    sendJson(res, 500, { error: { code: 'INTERNAL_ERROR', message: 'Internal server error' } });
    return;
  }
  const headers = {};
  if (err instanceof MethodNotAllowedError) {
    headers.Allow = err.allowed.join(', ');
  }
  if (err instanceof PayloadTooLargeError) {
    headers.Connection = 'close';
  }
  sendJson(res, err.status, { error: { code: err.code, message: err.message } }, headers);
}

function parsePathname(target) {
  try {
    return new URL(target, 'http://localhost').pathname;
  } catch (err) {
    throw new BadRequestError('Invalid request URL');
  }
}

async function readJsonBody(req) {
  const contentType = req.headers['content-type'] || '';
  if (!contentType.toLowerCase().startsWith('application/json')) {
    throw new UnsupportedMediaTypeError();
  }
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) {
      throw new PayloadTooLargeError();
    }
    chunks.push(chunk);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch (err) {
    throw new BadRequestError('Request body is not valid JSON');
  }
}

function matchApiRoute(pathname, method, service) {
  const collection = /^\/api\/tasks\/?$/.exec(pathname);
  const item = /^\/api\/tasks\/([^/]+)\/?$/.exec(pathname);
  const status = /^\/api\/tasks\/([^/]+)\/status\/?$/.exec(pathname);

  const routes = collection
    ? {
        GET: () => ({ handler: () => service.list(), code: 200 }),
        POST: () => ({ handler: (body) => service.create(body), code: 201, body: true }),
      }
    : item
      ? {
          GET: () => ({ handler: () => service.get(item[1]), code: 200 }),
          PUT: () => ({ handler: (body) => service.update(item[1], body), code: 200, body: true }),
          DELETE: () => ({ handler: () => service.remove(item[1]), code: 204 }),
        }
      : status
        ? { PATCH: () => ({ handler: (body) => service.setStatus(status[1], body), code: 200, body: true }) }
        : null;

  if (!routes) {
    throw new NotFoundError('Route not found');
  }
  if (!routes[method]) {
    throw new MethodNotAllowedError(Object.keys(routes));
  }
  return routes[method]();
}

async function handleApi(req, res, pathname, service) {
  const route = matchApiRoute(pathname, req.method, service);
  const body = route.body ? await readJsonBody(req) : undefined;
  const result = await route.handler(body);
  sendJson(res, route.code, route.code === 204 ? undefined : result);
}

async function handleStatic(req, res, pathname, publicDir) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    throw new MethodNotAllowedError(['GET', 'HEAD']);
  }
  let relative;
  try {
    relative = decodeURIComponent(pathname === '/' ? '/index.html' : pathname);
  } catch (err) {
    throw new NotFoundError();
  }
  const root = path.resolve(publicDir);
  const filePath = path.resolve(root, `.${relative}`);
  if (relative.includes('\0') || !filePath.startsWith(root + path.sep)) {
    throw new NotFoundError();
  }
  let data;
  try {
    data = await fs.readFile(filePath);
  } catch (err) {
    throw new NotFoundError();
  }
  const type = CONTENT_TYPES[path.extname(filePath).toLowerCase()] || 'application/octet-stream';
  res.writeHead(200, { 'Content-Type': type });
  res.end(req.method === 'HEAD' ? undefined : data);
}

function createApp({ service, publicDir, logger = () => {} }) {
  return async function handler(req, res) {
    res.setHeader('Content-Security-Policy', "default-src 'self'");
    res.setHeader('X-Content-Type-Options', 'nosniff');
    let pathname = '(invalid url)';
    res.on('finish', () => logger(`${req.method} ${pathname} ${res.statusCode}`));
    try {
      pathname = parsePathname(req.url);
      if (pathname === '/api' || pathname.startsWith('/api/')) {
        await handleApi(req, res, pathname, service);
      } else {
        await handleStatic(req, res, pathname, publicDir);
      }
    } catch (err) {
      sendError(res, err, logger);
    }
  };
}

module.exports = { createApp, MAX_BODY_BYTES };
