import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const cliPath = fileURLToPath(new URL('../src/cli.ts', import.meta.url));

function run(args: string[]) {
  return spawnSync(process.execPath, ['--experimental-strip-types', cliPath, ...args], {
    encoding: 'utf8',
  });
}

test('cli prints one slug per line', () => {
  const result = run(['Hello World', 'Crème Brûlée']);
  assert.equal(result.status, 0);
  assert.equal(result.stdout, 'hello-world\ncreme-brulee\n');
});

test('cli honours --max and --sep', () => {
  const result = run(['--max', '12', '--sep', '_', 'hello world again']);
  assert.equal(result.stdout, 'hello_world\n');
});

test('cli adds suffixes with --unique', () => {
  const result = run(['-u', 'Hello World', 'Hello World', 'Hello World']);
  assert.equal(result.stdout, 'hello-world\nhello-world-2\nhello-world-3\n');
});

test('cli emits json with --json', () => {
  const result = run(['-j', '-u', 'Hello World', 'Hello World']);
  assert.deepEqual(JSON.parse(result.stdout), ['hello-world', 'hello-world-2']);
});

test('cli exits 2 on bad input', () => {
  assert.equal(run(['--nope']).status, 2);
  assert.equal(run([]).status, 2);
  assert.equal(run(['--max']).status, 2);
});

test('cli prints usage on --help', () => {
  const result = run(['--help']);
  assert.equal(result.status, 0);
  assert.equal(result.stdout.startsWith('usage: slugify'), true);
});
