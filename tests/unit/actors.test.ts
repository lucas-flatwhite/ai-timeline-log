import { describe, expect, test } from 'vitest';
import { loadContent } from '../../src/lib/content.ts';
import { actorsForScene, buildLedgerLinks } from '../../src/lib/actors.ts';
import { buildView } from '../../src/lib/view.ts';

describe('actors and connected scenes', () => {
  const c = loadContent();
  const v = buildView(c, 'ko', '2026-10-25');

  test('indexes major labs on matching scenes without false positives', () => {
    const deepseek = c.scenes.find(s => s.id === '2025-01-deepseek')!;
    const acts = actorsForScene(deepseek);
    expect(acts).toContain('deepseek');
    expect(acts).toContain('openai');
    expect(acts).toContain('nvidia');
    expect(v.actors.some(a => a.id === 'openai' && a.count > 20)).toBe(true);
    expect(v.actors.some(a => a.id === 'anthropic' && a.count > 10)).toBe(true);
  });

  test('links ledger labs and models to timeline filters or scenes', () => {
    const links = buildLedgerLinks(c);
    expect(links.labHref['OpenAI']).toBe('?actor=openai');
    expect(links.labHref['Anthropic']).toBe('?actor=anthropic');
    expect(links.modelHref['OpenAI::GPT-4']).toMatch(/^#2023-03-gpt-4/);
    expect(links.modelHref['DeepSeek::R1']).toMatch(/^#2025-01-deepseek/);
  });

  test('computes earlier and later connected scenes across shared topics and checks explicit related ids', () => {
    const mid = v.scenes.find(s => s.id === '2025-05-coding-agents')!;
    expect(mid.topics.map(t => t.id)).toContain('agents');
    expect(mid.related.some(r => r.rel === 'earlier')).toBe(true);
    expect(mid.related.some(r => r.rel === 'later')).toBe(true);
    expect(v.yearCounts.map(y => y.year)).toEqual(['2026', '2025', '2024', '2023', '2022']);
  });
});
