import { test, expect, type Page } from '@playwright/test';

const pages = [
  { path: './', lang: 'en', other: 'pt-BR', role: 'Software Engineer, AI', cv: 'marcus-ferreira-en.pdf' },
  { path: './pt/', lang: 'pt-BR', other: 'en', role: 'Engenheiro de Software com foco em IA', cv: 'marcus-ferreira-pt.pdf' },
];
const sections = ['#projects', '#workflow', '#about', '#contact'];

const nodePositions = (page: Page) =>
  page.locator('.node').evaluateAll((nodes) => nodes.map((n) => (n as HTMLElement).style.transform).join());

// ready is set before the first frame; a placed point means the brain was really drawn
const drawn = (page: Page) => expect(page.locator('.node').first()).toHaveAttribute('style', /translate/);

for (const { path, lang, other, role, cv } of pages) {
  test.describe(lang, () => {
    test('loads in its language, with no errors, and links to the other one', async ({ page }) => {
      const errors: string[] = [];
      page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
      page.on('pageerror', (e) => errors.push(String(e)));
      await page.goto(path);
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      await expect(page.locator('.role')).toHaveText(role);
      await drawn(page);
      expect(errors).toEqual([]);

      await page.locator('.top > a').click();
      await expect(page.locator('html')).toHaveAttribute('lang', other);
    });

    test('menu and brain point to sections that exist', async ({ page }) => {
      await page.goto(path);
      for (const links of ['.top nav a', '.node']) {
        expect(await page.locator(links).evaluateAll((as) => as.map((a) => a.getAttribute('href')))).toEqual(sections);
      }
      for (const id of sections) await expect(page.locator(id)).toHaveCount(1);
    });

    test('every local file it uses exists', async ({ page, request }) => {
      await page.goto(path);
      const urls = await page.evaluate(() => [
        ...[...document.querySelectorAll('[href], [src]')].map((e) => (e as HTMLAnchorElement).href || (e as HTMLImageElement).src),
        ...[...document.querySelectorAll('img')].flatMap((i) => i.srcset.split(',').map((s) => new URL(s.trim().split(' ')[0], location.href).href)),
      ]);
      const local = [...new Set(urls.map((u) => u.split('#')[0]))].filter((u) => u.startsWith(new URL(page.url()).origin));
      expect(local.some((u) => u.endsWith(cv))).toBe(true);
      for (const u of local) {
        expect(new URL(u).pathname).toMatch(/^\/portfolio\//);
        expect((await request.get(u)).status(), u).toBe(200);
      }
    });

    test('has no sideways scroll at 320 px', async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 700 });
      await page.goto(path);
      // body clips its overflow, so look at the elements too
      const out = await page.evaluate(() =>
        [...document.querySelectorAll('header *, main *:not(.brain *), footer *')]
          .filter((e) => e.getBoundingClientRect().right > document.documentElement.clientWidth + 1)
          .map((e) => e.outerHTML.slice(0, 80)));
      expect(out).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    });

    test('credits the brain atlas', async ({ page }) => {
      await page.goto(path);
      await expect(page.locator('footer')).toContainText('MNI ICBM152');
      await expect(page.locator('footer')).toContainText('Copyright (C) 1993–2004 Louis Collins');
    });
  });
}

test('the brain is dark lines on the page color', async ({ page }) => {
  await page.goto('./');
  await drawn(page);
  const { light, dark } = await page.locator('.brain canvas').evaluate((c: HTMLCanvasElement) => {
    const { data } = c.getContext('2d')!.getImageData(0, 0, c.width, c.height);
    let light = 0, dark = 0;
    for (let i = 0; i < data.length; i += 4) if (data[i + 3] === 255) data[i] > 240 ? light++ : data[i] < 128 && dark++;
    return { light, dark };
  });
  expect(dark).toBeGreaterThan(500);
  expect(light).toBeGreaterThan(dark * 3);
});

test('the brain sways until paused', async ({ page }) => {
  test.slow();
  await page.goto('./');
  await page.waitForTimeout(3000);
  const before = await nodePositions(page);
  await expect.poll(() => nodePositions(page)).not.toBe(before);

  const button = page.locator('.motion');
  await button.click();
  await expect(button).toHaveAccessibleName('Resume motion');
  // it finishes turning to the mouse, slowly on a machine without a GPU, then must stay still past the 2 s idle delay
  let paused = '';
  await expect.poll(async () => {
    const last = paused;
    return (paused = await nodePositions(page)) === last;
  }, { intervals: [700], timeout: 25_000 }).toBe(true);
  await page.waitForTimeout(2500);
  expect(await nodePositions(page)).toBe(paused);
});

test('a named point lights up on focus and opens its section', async ({ page }) => {
  await page.goto('./');
  await drawn(page);
  // the keyboard makes :focus-visible apply; Safari skips links on Tab by default, hence focus()
  await page.keyboard.press('Tab');
  const node = page.locator('.node').nth(1);
  await node.focus();
  await expect(node).toHaveClass(/on/);
  await expect(node.locator('span')).toHaveCSS('opacity', '1');
  // the mouse passing over another point must not put it out
  await page.locator('.node').nth(3).dispatchEvent('pointerenter', { pointerType: 'mouse' });
  await expect(node).not.toHaveClass(/on/);
  await page.locator('.node').nth(3).dispatchEvent('pointerleave', { pointerType: 'mouse' });
  await expect(node).toHaveClass(/on/);
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#workflow$/);
});

test.describe('on a touch screen', () => {
  test.use({ hasTouch: true, contextOptions: { reducedMotion: 'reduce' } });
  test('the first tap names a point, the second opens it, and Enter still works', async ({ page }) => {
    await page.goto('./');
    await drawn(page);
    const node = page.locator('.node').nth(1);
    await node.tap();
    await expect(node).toHaveClass(/on/);
    await expect(page).not.toHaveURL(/#/);
    await node.tap();
    await expect(page).toHaveURL(/#workflow$/);

    await page.locator('.node').nth(2).focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#about$/);
  });
});

test.describe('with reduced motion', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });
  test('the brain never moves by itself', async ({ page }) => {
    await page.goto('./');
    await drawn(page);
    const start = await nodePositions(page);
    // the mouse must not turn it either; it ends off the brain, where it lights nothing
    await page.mouse.move(900, 500);
    await page.mouse.move(200, 200);
    await page.waitForTimeout(3000);
    expect(await nodePositions(page)).toBe(start);
    await expect(page.locator('.motion')).toBeHidden();
  });
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('the content is still there', async ({ page }) => {
    await page.goto('./');
    for (const id of sections) await expect(page.locator(id)).toBeVisible();
    await expect(page.locator('.motion')).toBeHidden();
    await expect(page.locator('.node').first()).toBeHidden();
  });
});
