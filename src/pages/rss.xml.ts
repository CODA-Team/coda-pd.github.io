import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getPapers } from '../lib/content';

export async function GET(context: APIContext) {
  const papers = await getPapers();
  const base = import.meta.env.BASE_URL;
  return rss({
    title: 'CODA-PD · Publications',
    description: 'Papers and preprints from the CODA-PD physical design group at Fudan University.',
    site: context.site!,
    items: papers.map(paper => ({
      title: paper.data.title,
      pubDate: new Date(Date.UTC(paper.data.year, 0, 1)),
      link: `${base}publications/#${paper.id}`,
      description: `${paper.data.authors.join(', ')} · ${paper.data.venue} ${paper.data.year}`,
    })),
    customData: '<language>en</language>',
  });
}
