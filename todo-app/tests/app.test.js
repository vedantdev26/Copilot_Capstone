'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { EventEmitter } = require('node:events');
const { Readable } = require('node:stream');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { createApp, MAX_BODY_BYTES } = require('../src/app');
const { createTaskService } = require('../src/taskService');

function memoryStore() {
  let tasks = [];
  return {
    all: () => tasks.map((task) => ({ ...task })),
    async mutate(fn) {
      const { tasks: next, result } = fn(tasks.map((task) => ({ ...task })));
      tasks = next;
      return result;
    },
  };
}

function fakeRequest({ method = 'GET', url = '/', headers = {}, body }) {
  const chunks = body === undefined ? [] : [Buffer.from(typeof body === 'string' ? body : JSON.stringify(body))];
  return Object.assign(Readable.from(chunks), { method, url, headers });
}

function fakeResponse() {
  const res = new EventEmitter();
  res.headers = {};
  res.body = '';
  res.setHeader = (name, value) => {
    res.headers[name.toLowerCase()] = value;
  };
  res.writeHead = (status, headers = {}) => {
    res.statusCode = status;
    for (const [name, value] of Object.entries(headers)) {
      res.setHeader(name, value);
    }
  };
  res.end = (data) => {
    res.body = data ? data.toString() : '';
    res.emit('finish');
  };
  return res;
}

async function setup(t, service) {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'todo-app-'));
  t.after(() => fs.rm(dir, { recursive: true, force: true }));
  const publicDir = path.join(dir, 'public');
  await fs.mkdir(publicDir);
  await fs.writeFile(path.join(publicDir, 'index.html'), '<h1>hello</h1>');
  await fs.writeFile(path.join(dir, 'secret.txt'), 'top secret');

  const logs = [];
  const handler = createApp({
    service: service || createTaskService(memoryStore()),
    publicDir,
    logger: (line) => logs.push(line),
  });

  async function call(options) {
    const res = fakeResponse();
    await handler(fakeRequest(options), res);
    const isJson = String(res.headers['content-type'] || '').startsWith('application/json');
    return { status: res.statusCode, headers: res.headers, body: res.body, json: isJson && res.body ? JSON.parse(res.body) : undefined };
  }
  return { call, logs };
}

const json = { 'content-type': 'application/json' };

test('full task lifecycle through the API', async (t) => {
  const { call } = await setup(t);

  const created = await call({ method: 'POST', url: '/api/tasks', headers: json, body: { title: 'A', description: 'd' } });
  assert.equal(created.status, 201);
  assert.equal(created.json.status, 'pending');
  const id = created.json.id;

  assert.deepEqual((await call({ url: '/api/tasks' })).json.map((task) => task.id), [id]);
  assert.equal((await call({ url: `/api/tasks/${id}` })).status, 200);

  const updated = await call({ method: 'PUT', url: `/api/tasks/${id}`, headers: json, body: { title: 'B' } });
  assert.equal(updated.status, 200);
  assert.equal(updated.json.title, 'B');

  const done = await call({ method: 'PATCH', url: `/api/tasks/${id}/status`, headers: json, body: { status: 'completed' } });
  assert.equal(done.json.status, 'completed');

  const removed = await call({ method: 'DELETE', url: `/api/tasks/${id}` });
  assert.equal(removed.status, 204);
  assert.equal(removed.body, '');
  assert.equal((await call({ url: `/api/tasks/${id}` })).status, 404);
});

test('returns 404 NOT_FOUND for unknown task ids and unknown API routes', async (t) => {
  const { call } = await setup(t);
  const unknownTask = await call({ url: '/api/tasks/nope' });
  assert.equal(unknownTask.status, 404);
  assert.equal(unknownTask.json.error.code, 'NOT_FOUND');
  assert.equal((await call({ method: 'DELETE', url: '/api/tasks/nope' })).status, 404);
  assert.equal((await call({ url: '/api/unknown' })).status, 404);
  assert.equal((await call({ url: '/api/tasks/a/b/c' })).status, 404);
});

