import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

// Every prose field carries both languages, so one file stays the single
// source of truth for a person, paper or project.
const localized = z.object({ en: z.string(), zh: z.string() });

const people = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/people' }),
  schema: z.object({
    name: z.string(), // must match the name used in paper author lists
    chinese: z.string(),
    category: z.enum(['faculty', 'students', 'alumni']),
    order: z.number().default(0),
    role: localized,
    bio: localized,
    email: z.string().optional(),
    website: z.string().optional(),
  }),
});

const papers = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/papers' }),
  schema: z.object({
    title: z.string(),
    authors: z.array(z.string()).min(1),
    venue: z.string(),
    year: z.number().int().min(1990).max(2100),
    note: z.string().optional(),
    featured: z.boolean().default(false),
    url: z.string(),
    pdf: z.string().optional(),
    slides: z.string().optional(),
    code: z.string().optional(),
    doi: z.string().optional(),
    pages: z.string().optional(),
  }),
});

// News is stored as a pair of files: <slug>.en.md and <slug>.zh.md.
// Both languages keep real Markdown links, which the old link-array did not.
const news = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/news' }),
  schema: z.object({
    date: z.string().regex(/^\d{4}-\d{2}$/, 'Use YYYY-MM, e.g. 2026-12'),
    lang: z.enum(['en', 'zh']),
  }),
});

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.object({
    name: z.string(),
    repo: z.string(),
    order: z.number().default(0),
    description: localized,
  }),
});

const research = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/research' }),
  schema: z.object({
    order: z.number().default(0),
    title: localized,
    description: localized,
    projects: z.array(z.string()).default([]),
    paper: z.string().optional(),
  }),
});

export const collections = { people, papers, news, projects, research };
