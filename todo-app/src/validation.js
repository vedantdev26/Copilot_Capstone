'use strict';

const { ValidationError } = require('./errors');

const TITLE_MAX = 200;
const DESCRIPTION_MAX = 1000;
const STATUSES = ['pending', 'completed'];

function assertObject(input) {
  if (input === null || typeof input !== 'object' || Array.isArray(input)) {
    throw new ValidationError('Request body must be a JSON object');
  }
}

function validateTaskInput(input) {
  assertObject(input);

  const title = typeof input.title === 'string' ? input.title.trim() : '';
  if (!title) {
    throw new ValidationError('title is required and must not be empty');
  }
  if (title.length > TITLE_MAX) {
    throw new ValidationError(`title must be at most ${TITLE_MAX} characters`);
  }

  let description = input.description;
  if (description === undefined || description === null) {
    description = '';
  }
  if (typeof description !== 'string') {
    throw new ValidationError('description must be a string');
  }
  description = description.trim();
  if (description.length > DESCRIPTION_MAX) {
    throw new ValidationError(`description must be at most ${DESCRIPTION_MAX} characters`);
  }

  return { title, description };
}

function validateStatus(input) {
  assertObject(input);
  if (!STATUSES.includes(input.status)) {
    throw new ValidationError(`status must be one of: ${STATUSES.join(', ')}`);
  }
  return input.status;
}

module.exports = { validateTaskInput, validateStatus, TITLE_MAX, DESCRIPTION_MAX, STATUSES };