test('returns 400 VALIDATION_ERROR for an empty title and invalid status', async (t) => {
  const { call } = await setup(t);
  const empty = await call({ method: 'POST', url: '/api/tasks', headers: json, body: { title: '   ' } });
  assert.equal(empty.status, 400);
  assert.equal(empty.json.error.code, 'VALIDATION_ERROR');

  const created = await call({ method: 'POST', url: '/api/tasks', headers: json, body: { title: 'A' } });
  const badStatus = await call({ method: 'PATCH', url: `/api/tasks/${created.json.id}/status`, headers: json, body: { status: 'done' } });
  assert.equal(badStatus.status, 400);
});

test('returns 400 BAD_REQUEST for malformed JSON', async (t) => {
  const { call } = await setup(t);
  const res = await call({ method: 'POST', url: '/api/tasks', headers: json, body: '{oops' });
  assert.equal(res.status, 400);
  assert.equal(res.json.error.code, 'BAD_REQUEST');
});

test('returns 415 when Content-Type is not JSON', async (t) => {
  const { call } = await setup(t);
  const res = await call({ method: 'POST', url: '/api/tasks', headers: { 'content-type': 'text/plain' }, body: 'x' });
  assert.equal(res.status, 415);
  assert.equal(res.json.error.code, 'UNSUPPORTED_MEDIA_TYPE');
});

test('returns 413 for an oversized body', async (t) => {
  const { call } = await setup(t);
  const body = JSON.stringify({ title: 'x'.repeat(MAX_BODY_BYTES) });
  const res = await call({ method: 'POST', url: '/api/tasks', headers: json, body });
  assert.equal(res.status, 413);
  assert.equal(res.headers.connection, 'close');
});

test('returns 405 with an Allow header for unsupported methods', async (t) => {
  const { call } = await setup(t);
  const res = await call({ method: 'DELETE', url: '/api/tasks' });
  assert.equal(res.status, 405);
  assert.equal(res.headers.allow, 'GET, POST');
});

test('regression: a malformed request URL returns 400 instead of crashing', async (t) => {
  const { call, logs } = await setup(t);
  const res = await call({ url: '//[' });
  assert.equal(res.status, 400);
  assert.equal(res.json.error.code, 'BAD_REQUEST');
  assert.match(logs[0], /400/);
});

test('hides internal error details behind a generic 500', async (t) => {
  const failing = { list: async () => { throw new Error('secret disk path'); } };
  const { call, logs } = await setup(t, failing);
  const res = await call({ url: '/api/tasks' });
  assert.equal(res.status, 500);
  assert.equal(res.json.error.code, 'INTERNAL_ERROR');
  assert.ok(!res.body.includes('secret disk path'));
  assert.ok(logs.some((line) => line.includes('secret disk path')));
});

test('serves the UI with security headers and blocks path traversal', async (t) => {
  const { call } = await setup(t);
  const index = await call({ url: '/' });
  assert.equal(index.status, 200);
  assert.equal(index.body, '<h1>hello</h1>');
  assert.equal(index.headers['content-security-policy'], "default-src 'self'");
  assert.equal(index.headers['x-content-type-options'], 'nosniff');

  assert.equal((await call({ url: '/missing.js' })).status, 404);
  const traversal = await call({ url: '/..%2fsecret.txt' });
  assert.equal(traversal.status, 404);
  assert.ok(!traversal.body.includes('top secret'));
  assert.equal((await call({ method: 'POST', url: '/', headers: json, body: {} })).status, 405);
});

test('API responses carry the security headers and no CORS headers', async (t) => {
  const { call } = await setup(t);
  const res = await call({ url: '/api/tasks' });
  assert.equal(res.headers['x-content-type-options'], 'nosniff');
  assert.equal(res.headers['access-control-allow-origin'], undefined);
});
