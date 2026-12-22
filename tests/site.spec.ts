import { expect, test } from '@playwright/test';
import { base } from '../paths.mjs';

const routes = ['', 'news/', 'people/', 'research/', 'publications/', 'software/', 'contact/'];

test('all static pages, images, links and fragment targets work under the project base', async ({ page }) => {
  const targets = new Map<string, string[]>();
  const links: string[] = [];
  const failures: string[] = [];
  page.on('response', response => { if (response.status() >= 400) failures.push(response.status() + ' ' + response.url()); });
  page.on('pageerror', error => failures.push(String(error)));
  for (const language of ['', 'zh/']) {
    for (const route of routes) {
      await page.goto(`./${language}${route}`);
      await expect(page.locator('main h1')).toHaveCount(1);
      await expect(page.locator('nav [aria-current="page"]')).toHaveAttribute('href', base + language + route);
      await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', 'https://coda-team.github.io' + base + language + route);
      const ids = await page.locator('[id]').evaluateAll(nodes => nodes.map(node => node.id));
      expect(new Set(ids).size).toBe(ids.length);
      targets.set(new URL(page.url()).pathname, ids);
      links.push(...await page.locator('a[href]').evaluateAll(anchors => anchors.map(a => (a as HTMLAnchorElement).href)));
      await page.locator('footer').scrollIntoViewIfNeeded();
      for (const image of await page.locator('img').all()) {
        await expect.poll(() => image.evaluate(img => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
      }
    }
  }
  for (const href of new Set(links)) {
    const { origin, pathname, hash } = new URL(href);
    if (origin !== new URL(page.url()).origin) continue;
    expect(targets.has(pathname), href).toBe(true);
    if (hash) expect(targets.get(pathname), href).toContain(hash.slice(1));
  }
  expect(failures).toEqual([]);
});

test('search, language switch, citation copy and author links', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('./');
  await expect(page.getByRole('dialog', { includeHidden: true })).toBeHidden();
  await page.getByRole('button', {name: 'Search this site'}).click();
  await page.getByRole('searchbox').fill('White-box');
  await page.getByRole('searchbox').press('Enter');
  await expect(page).toHaveURL(/publications\/#zheng2026reviewdse$/);
  await page.locator('.language').click();
  await expect(page).toHaveURL(/zh\/publications\/#zheng2026reviewdse$/);
  const paper = page.locator('#zheng2026reviewdse');
  await paper.locator('summary').click();
  await paper.locator('button').click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('@inproceedings{zheng2026reviewdse,');
  await paper.getByRole('link', { name: 'Zhiyu Zheng' }).click();
  await expect(page).toHaveURL(/zh\/people\/#zhiyu-zheng$/);
  await page.keyboard.press('Control+k');
  await page.getByRole('searchbox').fill('missing search entry');
  await expect(page.getByRole('status')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
});

test('desktop and phone layout', async ({ page }) => {
  for (const width of [1440, 1024, 800, 390, 320]) {
    await page.setViewportSize({ width, height: 920 });
    for (const path of ['', 'zh/', 'publications/', 'zh/people/', 'research/', 'zh/software/', 'contact/']) {
      await page.goto(`./${path}`);
      await page.evaluate(() => document.fonts.ready);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), `${path} ${width}`).toBe(width);
      if (process.env.CODA_SCREENSHOTS && [1440, 390].includes(width) && ['', 'zh/', 'publications/'].includes(path)) {
        const name = path.replace('/', '') || 'home';
        await page.screenshot({ path: `${process.env.CODA_SCREENSHOTS}/${name}-${width}.png`, fullPage: true });
      }
    }
  }
  const menu = page.getByRole('button', { name: 'Navigation menu' });
  await menu.click();
  await expect(page.locator('#navigation')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#navigation')).toBeHidden();
  await menu.click();
  await page.getByRole('link', { name: 'Open Source', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Open Source' })).toBeVisible();
});
