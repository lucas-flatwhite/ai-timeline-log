import { describe, expect, test } from 'vitest';
import { loadContent } from '../../src/lib/content.ts';
import { checkContent } from '../../src/lib/checks.ts';
import { wrapTextByWidth } from '../../src/lib/wrap.ts';

describe('symmetric related checks and card line wrapping', () => {
  const c = loadContent();

  test('checks reject self-references, missing scenes and one-way related links', () => {
    const copy = structuredClone(c);
    copy.scenes[0]!.related = [copy.scenes[0]!.id, copy.scenes[1]!.id, '9999-99-missing'];
    const { errors } = checkContent(copy);
    expect(errors.some(e => e.includes('related contains itself'))).toBe(true);
    expect(errors.some(e => e.includes('9999-99-missing'))).toBe(true);
    expect(errors.some(e => e.includes('does not link back'))).toBe(true);
  });

  test('wrapTextByWidth breaks long unspaced tokens within maxW', () => {
    const measure = (s: string) => [...s].length * 10;
    const token = 'SuperLongUnbreakableModelIdentifierWithoutSpaces2026Edition';
    const lines = wrapTextByWidth(measure, token, 120, 3);
    expect(lines.length).toBe(3);
    for (const ln of lines) expect(measure(ln)).toBeLessThanOrEqual(120);
    expect(lines[2]!.endsWith('…')).toBe(true);
  });
});
