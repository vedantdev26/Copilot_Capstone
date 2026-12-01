'use strict';

const { randomUUID } = require('node:crypto');
const { NotFoundError } = require('./errors');
const { validateTaskInput, validateStatus } = require('./validation');

function createTaskService(store, { now = () => new Date().toISOString(), generateId = randomUUID } = {}) {
  const findIndex = (tasks, id) => {
    const index = tasks.findIndex((task) => task.id === id);
    if (index === -1) {
      throw new NotFoundError('Task not found');
    }
    return index;
  };

  // Replaces one task by id and returns the stored result.
  const updateTask = (id, change) =>
    store.mutate((tasks) => {
      const index = findIndex(tasks, id);
      tasks[index] = { ...tasks[index], ...change };
      return { tasks, result: tasks[index] };
    });

  async function list() {
    return store.all();
  }

  async function get(id) {
    const tasks = store.all();
    return tasks[findIndex(tasks, id)];
  }

  async function create(input) {
    const { title, description } = validateTaskInput(input);
    const task = { id: generateId(), title, description, status: 'pending', createdAt: now() };
    return store.mutate((tasks) => {
      tasks.push(task);
      return { tasks, result: task };
    });
  }

  async function update(id, input) {
    return updateTask(id, validateTaskInput(input));
  }

  async function setStatus(id, input) {
    return updateTask(id, { status: validateStatus(input) });
  }

  async function remove(id) {
    return store.mutate((tasks) => {
      const index = findIndex(tasks, id);
      tasks.splice(index, 1);
      return { tasks, result: undefined };
    });
  }

  return { list, get, create, update, setStatus, remove };
}

module.exports = { createTaskService };
