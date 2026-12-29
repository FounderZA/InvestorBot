import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

const disclosures = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/disclosures' }),
  schema: z.object({
    sourceId: z.string(),
    title: z.string(),
    badge: z.enum(['10-K', '10-Q', '8-K', 'News', 'Proxy']),
    form: z.string(),
    filedOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    summary: z.string(),
  }),
});

export const collections = { disclosures };
