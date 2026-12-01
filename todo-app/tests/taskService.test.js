'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { createTaskService } = require('../src/taskService');
const { ValidationError, NotFoundError } = require('../src/errors');

function fakeStore() {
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

function newService() {
  let counter = 0;
  return createTaskService(fakeStore(), {
    now: () => '2026-01-01T00:00:00.000Z',
    generateId: () => `id-${++counter}`,
  });
}

test('create returns a pending task with id and timestamp', async () => {
  const service = newService();
  const task = await service.create({ title: ' Write tests ', description: 'unit' });
  assert.deepEqual(task, {
    id: 'id-1',
    title: 'Write tests',
    description: 'unit',
    status: 'pending',
    createdAt: '2026-01-01T00:00:00.000Z',
  });
});

test('create rejects an empty title', async () => {
  const service = newService();
  await assert.rejects(service.create({ title: '  ' }), ValidationError);
  assert.deepEqual(await service.list(), []);
});

test('list returns tasks oldest first', async () => {
  const service = newService();
  await service.create({ title: 'first' });
  await service.create({ title: 'second' });
  assert.deepEqual((await service.list()).map((task) => task.title), ['first', 'second']);
});

test('get returns a task and throws NotFoundError for an unknown id', async () => {
  const service = newService();
  const created = await service.create({ title: 'A' });
  assert.deepEqual(await service.get(created.id), created);
  await assert.rejects(service.get('missing'), NotFoundError);
});

test('update changes title and description but keeps id, status and createdAt', async () => {
  const service = newService();
  const created = await service.create({ title: 'A' });
  const updated = await service.update(created.id, { title: 'B', description: 'details', status: 'completed' });
  assert.equal(updated.title, 'B');
  assert.equal(updated.description, 'details');
  assert.equal(updated.status, 'pending');
  assert.equal(updated.id, created.id);
  assert.equal(updated.createdAt, created.createdAt);
});

test('update validates input and reports unknown ids', async () => {
  const service = newService();
  const created = await service.create({ title: 'A' });
  await assert.rejects(service.update(created.id, { title: '' }), ValidationError);
  await assert.rejects(service.update('missing', { title: 'B' }), NotFoundError);
  assert.equal((await service.get(created.id)).title, 'A');
});

test('setStatus toggles between completed and pending', async () => {
  const service = newService();
  const created = await service.create({ title: 'A' });
  assert.equal((await service.setStatus(created.id, { status: 'completed' })).status, 'completed');
  assert.equal((await service.setStatus(created.id, { status: 'pending' })).status, 'pending');
});

test('setStatus rejects invalid status and unknown ids', async () => {
  const service = newService();
  const created = await service.create({ title: 'A' });
  await assert.rejects(service.setStatus(created.id, { status: 'done' }), ValidationError);
  await assert.rejects(service.setStatus('missing', { status: 'completed' }), NotFoundError);
});

test('remove deletes a task and reports unknown ids', async () => {
  const service = newService();
  const created = await service.create({ title: 'A' });
  await service.remove(created.id);
  assert.deepEqual(await service.list(), []);
  await assert.rejects(service.remove(created.id), NotFoundError);
});
