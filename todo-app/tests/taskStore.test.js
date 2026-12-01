'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { createTaskStore } = require('../src/taskStore');

async function tempFile(t) {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'todo-store-'));
  t.after(() => fs.rm(dir, { recursive: true, force: true }));
  return path.join(dir, 'data', 'tasks.json');
}

const add = (item) => (tasks) => {
  tasks.push(item);
  return { tasks, result: item };
};

test('starts empty when the data file is missing', async (t) => {
  const store = await createTaskStore(await tempFile(t));
  assert.deepEqual(store.all(), []);
});

test('starts empty when the data file is empty', async (t) => {
  const file = await tempFile(t);
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, '  \n');
  const store = await createTaskStore(file);
  assert.deepEqual(store.all(), []);
});

test('fails with a clear message on a corrupt file and does not modify it', async (t) => {
  const file = await tempFile(t);
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, '{not json');
  await assert.rejects(createTaskStore(file), /corrupt/);
  assert.equal(await fs.readFile(file, 'utf8'), '{not json');
});

test('rejects a data file that is not a JSON array', async (t) => {
  const file = await tempFile(t);
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, '{"a":1}');
  await assert.rejects(createTaskStore(file), /expected a JSON array/);
});

test('persists changes so a new store sees them', async (t) => {
  const file = await tempFile(t);
  const store = await createTaskStore(file);
  await store.mutate(add({ id: '1', title: 'A' }));
  const reopened = await createTaskStore(file);
  assert.deepEqual(reopened.all(), [{ id: '1', title: 'A' }]);
});

test('concurrent mutations lose no update', async (t) => {
  const store = await createTaskStore(await tempFile(t));
  await Promise.all(Array.from({ length: 25 }, (_, i) => store.mutate(add({ id: String(i) }))));
  assert.equal(store.all().length, 25);
});

test('a failing mutation leaves the data unchanged and the queue usable', async (t) => {
  const store = await createTaskStore(await tempFile(t));
  await store.mutate(add({ id: '1' }));
  await assert.rejects(
    store.mutate(() => {
      throw new Error('boom');
    }),
    /boom/,
  );
  await store.mutate(add({ id: '2' }));
  assert.deepEqual(store.all().map((task) => task.id), ['1', '2']);
});

test('all() returns copies so callers cannot change stored data', async (t) => {
  const store = await createTaskStore(await tempFile(t));
  await store.mutate(add({ id: '1', title: 'A' }));
  store.all()[0].title = 'changed';
  assert.equal(store.all()[0].title, 'A');
});
