# slug-forge

Turn titles into URL slugs. Accented Latin text is folded to ASCII, everything
else collapses into separators, and `--unique` hands out `-2`, `-3` suffixes
when two titles collide.

## Quick start

```sh
node --experimental-strip-types src/cli.ts --max 40 "Hello World"
```

Node 22 or newer. No dependencies, nothing to install.

## Flags

| flag | argument | default | meaning |
| --- | --- | --- | --- |
| `-m`, `--max` | integer >= 1 | 60 | cut the slug to this many characters |
| `-s`, `--sep` | `-` `_` `.` `~` | `-` | separator between words |
| `-u`, `--unique` | none | off | append `-2`, `-3`, ... to repeated slugs |
| `-j`, `--json` | none | off | print a JSON array instead of lines |
| `-h`, `--help` | none | off | print usage |
| `-v`, `--version` | none | off | print the version |

Titles are positional and may be repeated. Pass `--` before a title that starts
with a dash.

## Exit codes

| code | meaning |
| --- | --- |
| 0 | slugs printed |
| 2 | bad flag, missing value, or no titles |

## Sample run

```sh
$ node --experimental-strip-types src/cli.ts -u -m 24 "Hello World" "Hello World" "Crème Brûlée"
hello-world
hello-world-2
creme-brulee
```

Truncation happens on word boundaries, so a cut never leaves a trailing
separator, and the collision suffix is counted inside `--max`.

## Tests

```sh
node --experimental-strip-types --test tests/slug.test.ts
```

Source: https://github.com/hedonp2002/slug-forge
