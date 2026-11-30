import { describe, expect, test } from 'vitest';
import { loadContent } from '../../src/lib/content.ts';
import { checkContent } from '../../src/lib/checks.ts';
import { buildView } from '../../src/lib/view.ts';
import { wrapTextByWidth } from '../../src/lib/wrap.ts';

describe('starter trails', () => {
  const c = loadContent();
  const ko = buildView(c, 'ko', '2026-10-25');
  const en = buildView(c, 'en', '2026-10-25');

  test('loads curated trails with valid chronological scenes in both languages', () => {
    expect(ko.trails.length).toBeGreaterThanOrEqual(3);
    expect(ko.trails.map(t => t.id)).toEqual(en.trails.map(t => t.id));
    const tp = ko.trails.find(t => t.id === 'turning-points')!;
    expect(tp.count).toBe(10);
    expect(tp.scenes[0]!.id).toBe('2022-11-chatgpt');
    const chatBox = ko.boxes.find(b => b.addr === '2022-11-chatgpt')!;
    expect(chatBox.trails).toContain('turning-points');
  });

  test('checks reject unknown scene ids, self-references and one-way related links', () => {
    const copy = structuredClone(c);
    copy.trails = [{
      id: 'bad-trail',
      ko: { title: '시험', summary: '시험 요약이다.' },
      en: { title: 'Test', summary: 'Test summary.' },
      scenes: ['2022-11-chatgpt', '2023-03-gpt-4', '9999-99-missing'],
    }];
    copy.scenes[0]!.related = [copy.scenes[0]!.id, copy.scenes[1]!.id];
    const { errors } = checkContent(copy);
    expect(errors.some(e => e.includes('9999-99-missing'))).toBe(true);
    expect(errors.some(e => e.includes('related contains itself'))).toBe(true);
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
