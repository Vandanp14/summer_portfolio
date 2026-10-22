import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    claim: z.string().max(120),
    tier: z.enum(['flagship', 'supporting']),
    order: z.number().int(),
    year: z.string(),
    role: z.string(),
    surface: z.string(),
    stack: z.array(z.string()).min(1),
    metrics: z.array(z.object({ value: z.string(), label: z.string() })).default([]),
    repoUrl: z.string().url().optional(),
    liveUrl: z.string().url().optional(),
    coverSeed: z.number().int().min(0).max(999),
    /** Path under `public/` to a designed mockup. Falls back to generated cover art. */
    image: z.string().optional(),
    /** Required with `image`. Must describe it as a mockup, never a screenshot. */
    imageAlt: z.string().optional(),
    summary: z.string(),
  }),
});

const roles = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/roles' }),
  schema: z.object({
    org: z.string(),
    title: z.string(),
    start: z.string(),
    end: z.string(),
    location: z.string(),
    summary: z.string(),
    order: z.number().int(),
  }),
});

export const collections = { projects, roles };
