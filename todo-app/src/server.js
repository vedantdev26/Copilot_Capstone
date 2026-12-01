'use strict';

const http = require('node:http');
const path = require('node:path');
const { createTaskStore } = require('./taskStore');
const { createTaskService } = require('./taskService');
const { createApp } = require('./app');

function readPort(value) {
  if (value === undefined) {
    return 3000;
  }
  const port = Number(value);
  if (!Number.isInteger(port) || port < 0 || port > 65535) {
    throw new Error(`Invalid PORT "${value}"`);
  }
  return port;
}

async function main() {
  const port = readPort(process.env.PORT);
  const host = process.env.HOST || '127.0.0.1';
  const dataFile = process.env.DATA_FILE || path.join(__dirname, '..', 'data', 'tasks.json');

  const store = await createTaskStore(dataFile);
  const service = createTaskService(store);
  const app = createApp({
    service,
    publicDir: path.join(__dirname, '..', 'public'),
    logger: (line) => console.log(line),
  });

  const server = http.createServer(app);
  server.on('error', (err) => {
    console.error(`Failed to start: ${err.message}`);
    process.exit(1);
  });
  server.listen(port, host, () => {
    console.log(`To-Do app listening on http://${host}:${port} (data: ${dataFile})`);
  });
}

main().catch((err) => {
  console.error(`Failed to start: ${err.message}`);
  process.exit(1);
});
