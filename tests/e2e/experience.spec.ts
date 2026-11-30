import { test, expect, type Page } from '@playwright/test';

const ready = (page: Page, timeout = 15_000) =>
  page.waitForFunction(() => document.documentElement.dataset.ready === '1', null, { timeout });

test.describe('reading view, discovery, permalinks, trails and pins', () => {
  test('switches between wall and reading view and filters scenes in reading mode', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 860 });
    await page.goto('./ko/');
    await ready(page);

    await expect(page.locator('#wall')).toBeVisible();
    await expect(page.locator('#details')).toBeHidden();

    await page.locator('header.top .vm-btn').click();
    await expect(page.locator('#details')).toBeVisible();
    await expect(page.locator('#wall')).toBeHidden();
    await expect(page).toHaveURL(/\?view=read$/);
    await expect(page.locator('header.top nav.lang a[lang="en"]')).toHaveAttribute('href', /\?view=read$/);

    // Clicking a topic chip inside reading view filters articles in place
    await page.locator('#details article.detail .dtopics a[data-topic="agents"]').first().click();
    await expect(page).toHaveURL(/view=read.*topic=agents|topic=agents.*view=read/);
    const visibleArticles = page.locator('#details article.detail:not(.year):visible');
    expect(await visibleArticles.count()).toBe(14);

    // Clear filter and switch reading view to chronological order (verifies real DOM order)
    await page.locator('#pickbar .pb-x').click();
    await page.locator('#details .rd-ord[data-order-set="asc"]').click();
    await expect(page).toHaveURL(/order=asc/);
    const groupYears = await page.locator('#details .yr-group').evaluateAll(
      els => els.map(e => (e as HTMLElement).dataset.yearGroup),
    );
    expect(groupYears).toEqual(['2022', '2023', '2024', '2025', '2026']);
    await expect(page.locator('#details article.detail:not(.year)').first()).toHaveAttribute('id', '2022-11-chatgpt');
    const itemDates = await page.locator('#details [id="2022-11-chatgpt"] ol.items > li .date').allTextContents();
    expect(itemDates[0]! <= itemDates.at(-1)!).toBe(true);
  });

  test('connected scenes and topic chips work inside detail dialog', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 860 });
    await page.goto('./ko/#2025-05-coding-agents');
    await ready(page);

    const dlg = page.locator('#detail');
    await expect(dlg).toHaveAttribute('open', '');
    const rel = dlg.locator('.drel-a').first();
    await expect(rel).toBeVisible();
    const targetScene = (await rel.getAttribute('data-scene'))!;
    await rel.click();
    await expect.poll(() => page.evaluate(() => location.hash)).toBe(`#${targetScene}`);
  });

  test('lab filter and scrubber work on desktop', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 860 });
    await page.goto('./?actor=deepseek');
    await ready(page);

    await expect(page.locator('#pickbar')).toBeVisible();
    await expect(page.locator('#pickbar .pb-name')).toHaveText('DeepSeek');
    expect(await page.locator('.wall .box.scene.on').count()).toBe(7);

    await expect(page.locator('nav.scrub')).toBeVisible();
  });

  test('starter trail steps chronologically through detail dialog', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 860 });
    await page.goto('./ko/');
    await ready(page);

    await page.locator('header.top .tr-btn').click();
    await expect(page).toHaveURL(/\?trail=turning-points$/);
    await expect(page.locator('#pickbar')).toBeVisible();
    await expect(page.locator('#pickbar .pb-k')).toHaveText('산책로 1/3');
    const [prevBox, nextBox] = await Promise.all([
      page.locator('#pickbar .pb-prev').boundingBox(),
      page.locator('#pickbar .pb-next').boundingBox(),
    ]);
    expect(nextBox!.x - (prevBox!.x + prevBox!.width)).toBeLessThanOrEqual(8);

    // Open the first chronological chip (ChatGPT launch) and step forward to #2 (GPT-4)
    await page.locator('#pickbar [data-bundle="trail-turning-points"] .pb-chip').first().click();
    await expect(page.locator('#detail')).toHaveAttribute('open', '');
    await expect(page.locator('#detail .pos')).toHaveText('1 / 10');
    await page.locator('#detail .next').click();
    await expect(page.locator('#detail .pos')).toHaveText('2 / 10');
    await expect.poll(() => page.evaluate(() => location.hash)).toBe('#2023-03-gpt-4');
  });

  test('pins persist locally and shared ?pins= URL highlights the set without overwriting local storage', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 860 });
    await page.goto('./ko/');
    await ready(page);
    const beforeBoxes = await Promise.all(
      ['.top .tp-btn', '.top .vm-btn', '.top .tr-btn', '.top a.gh'].map(s => page.locator(s).boundingBox()),
    );
    await expect(page.locator('.top .tp-kbd')).toHaveText('/');

    await page.locator('a.box[href="#2025-01-deepseek"]').click();
    const pinBtn = page.locator('#detail [data-pin-btn]');
    await expect(pinBtn).toHaveAttribute('aria-pressed', 'false');
    await pinBtn.click();
    await expect(pinBtn).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.wall .box.scene[data-addr="2025-01-deepseek"]')).toHaveClass(/\bpinned\b/);
    await page.locator('#detail .x').click();
    await expect(page.locator('header.top .pn-btn')).toBeVisible();
    await expect(page.locator('header.top .pn-btn')).toHaveText('갈피 1');

    // Adding the first pin causes zero layout shift on existing top-bar controls
    const afterBoxes = await Promise.all(
      ['.top .tp-btn', '.top .vm-btn', '.top .tr-btn', '.top a.gh'].map(s => page.locator(s).boundingBox()),
    );
    expect(afterBoxes).toEqual(beforeBoxes);

    // Pressing '/' opens the Find menu and focuses the search input
    await page.keyboard.press('/');
    await expect(page.locator('#tp-list')).toBeVisible();
    await expect(page.locator('#tp-list input[type="search"]')).toBeFocused();
    await page.keyboard.press('Escape');

    // Visiting a shared pins URL highlights those scenes without wiping saved pins
    await page.goto('./ko/?pins=2023-03-gpt-4,2024-05-gpt-4o');
    await ready(page);
    await expect(page.locator('#pickbar')).toBeVisible();
    expect(await page.locator('.wall .box.scene.on').count()).toBe(2);
    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('atl:pins') || '[]'));
    expect(stored).toEqual(['2025-01-deepseek']);
  });

  test('scene permalink redirects browsers to the wall dialog', async ({ page }) => {
    await page.goto('./ko/s/2025-01-deepseek/');
    await ready(page);
    await expect.poll(() => page.evaluate(() => location.pathname + location.hash)).toBe('/ai-timeline-log/ko/#2025-01-deepseek');
    await expect(page.locator('#detail')).toHaveAttribute('open', '');
  });

  test('touch card share invokes navigator.share synchronously while user activation is active', async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    const page = await context.newPage();
    await page.addInitScript(() => {
      const w = window as unknown as { __shared: { active: boolean; files: number }[] };
      w.__shared = [];
      Object.defineProperty(navigator, 'canShare', { value: () => true, configurable: true });
      Object.defineProperty(navigator, 'share', {
        value: (data: { files?: File[] }) => {
          w.__shared.push({
            active: !!navigator.userActivation?.isActive,
            files: data.files?.length ?? 0,
          });
          return Promise.resolve();
        },
        configurable: true,
      });
    });
    await page.goto('./ko/#2025-01-deepseek');
    await ready(page);
    // Allow dialog pre-warming to load share-card module and prepare the PNG
    await page.waitForTimeout(80);
    await page.locator('#detail button[data-share="card"]').tap();
    await expect.poll(() => page.evaluate(() => (window as unknown as { __shared: unknown[] }).__shared.length)).toBe(1);
    const shared = await page.evaluate(() => (window as unknown as { __shared: { active: boolean; files: number }[] }).__shared[0]);
    expect(shared).toEqual({ active: true, files: 1 });
    await context.close();
  });
});

test.describe('scene permalink static metadata without JS', () => {
  test.use({ javaScriptEnabled: false });

  test('serves dedicated woodcut OG image and article metadata', async ({ page, request }) => {
    await page.goto('./ko/s/2025-01-deepseek/');
    await expect(page.locator('h1')).toHaveText('딥시크 쇼크');
    await expect(page.locator('head meta[property="og:image"]')).toHaveAttribute(
      'content',
      'https://lucasflatwhite.com/ai-timeline-log/og/s/ko/2025-01-deepseek.png',
    );
    const res = await request.get('./og/s/ko/2025-01-deepseek.png');
    expect(res.status()).toBe(200);
    expect(res.headers()['content-type']).toBe('image/png');
    const png = await res.body();
    expect(png.readUInt32BE(16)).toBe(1200);
    expect(png.readUInt32BE(20)).toBe(630);
  });
});
