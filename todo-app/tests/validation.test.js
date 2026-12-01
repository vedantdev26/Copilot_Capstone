'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { validateTaskInput, validateStatus, TITLE_MAX, DESCRIPTION_MAX } = require('../src/validation');
const { ValidationError } = require('../src/errors');

test('accepts a title and optional description and trims both', () => {
  assert.deepEqual(validateTaskInput({ title: '  Buy milk ', description: ' 2 litres ' }), {
    title: 'Buy milk',
    description: '2 litres',
  });
});

test('description defaults to an empty string', () => {
  assert.deepEqual(validateTaskInput({ title: 'A' }), { title: 'A', description: '' });
  assert.deepEqual(validateTaskInput({ title: 'A', description: null }), { title: 'A', description: '' });
});

for (const [name, input] of [
  ['missing title', {}],
  ['empty title', { title: '' }],
  ['whitespace-only title', { title: '   ' }],
  ['non-string title', { title: 42 }],
  ['non-string description', { title: 'A', description: 5 }],
  ['title above the limit', { title: 'x'.repeat(TITLE_MAX + 1) }],
  ['description above the limit', { title: 'A', description: 'x'.repeat(DESCRIPTION_MAX + 1) }],
  ['null body', null],
  ['array body', []],
]) {
  test(`rejects ${name}`, () => {
    assert.throws(() => validateTaskInput(input), ValidationError);
  });
}

test('accepts values exactly at the limits', () => {
  const result = validateTaskInput({ title: 'x'.repeat(TITLE_MAX), description: 'y'.repeat(DESCRIPTION_MAX) });
  assert.equal(result.title.length, TITLE_MAX);
  assert.equal(result.description.length, DESCRIPTION_MAX);
});

test('validateStatus accepts pending and completed only', () => {
  assert.equal(validateStatus({ status: 'pending' }), 'pending');
  assert.equal(validateStatus({ status: 'completed' }), 'completed');
  assert.throws(() => validateStatus({ status: 'done' }), ValidationError);
  assert.throws(() => validateStatus({}), ValidationError);
  assert.throws(() => validateStatus(null), ValidationError);
});
