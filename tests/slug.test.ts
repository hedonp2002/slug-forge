import test from 'node:test';
import assert from 'node:assert/strict';

import { DEFAULT_MAX, SlugRegistry, slugify, transliterate, truncate } from '../src/slug.ts';

test('transliterate folds accented latin text', () => {
  assert.equal(transliterate('Crème Brûlée'), 'creme brulee');
  assert.equal(transliterate('Straße'), 'strasse');
  assert.equal(transliterate('Łódź'), 'lodz');
});

test('slugify joins lowercase words with a dash', () => {
  assert.equal(slugify('Hello World'), 'hello-world');
  assert.equal(slugify('  Hello,   World!  '), 'hello-world');
});

test('slugify drops apostrophes instead of splitting', () => {
  assert.equal(slugify("It's a Test"), 'its-a-test');
});

test('slugify collapses punctuation runs', () => {
  assert.equal(slugify('node.ts --experimental/strip'), 'node-ts-experimental-strip');
});

test('slugify returns an empty string for empty or symbol-only titles', () => {
  assert.equal(slugify(''), '');
  assert.equal(slugify('!!!'), '');
});

test('truncate keeps whole words when it can', () => {
  assert.equal(truncate('hello-world-again', 12, '-'), 'hello-world');
  assert.equal(truncate('hello-world-again', 11, '-'), 'hello-world');
  assert.equal(truncate('hello-world-again', 5, '-'), 'hello');
  assert.equal(truncate('short', 40, '-'), 'short');
});

test('slugify enforces the default limit', () => {
  const slug = slugify('a'.repeat(120));
  assert.equal(slug.length <= DEFAULT_MAX, true);
});

test('slugify honours a custom separator', () => {
  assert.equal(slugify('Hello World', { separator: '_' }), 'hello_world');
});

test('slugify rejects bad limits and separators', () => {
  assert.throws(() => slugify('x', { max: 0 }), RangeError);
  assert.throws(() => slugify('x', { separator: '/' }), RangeError);
});

test('registry hands out suffixes in order', () => {
  const registry = new SlugRegistry();
  assert.equal(registry.reserve('hello-world'), 'hello-world');
  assert.equal(registry.reserve('hello-world'), 'hello-world-2');
  assert.equal(registry.reserve('hello-world'), 'hello-world-3');
  assert.equal(registry.size, 3);
  assert.equal(registry.has('hello-world-2'), true);
});

test('registry keeps the suffix inside the limit', () => {
  const registry = new SlugRegistry();
  assert.equal(registry.reserve('hello-world-again', { max: 16 }), 'hello-world');
  const second = registry.reserve('hello-world-again', { max: 16 });
  assert.equal(second, 'hello-world-2');
  assert.equal(second.length <= 16, true);
});

test('registry falls back for empty titles', () => {
  const registry = new SlugRegistry();
  assert.equal(registry.reserve(''), 'untitled');
  assert.equal(registry.reserve(''), 'untitled-2');
});
