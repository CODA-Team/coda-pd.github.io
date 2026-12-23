import { readFileSync, readdirSync } from 'node:fs';
import { parseFrontmatter } from '@astrojs/markdown-remark';
import { expect, test } from '@playwright/test';
import { base } from '../paths.mjs';

const routes = ['', 'news/', 'people/', 'research/', 'publications/', 'software/', 'contact/'];

// Derive expectations from the source files, independently of Astro's rendered collections.
function entries(collection: string) {
  const dir = `src/content/${collection}`;
  return readdirSync(dir).filter(file => file.endsWith('.md')).map(file => ({
    id: file.slice(0, -3),
    data: parseFrontmatter(readFileSync(`${dir}/${file}`, 'utf8')).frontmatter,
  }));
}

const papers = entries('papers');
const people = entries('people');
const projects = entries('projects');
const news = entries('news');
const programs = papers.filter(paper => paper.data.urlIsProgram).map(paper => paper.data.url).sort();

test('every page renders, links resolve and fragment targets exist', async ({ page }) => {
  const targets = new Map<string, string[]>();
  const links: string[] = [];
  const failures: string[] = [];
  page.on('response', response => {
    if (response.status() >= 400) failures.push(`${response.status()} ${response.url()}`);
  });
  page.on('pageerror', error => failures.push(String(error)));

  for (const language of ['', 'zh/']) {
    for (const route of routes) {
      await page.goto(`./${language}${route}`);
      await expect(page.locator('main h1')).toHaveCount(1);
      await expect(page.locator('nav [aria-current="page"]')).toHaveAttribute('href', base + language + route);
      await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', 'https://coda-team.github.io' + base + language + route);

      const ids = await page.locator('[id]').evaluateAll(nodes => nodes.map(node => node.id));
      expect(new Set(ids).size, `duplicate ids on ${route}`).toBe(ids.length);
      targets.set(new URL(page.url()).pathname, ids);
      const anchors = await page.locator('a[href]').evaluateAll(nodes => nodes.map(a => ({
        href: (a as HTMLAnchorElement).href,
        switchLanguage: a.matches('.language'),
      })));
      for (const { href, switchLanguage } of anchors) {
        const { origin, pathname } = new URL(href);
        if (origin !== new URL(page.url()).origin) continue;
        const expectedChinese = switchLanguage ? !language : Boolean(language);
        if (pathname.startsWith(base + 'zh/') !== expectedChinese) {
          failures.push(`Unexpected language change from ${page.url()} to ${href}`);
        }
        links.push(href);
      }

      await page.locator('footer').scrollIntoViewIfNeeded();
      for (const image of await page.locator('img').all()) {
        await expect.poll(() => image.evaluate(img => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
      }
    }
  }

  for (const href of new Set(links)) {
    const { pathname, hash } = new URL(href);
    expect(targets.has(pathname), href).toBe(true);
    if (hash) expect(targets.get(pathname), href).toContain(hash.slice(1));
  }
  expect(failures).toEqual([]);
});

test('pages expose a social share card image', async ({ page }) => {
  const image = 'https://coda-team.github.io' + base + 'og-image.png';
  for (const language of ['', 'zh/']) {
    await page.goto(`./${language}`);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', image);
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary_large_image');
    await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute('content', image);
  }
  const response = await page.request.get('./og-image.png');
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('image/png');
  const bytes = await response.body();
  expect(bytes.readUInt32BE(16)).toBe(1200);
  expect(bytes.readUInt32BE(20)).toBe(630);
});

test('content collections produced the expected entries in both languages', async ({ page }) => {
  for (const lang of ['en', 'zh']) {
    const root = lang === 'zh' ? './zh/' : './';
    const checkIds = async (selector: string, expected: string[]) => {
      const actual = await page.locator(selector).evaluateAll(nodes => nodes.map(node => node.id));
      expect(actual.sort(), `${page.url()} ${selector}`).toEqual(expected.sort());
    };

    await page.goto(root + 'publications/');
    await checkIds('.paper', papers.map(p => p.id));
    const doiLinks = await page.locator('.paper').evaluateAll(nodes => nodes.map(node => ({
      id: node.id,
      title: node.querySelector('h3 a')?.getAttribute('href'),
      doi: node.querySelector('.paper-links a[href^="https://doi.org/"]')?.getAttribute('href') ?? null,
    })));
    const expectedLinks = papers.map(({ id, data }) => ({
      id, title: data.url, doi: data.doi ? `https://doi.org/${data.doi}` : null,
    }));
    expect(doiLinks.sort((a, b) => a.id.localeCompare(b.id)))
      .toEqual(expectedLinks.sort((a, b) => a.id.localeCompare(b.id)));

    await page.goto(root + 'news/');
    const items = news.filter(n => n.id.endsWith(`-${lang}`));
    await checkIds('.news-list li', items.map(n => 'news-' + n.id.slice(0, -3)));
    await expect(page.locator('#news-2026-12-aspdac')).toContainText('ASP-DAC 2027');

    await page.goto(root);
    await checkIds('.paper', papers.filter(p => p.data.featured).map(p => p.id));
    await checkIds('[id^="repo-"]', projects.filter(p => p.data.featured).map(p => 'repo-' + p.id));

    await page.goto(root + 'people/');
    for (const group of ['faculty', 'students', 'alumni']) {
      const members = people.filter(p => p.data.category === group);
      await expect(page.locator(`#${group} h2`)).toBeVisible();
      await checkIds(`#${group} article.entry`, members.map(p => p.id));
      await expect(page.locator(`#${group} .placeholder`)).toHaveCount(members.length ? 0 : 1);
    }
  }
  await expect(page.locator('#zhiang-wang a[href="https://orcid.org/0000-0002-6669-9702"]')).toBeVisible();
  await expect(page.locator('#zhiang-wang a[href="https://github.com/ZhiangWang033"]')).toBeVisible();
  await expect(page.locator('#zhiyu-zheng a[href="https://orcid.org/0009-0004-4026-7057"]')).toBeVisible();
  await expect(page.locator('#zhiyu-zheng a[href="https://github.com/shifengzhicheng"]')).toBeVisible();
});

test('a link written as /path in Markdown keeps the project base', async ({ page }) => {
  await page.goto('./news/');
  const href = await page.locator('#news-2026-12-aspdac a').first().getAttribute('href');
  expect(href).toBe('https://www.aspdac.com/aspdac2027/');
  const internal = await page.locator('#news-2026-11-iccad a').nth(1).getAttribute('href');
  expect(internal).toBe(`${base}publications/#hammad2026unified3d`);
});

test('paper labels follow the language while citation data stays in English', async ({ page }) => {
  await page.goto('./publications/');
  const citations = await page.locator('.paper pre').allTextContents();
  await expect(page.locator('#bustany2022specpart em')).toHaveText('Best Paper Award');
  const programLinks = (name: string) => page.locator('main').getByRole('link', { name, exact: true })
    .evaluateAll(links => links.map(link => link.getAttribute('href')).sort());
  expect(await programLinks('Program')).toEqual(programs);

  await page.goto('./zh/publications/');
  expect(await page.locator('.paper pre').allTextContents()).toEqual(citations);
  await expect(page.locator('#bustany2022specpart pre')).toContainText('note = {Best Paper Award}');
  await expect(page.locator('#bustany2022specpart em')).toHaveText('最佳论文奖');
  await expect(page.locator('#pan2027phyls em')).toHaveText('已录用');
  const notes = await page.locator('.paper-links em').allTextContents();
  expect(notes.filter(note => !/\p{Script=Han}/u.test(note))).toEqual([]);
  expect(await programLinks('会议日程')).toEqual(programs);
  await expect(page.locator('#pan2027phyls .paper-links')).not.toContainText('会议日程');
});

test('member names follow the page language and remain searchable in either language', async ({ page }) => {
  for (const prefix of ['', 'zh/']) {
    await page.goto(`./${prefix}people/`);
    const names = prefix ? '王志昂 Zhiang Wang' : 'Zhiang Wang 王志昂';
    await expect(page.locator('#zhiang-wang h3')).toHaveText(names);
    await page.locator('.search-toggle').click();
    const member = page.locator('dialog a[href$="people/#zhiang-wang"]');
    for (const query of ['王志昂', 'Zhiang Wang']) {
      await page.getByRole('searchbox').fill(query);
      await expect(member).toBeVisible();
      await expect(member).toContainText(names);
    }
  }
});

test('search, language switch, citations and author links still work after client navigation', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('./');
  await expect(page.getByRole('dialog', { includeHidden: true })).toBeHidden();

  // Move between pages through the sidebar so the router, not the browser, swaps the DOM.
  await page.locator('aside nav a').nth(4).click();
  await expect(page).toHaveURL(/publications\/$/);
  await page.locator('aside nav a').nth(0).click();
  await expect(page).toHaveURL(/\/coda-pd\.github\.io\/$/);

  // The enhancers must rebind themselves after that swap.
  await page.getByRole('button', { name: 'Search this site' }).click();
  await page.getByRole('searchbox').fill('Source-Mechanism');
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

test('layout holds from desktop to a 320px phone', async ({ page }) => {
  for (const width of [1440, 1024, 800, 390, 320]) {
    await page.setViewportSize({ width, height: 920 });
    for (const path of ['', 'zh/', 'publications/', 'zh/people/', 'research/', 'zh/software/', 'contact/']) {
      await page.goto(`./${path}`);
      await page.evaluate(() => document.fonts.ready);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), `${path} ${width}`).toBe(width);
      if (process.env.CODA_SCREENSHOTS && [1440, 390].includes(width) && ['', 'zh/', 'publications/'].includes(path)) {
        const name = path.replace('/', '') || 'home';
        // A full-page screenshot does not scroll, so settle the reveal state
        // instead of racing IntersectionObserver in a headless capture.
        await page.addStyleTag({ content: '.js [data-reveal]{opacity:1!important;transform:none!important;transition:none!important}' });
        await page.screenshot({ path: `${process.env.CODA_SCREENSHOTS}/${name}-${width}.png`, fullPage: true });
      }
    }
  }

  await page.setViewportSize({ width: 390, height: 920 });
  await page.goto('./');
  const menu = page.getByRole('button', { name: 'Navigation menu' });
  await menu.click();
  await expect(page.locator('#navigation')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#navigation')).toBeHidden();
  await menu.click();
  await page.getByRole('link', { name: 'Open Source', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Open Source' })).toBeVisible();
});

test('reveal animation never leaves content hidden', async ({ page }) => {
  await page.goto('./people/');
  const first = page.locator('[data-reveal]').first();
  await expect(first).toHaveClass(/is-revealed/);
  await expect.poll(() => first.evaluate(el => getComputedStyle(el).opacity)).toBe('1');

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./publications/');
  const paper = page.locator('[data-reveal]').first();
  await expect(paper).toHaveClass(/is-revealed/);
});

test('structured data, sitemap and feed are published', async ({ page, request }) => {
  await page.goto('./');
  const json = JSON.parse(await page.locator('script[type="application/ld+json"]').innerText());
  expect(json['@type']).toBe('ResearchOrganization');
  expect(json.parentOrganization.name).toBe('Fudan University');

  const sitemap = await request.get(`${base}sitemap-0.xml`);
  expect(sitemap.ok()).toBe(true);
  expect(await sitemap.text()).toContain(`${base}zh/publications/`);

  await page.goto('./news/');
  const feedHref = await page.locator('link[type="application/rss+xml"]').getAttribute('href');
  const feed = await request.get(feedHref!);
  expect(feed.ok()).toBe(true);
  expect(await feed.text()).toContain('3D-Syn');
});

test('admissions stays accessible when the placeholder is replaced', async ({ page }) => {
  for (const prefix of ['', 'zh/']) {
    await page.goto(`./${prefix}contact/`);
    await expect(page.locator('#admissions h2')).toBeVisible();
    await expect(page.locator('#admissions p').first()).toBeVisible();
  }
});

test('pages remain readable with JavaScript disabled', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(`http://127.0.0.1:4325${base}`);
  await expect(page.getByRole('heading', { name: 'Welcome to CODA-PD' })).toBeVisible();
  await expect(page.locator('.news-list li').first()).toBeVisible();
  await expect.poll(() => page.locator('.news-list li').first().evaluate(el => getComputedStyle(el).opacity)).toBe('1');
  await context.close();
});
