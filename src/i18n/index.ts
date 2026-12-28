import { en, type TranslationDict } from './en';
import { te } from './te';

export type Language = 'en' | 'te';

export const dictionaries: Record<Language, TranslationDict> = { en, te };

export type TranslationParams = Record<string, string | number | boolean | undefined>;

function lookup(dict: unknown, key: string): string | undefined {
  const parts = key.split('.');
  let current: unknown = dict;
  for (const part of parts) {
    if (current && typeof current === 'object' && part in (current as Record<string, unknown>)) {
      current = (current as Record<string, unknown>)[part];
    } else {
      return undefined;
    }
  }
  return typeof current === 'string' ? current : undefined;
}

export function translate(lang: Language, key: string, params?: TranslationParams): string {
  const raw = lookup(dictionaries[lang], key) ?? lookup(en, key) ?? key;
  if (!params) return raw;
  return raw.replace(/\{(\w+)\}/g, (_, token: string) =>
    params[token] !== undefined ? String(params[token]) : `{${token}}`
  );
}

export function collectKeys(obj: unknown, prefix = ''): string[] {
  if (!obj || typeof obj !== 'object') return [];
  const keys: string[] = [];
  for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
    const path = prefix ? `${prefix}.${k}` : k;
    if (typeof v === 'string') {
      keys.push(path);
    } else if (v && typeof v === 'object') {
      keys.push(...collectKeys(v, path));
    }
  }
  return keys.sort();
}
