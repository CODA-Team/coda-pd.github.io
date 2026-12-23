import { readFileSync, readdirSync } from 'node:fs';
import { parseFrontmatter } from '@astrojs/markdown-remark';
import { expect, test } from '@playwright/test';
import { base } from '../paths.mjs';
import { paperNotes } from '../src/lib/i18n';
import rehypeBaseLinks from '../src/lib/rehype-base-links.mjs';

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
const areas = entries('research');

test('every page renders, links resolve and fragment targets exist', async ({ page }) => {
  const targets = new Map<string, string[]>();
  const links: string[] = [];
  const assets = new Set<string>();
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
        if (/\.[^/]+$/.test(pathname)) {
          assets.add(href);
          continue;
        }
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
  for (const href of assets) {
    expect((await page.request.get(href)).ok(), href).toBe(true);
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
    const prefix = lang === 'zh' ? 'zh/' : '';
    const root = './' + prefix;
    const checkIds = async (selector: string, expected: string[]) => {
      const actual = await page.locator(selector).evaluateAll(nodes => nodes.map(node => node.id));
      expect(actual.sort(), `${page.url()} ${selector}`).toEqual(expected.sort());
    };

    await page.goto(root + 'publications/');
    await checkIds('.paper', papers.map(p => p.id));
    const doiLinks = await page.locator('.paper').evaluateAll(nodes => nodes.map(node => ({
      id: node.id,
      title: node.querySelector('h3 a')?.getAttribute('href'),
      doi: node.querySelector('.paper-links a.doi')?.getAttribute('href') ?? null,
    })));
    const metadata = new Map(papers.map(paper => [paper.id, paper.data]));
    for (const { id, title, doi } of doiLinks) {
      const data = metadata.get(id)!;
      expect(title, id).toBe(data.url);
      if (data.doi) {
        expect(doi, id).toMatch(/^https:\/\//);
        expect(doi?.endsWith(`/${data.doi}`), id).toBe(true);
        expect([`https://doi.org/${data.doi}`, data.url], id).toContain(doi);
      } else {
        expect(doi, id).toBeNull();
      }
    }

    await page.goto(root + 'news/');
    const items = news.filter(n => n.id.endsWith(`-${lang}`));
    await checkIds('.news-list li', items.map(n => 'news-' + n.id.slice(0, -3)));

    await page.goto(root + 'research/');
    await checkIds('main .entry', areas.map(area => area.id));
    for (const { id, data } of areas) {
      const rootPath = base + prefix;
      const links = await page.locator(`main [id="${id}"] .references a`).evaluateAll(
        nodes => nodes.map(node => node.getAttribute('href')),
      );
      expect(links, id).toEqual([
        ...data.projects.map((project: string) => `${rootPath}software/#${project}`),
        ...(data.paper ? [`${rootPath}publications/#${data.paper}`] : []),
      ]);
    }

    await page.goto(root);
    await expect(page.locator('.intro')).toContainText('Computing, Optimization, and Design Automation');
    await expect(page.locator('.intro')).not.toContainText(/CODA\s*(Lab|实验室)/i);
    await expect(page.locator('.resources').getByRole('link', { name: 'CODA Lab', exact: true }))
      .toHaveAttribute('href', 'https://krz.engineer/' + prefix);
    if (lang === 'zh') await expect(page.locator('.intro')).toContainText('计算、优化与设计自动化');
    await checkIds('.paper', papers.filter(p => p.data.featured).map(p => p.id));
    await checkIds('[id^="repo-"]', projects.filter(p => p.data.featured).map(p => 'repo-' + p.id));

    await page.goto(root + 'people/');
    for (const group of ['faculty', 'students', 'alumni']) {
      const members = people.filter(p => p.data.category === group);
      await expect(page.locator(`#${group} h2`)).toBeVisible();
      await checkIds(`#${group} article.entry`, members.map(p => p.id));
      await expect(page.locator(`#${group} .placeholder`)).toHaveCount(members.length ? 0 : 1);
    }
    for (const { id, data } of people) {
      const member = page.locator(`article[id="${id}"]`);
      const links = await member.locator('.references a').evaluateAll(
        nodes => nodes.map(node => node.getAttribute('href')),
      );
      expect(links.sort(), id).toEqual([
        data.email && `mailto:${data.email}`, data.website, data.orcid, data.github,
      ].filter(Boolean).sort());
      await expect(member.locator('h3 a')).toHaveCount(data.website ? 1 : 0);
    }
  }
});

test('Markdown links retain the deployment path, language and download targets', () => {
  for (const lang of ['en', 'zh']) {
    const paths = ['/publications/#example', '/rss.xml', 'https://example.org/'];
    const children = paths.map(href => ({ type: 'element', tagName: 'a', properties: { href } }));
    rehypeBaseLinks({ base })({ children }, { data: { astro: { frontmatter: { lang } } } });
    expect(children.map(node => node.properties.href)).toEqual([
      `${base}${lang === 'zh' ? 'zh/' : ''}publications/#example`, base + 'rss.xml', paths[2],
    ]);
  }
});

test('paper status and program links follow metadata in both languages', async ({ page }) => {
  for (const prefix of ['', 'zh/']) {
    await page.goto(`./${prefix}publications/`);
    const programLabel = prefix ? '会议日程' : 'Program';
    const rows = await page.locator('.paper').evaluateAll((nodes, label) => nodes.map(node => ({
      id: node.id,
      note: node.querySelector('.paper-links em')?.textContent ?? null,
      program: [...node.querySelectorAll('.paper-links a')].find(a => a.textContent === label)?.getAttribute('href') ?? null,
    })), programLabel);
    const expected = papers.map(({ id, data }) => ({
      id,
      note: prefix && data.note ? paperNotes[data.note as keyof typeof paperNotes] : data.note ?? null,
      program: data.urlIsProgram ? data.url : null,
    }));
    expect(rows.sort((a, b) => a.id.localeCompare(b.id))).toEqual(expected.sort((a, b) => a.id.localeCompare(b.id)));
    if (prefix) expect(rows.filter(row => row.note && !/\p{Script=Han}/u.test(row.note))).toEqual([]);
  }
});

test('BibTeX preserves the publication type, venue and original note across languages', async ({ page }) => {
  await page.goto('./publications/');
  const citations = await page.locator('.paper').evaluateAll(nodes => Object.fromEntries(
    nodes.map(node => [node.id, node.querySelector('pre')!.textContent!]),
  ));
  for (const { id, data } of papers) {
    const bib = citations[id];
    const type = data.venue === 'arXiv' ? 'article' : data.bibType ?? 'inproceedings';
    expect(bib, id).toContain(`@${type}{${id},`);
    const venue = data.venue === 'arXiv' ? 'arXiv preprint' : data.venue;
    expect(bib, id).toContain(`${type === 'article' ? 'journal' : 'booktitle'} = {${venue}`);
    if (type === 'incollection') expect(bib).toContain(`publisher = {${data.publisher}}`);
    if (data.note) expect(bib).toContain(`note = {${data.note}}`);
    else expect(bib).not.toContain('note = {');
  }
  await page.goto('./zh/publications/');
  expect(await page.locator('.paper').evaluateAll(nodes => Object.fromEntries(
    nodes.map(node => [node.id, node.querySelector('pre')!.textContent!]),
  ))).toEqual(citations);
});

test('member names follow the page language and remain searchable in either language', async ({ page }) => {
  for (const prefix of ['', 'zh/']) {
    await page.goto(`./${prefix}people/`);
    const { id, data: { name, chinese } } = people[0];
    const names = prefix ? `${chinese} ${name}` : `${name} ${chinese}`;
    await expect(page.locator(`article[id="${id}"] h3`)).toHaveText(names);
    await page.locator('.search-toggle').click();
    const member = page.locator(`dialog a[href$="people/#${id}"]`);
    for (const query of [chinese, name]) {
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
  await page.locator(`aside nav a[href="${base}publications/"]`).click();
  await expect(page).toHaveURL(/publications\/$/);
  await page.locator(`aside nav a[href="${base}"]`).click();
  await expect(page).toHaveURL(base);

  // The enhancers must rebind themselves after that swap.
  await page.getByRole('button', { name: 'Search this site' }).click();
  const { id, data } = papers.find(p => p.data.authors.some((author: string) =>
    people.some(person => person.data.name === author)))!;
  const author = people.find(person => data.authors.includes(person.data.name))!;
  await page.getByRole('searchbox').fill(data.title);
  await page.getByRole('searchbox').press('Enter');
  await expect(page).toHaveURL(`${base}publications/#${id}`);

  await page.locator('.language').click();
  await expect(page).toHaveURL(`${base}zh/publications/#${id}`);

  const paper = page.locator(`.paper[id="${id}"]`);
  await paper.locator('summary').click();
  await paper.locator('button').click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(await paper.locator('pre').textContent());

  await paper.getByRole('link', { name: author.data.name, exact: true }).click();
  await expect(page).toHaveURL(`${base}zh/people/#${author.id}`);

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
  expect(json.name).toBe('CODA-PD');
  expect(json.parentOrganization.name).toBe('Fudan University');
  expect(JSON.stringify(json.sameAs ?? [])).not.toContain('krz.engineer');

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
