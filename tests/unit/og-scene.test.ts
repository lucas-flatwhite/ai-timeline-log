import { describe, expect, test } from 'vitest';
import { loadContent } from '../../src/lib/content.ts';
import { sceneOgUrl, sceneShareUrl } from '../../src/lib/export.ts';
import { renderSceneOgPng } from '../../src/lib/og-scene.ts';

describe('scene permalink URLs and woodcut OG cards', () => {
  const c = loadContent();

  test('builds canonical scene share and OG image URLs for both locales', () => {
    expect(sceneShareUrl('en', '2025-01-deepseek')).toBe('https://lucasflatwhite.com/ai-timeline-log/s/2025-01-deepseek/');
    expect(sceneShareUrl('ko', '2025-01-deepseek')).toBe('https://lucasflatwhite.com/ai-timeline-log/ko/s/2025-01-deepseek/');
    expect(sceneOgUrl('en', '2025-01-deepseek')).toBe('https://lucasflatwhite.com/ai-timeline-log/og/s/en/2025-01-deepseek.png');
    expect(sceneOgUrl('ko', '2025-01-deepseek')).toBe('https://lucasflatwhite.com/ai-timeline-log/og/s/ko/2025-01-deepseek.png');
  });

  test('renders deterministic 1200x630 PNG woodcut OG cards in Korean and English', async () => {
    const s = c.scenes.find(x => x.id === '2025-01-deepseek')!;
    const [ko1, ko2, en1] = await Promise.all([
      renderSceneOgPng(c, s, 'ko'),
      renderSceneOgPng(c, s, 'ko'),
      renderSceneOgPng(c, s, 'en'),
    ]);
    expect(ko1.equals(ko2)).toBe(true);
    expect(ko1.equals(en1)).toBe(false);
    for (const png of [ko1, en1]) {
      expect(png.subarray(0, 8)).toEqual(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
      expect(png.readUInt32BE(16)).toBe(1200);
      expect(png.readUInt32BE(20)).toBe(630);
      expect(png.byteLength).toBeLessThan(80_000);
    }
  });
});
