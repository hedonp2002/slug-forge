#!/usr/bin/env node
import { pathToFileURL } from 'node:url';
import { DEFAULT_MAX, SlugRegistry, slugify } from './slug.ts';

const VERSION = '0.1.0';

const USAGE = `usage: slugify [options] <title...>

options:
  -m, --max <n>     cut slugs to n characters (default ${DEFAULT_MAX})
  -s, --sep <char>  word separator: - _ . ~ (default -)
  -u, --unique      append -2, -3, ... when a slug repeats
  -j, --json        print a JSON array instead of one slug per line
  -h, --help        print this message
  -v, --version     print the version`;

export interface CliOptions {
  titles: string[];
  max: number;
  separator: string;
  unique: boolean;
  json: boolean;
  help: boolean;
  version: boolean;
}

export class UsageError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'UsageError';
  }
}

export function parseArgs(argv: string[]): CliOptions {
  const options: CliOptions = {
    titles: [],
    max: DEFAULT_MAX,
    separator: '-',
    unique: false,
    json: false,
    help: false,
    version: false,
  };
  let index = 0;
  while (index < argv.length) {
    const arg = argv[index];
    if (arg === '--') {
      options.titles.push(...argv.slice(index + 1));
      break;
    }
    if (arg === '-h' || arg === '--help') {
      options.help = true;
      index += 1;
    } else if (arg === '-v' || arg === '--version') {
      options.version = true;
      index += 1;
    } else if (arg === '-u' || arg === '--unique') {
      options.unique = true;
      index += 1;
    } else if (arg === '-j' || arg === '--json') {
      options.json = true;
      index += 1;
    } else if (arg === '-m' || arg === '--max' || arg === '-s' || arg === '--sep') {
      const value = argv[index + 1];
      if (value === undefined) throw new UsageError(`missing value for ${arg}`);
      if (arg === '-m' || arg === '--max') {
        if (!/^[0-9]+$/.test(value)) throw new UsageError(`invalid --max value: ${value}`);
        options.max = Number.parseInt(value, 10);
        if (options.max < 1) throw new UsageError(`invalid --max value: ${value}`);
      } else {
        if (!/^[-_.~]$/.test(value)) throw new UsageError(`invalid --sep value: ${value}`);
        options.separator = value;
      }
      index += 2;
    } else if (arg.startsWith('-') && arg !== '-') {
      throw new UsageError(`unknown option: ${arg}`);
    } else {
      options.titles.push(arg);
      index += 1;
    }
  }
  return options;
}

export function run(
  argv: string[],
  out: (line: string) => void,
  err: (line: string) => void,
): number {
  let options: CliOptions;
  try {
    options = parseArgs(argv);
  } catch (error) {
    if (error instanceof UsageError) {
      err(error.message);
      return 2;
    }
    throw error;
  }
  if (options.help) {
    out(USAGE);
    return 0;
  }
  if (options.version) {
    out(VERSION);
    return 0;
  }
  if (options.titles.length === 0) {
    err('no titles given');
    err(USAGE);
    return 2;
  }
  const registry = new SlugRegistry();
  const slugs: string[] = [];
  for (const title of options.titles) {
    const base = slugify(title, { max: options.max, separator: options.separator });
    slugs.push(
      options.unique
        ? registry.reserve(base, { max: options.max, separator: options.separator })
        : base,
    );
  }
  if (options.json) {
    out(JSON.stringify(slugs));
  } else {
    for (const slug of slugs) out(slug);
  }
  return 0;
}

const entry = process.argv[1];
if (entry !== undefined && import.meta.url === pathToFileURL(entry).href) {
  process.exitCode = run(
    process.argv.slice(2),
    (line) => process.stdout.write(`${line}\n`),
    (line) => process.stderr.write(`${line}\n`),
  );
}
