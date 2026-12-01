'use strict';

const fs = require('node:fs/promises');
const path = require('node:path');

async function loadTasks(filePath) {
  let raw;
  try {
    raw = await fs.readFile(filePath, 'utf8');
  } catch (err) {
    if (err.code === 'ENOENT') {
      return [];
    }
    throw err;
  }
  if (raw.trim() === '') {
    return [];
  }
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    throw new Error(`Data file ${filePath} is corrupt (invalid JSON). Fix or remove it manually.`);
  }
  if (!Array.isArray(parsed)) {
    throw new Error(`Data file ${filePath} is corrupt (expected a JSON array). Fix or remove it manually.`);
  }
  return parsed;
}

// Write to a temp file and rename so a crash never leaves a half-written data file.
async function saveTasks(filePath, tasks) {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  const tmpPath = `${filePath}.tmp`;
  await fs.writeFile(tmpPath, JSON.stringify(tasks, null, 2), 'utf8');
  await fs.rename(tmpPath, filePath);
}

const copy = (tasks) => tasks.map((task) => ({ ...task }));

async function createTaskStore(filePath) {
  let tasks = await loadTasks(filePath);
  let queue = Promise.resolve();

  function all() {
    return copy(tasks);
  }

  // Every change runs through one queue so concurrent requests cannot lose updates.
  // fn receives a copy of the tasks and returns { tasks, result }; memory changes only after the save succeeds.
  function mutate(fn) {
    const run = queue.then(async () => {
      const { tasks: next, result } = fn(copy(tasks));
      await saveTasks(filePath, next);
      tasks = next;
      return result;
    });
    queue = run.catch(() => {});
    return run;
  }

  return { all, mutate };
}

module.exports = { createTaskStore };
