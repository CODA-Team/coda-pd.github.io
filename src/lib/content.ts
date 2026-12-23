import { getCollection, type CollectionEntry } from 'astro:content';

export type Person = CollectionEntry<'people'>;
export type Paper = CollectionEntry<'papers'>;
export type Project = CollectionEntry<'projects'>;
export type Area = CollectionEntry<'research'>;
export type NewsEntry = CollectionEntry<'news'>;

const categoryOrder = ['faculty', 'students', 'alumni'] as const;

export async function getPeople() {
  const all = await getCollection('people');
  return all.sort(
    (a, b) =>
      categoryOrder.indexOf(a.data.category) - categoryOrder.indexOf(b.data.category) ||
      a.data.order - b.data.order ||
      a.data.name.localeCompare(b.data.name),
  );
}

export async function getPapers() {
  const all = await getCollection('papers');
  return all.sort((a, b) => b.data.year - a.data.year || a.data.title.localeCompare(b.data.title));
}

export async function getProjects() {
  const all = await getCollection('projects');
  return all.sort((a, b) => a.data.order - b.data.order || a.data.name.localeCompare(b.data.name));
}

export async function getAreas() {
  const all = await getCollection('research');
  return all.sort((a, b) => a.data.order - b.data.order);
}

export async function getFaculty() {
  return (await getPeople()).filter(person => person.data.category === 'faculty');
}

export interface NewsItem {
  group: string;
  date: string;
  en: NewsEntry;
  zh: NewsEntry;
}

/**
 * News lives in pairs of files, `<slug>-en.md` and `<slug>-zh.md`.
 * A missing half or a date mismatch fails the build instead of shipping
 * a page that silently drops the other language.
 */
export async function getNews(): Promise<NewsItem[]> {
  const all = await getCollection('news');
  const groups = new Map<string, Partial<NewsItem>>();
  for (const entry of all) {
    if (!entry.id.endsWith(`-${entry.data.lang}`)) {
      throw new Error(`News "${entry.id}" must end in -${entry.data.lang}.md to match its lang field`);
    }
    const group = entry.id.replace(/-(en|zh)$/, '');
    const item = groups.get(group) ?? { group, date: entry.data.date };
    item[entry.data.lang] = entry;
    groups.set(group, item);
  }
  const items: NewsItem[] = [];
  for (const [group, item] of groups) {
    if (!item.en || !item.zh) {
      throw new Error(`News "${group}" needs both ${group}-en.md and ${group}-zh.md`);
    }
    if (item.en.data.date !== item.zh.data.date) {
      throw new Error(`News "${group}" has mismatched dates: ${item.en.data.date} / ${item.zh.data.date}`);
    }
    items.push(item as NewsItem);
  }
  return items.sort((a, b) => b.date.localeCompare(a.date) || a.group.localeCompare(b.group));
}

/** Derive a citation key from an entry so anchors stay stable if a file moves. */
export function paperAnchor(paper: Paper) {
  return paper.id;
}
