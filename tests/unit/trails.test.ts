import { describe, expect, test } from 'vitest';
import { loadContent } from '../../src/lib/content.ts';
import { checkContent } from '../../src/lib/checks.ts';
import { buildView } from '../../src/lib/view.ts';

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

  test('checks reject unknown scene ids and related self-references', () => {
    const copy = structuredClone(c);
    copy.trails = [{
      id: 'bad-trail',
      ko: { title: '시험', summary: '시험 요약이다.' },
      en: { title: 'Test', summary: 'Test summary.' },
      scenes: ['2022-11-chatgpt', '2023-03-gpt-4', '9999-99-missing'],
    }];
    copy.scenes[0]!.related = [copy.scenes[0]!.id];
    const { errors } = checkContent(copy);
    expect(errors.some(e => e.includes('9999-99-missing'))).toBe(true);
    expect(errors.some(e => e.includes('related contains itself'))).toBe(true);
  });
});
