export const DEFAULT_MAX = 60;

const SEPARATORS = new Set(['-', '_', '.', '~']);

const FOLDED: Record<string, string> = {
  'à': 'a', 'á': 'a', 'â': 'a', 'ã': 'a', 'ä': 'a', 'å': 'a', 'æ': 'ae',
  'ç': 'c', 'è': 'e', 'é': 'e', 'ê': 'e', 'ë': 'e', 'ì': 'i', 'í': 'i',
  'î': 'i', 'ï': 'i', 'ð': 'd', 'ñ': 'n', 'ò': 'o', 'ó': 'o', 'ô': 'o',
  'õ': 'o', 'ö': 'o', 'ø': 'o', 'ù': 'u', 'ú': 'u', 'û': 'u', 'ü': 'u',
  'ý': 'y', 'þ': 'th', 'ÿ': 'y', 'ß': 'ss', 'ł': 'l', 'đ': 'd', 'ı': 'i',
  'ş': 's', 'ğ': 'g', 'č': 'c', 'ř': 'r', 'ž': 'z', 'š': 's', 'ě': 'e',
  'ů': 'u', 'ń': 'n', 'ś': 's', 'ź': 'z', 'ż': 'z', 'ą': 'a', 'ę': 'e',
  'ș': 's', 'ț': 't',
};

export interface SlugOptions {
  max?: number;
  separator?: string;
}

export function transliterate(input: string): string {
  let out = '';
  for (const char of input.normalize('NFKD')) {
    if (/[\u0300-\u036f]/.test(char)) continue;
    const lower = char.toLowerCase();
    out += Object.hasOwn(FOLDED, lower) ? FOLDED[lower] : lower;
  }
  return out;
}

export function truncate(value: string, max: number, separator: string): string {
  if (value.length <= max) return value;
  const slice = value.slice(0, max);
  if (value[max] === separator) return slice.replace(/[^a-z0-9]+$/, '');
  const boundary = slice.lastIndexOf(separator);
  const cut = boundary > 0 ? slice.slice(0, boundary) : slice;
  return cut.replace(/[^a-z0-9]+$/, '');
}

export function slugify(input: string, options: SlugOptions = {}): string {
  const max = options.max ?? DEFAULT_MAX;
  const separator = options.separator ?? '-';
  if (!Number.isInteger(max) || max < 1) {
    throw new RangeError(`max must be a positive integer, got ${max}`);
  }
  if (!SEPARATORS.has(separator)) {
    throw new RangeError(`unsupported separator: ${separator}`);
  }
  const words = transliterate(input)
    .replace(/'/g, '')
    .replace(/\u2019/g, '')
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length > 0);
  return truncate(words.join(separator), max, separator);
}

export class SlugRegistry {
  private readonly used = new Set<string>();

  get size(): number {
    return this.used.size;
  }

  has(slug: string): boolean {
    return this.used.has(slug);
  }

  reserve(base: string, options: SlugOptions = {}): string {
    const max = options.max ?? DEFAULT_MAX;
    const separator = options.separator ?? '-';
    const trimmed = truncate(base.length > 0 ? base : 'untitled', max, separator);
    const root = trimmed.length > 0 ? trimmed : 'untitled';
    if (!this.used.has(root)) {
      this.used.add(root);
      return root;
    }
    for (let n = 2; n <= 9999; n += 1) {
      const suffix = `${separator}${n}`;
      const room = Math.max(1, max - suffix.length);
      const head = root.slice(0, room).replace(/[^a-z0-9]+$/, '');
      const candidate = `${head}${suffix}`;
      if (!this.used.has(candidate)) {
        this.used.add(candidate);
        return candidate;
      }
    }
    throw new RangeError('collision counter exhausted');
  }
}
