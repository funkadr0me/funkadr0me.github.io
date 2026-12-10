// Markdown content collections.
// Each .md file is one entry: settings in the frontmatter (between the --- lines), and an optional
// write-up below it. Pages CMS edits both (see .pages.yml) — the editor's "Body" is the write-up.
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const tone = z.enum(['claret', 'oxford', 'teal', 'ink']).catch('ink');
// Empty values from the CMS ("" or null) count as "not set".
const blank = (v: unknown) => (v === '' || v === null ? undefined : v);
const flag = z.preprocess(blank, z.boolean().default(false));
const optionalText = z
  .string()
  .optional()
  .nullable()
  .transform((v) => (v && v.trim() !== '' ? v : undefined));

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    client: z.preprocess(blank, z.string().default('')),
    summary: z.preprocess(blank, z.string().default('')),
    order: z.preprocess(blank, z.coerce.number().default(99)), // position on the home page (lowest first)
    tone: z.preprocess(blank, tone.default('ink')),  // colour block when there's no image
    image: optionalText,                    // e.g. /images/tone-and-voice.jpg
    imageAlt: optionalText,
    thumb: optionalText,                    // home page row only, e.g. an illustrated take; falls back to image
    thumbAlt: optionalText,
    blockText: optionalText,                // big text on the colour block
    role: optionalText,                     // e.g. "Design lead"; shown at the top of the case study
    cardRole: optionalText,                 // a few words, e.g. "UX writing lead"; shown after the client on the home card
    cardSummary: optionalText,              // one short line for the home card; the summary stands in when empty
    // The day the page first went on this site (YYYY-MM-DD), for the page's structured data only; not shown. YAML turns an unquoted date into a Date, so take that too.
    published: z.preprocess((v) => (v instanceof Date ? v.toISOString().slice(0, 10) : v), optionalText),
    timeline: optionalText,                 // facts at the top of the case study, under the role: when it ran
    team: optionalText,                     // who it was made with, by role (no names)
    outcome: optionalText,                  // one line on what came of it; sourced, or left blank
    tags: z.preprocess(
      blank,
      z.array(z.object({ label: z.string(), tone: z.preprocess(blank, tone.default('ink')) })).default([]),
    ),
    link: optionalText,                     // external link, used when there's no write-up
    linkLabel: optionalText,
    cardLabel: optionalText,                // the home card's link text when there's a case study (else "Case study")
    secondLink: optionalText,               // an optional extra link on the row, e.g. an article about the work
    secondLinkLabel: optionalText,
    era: z.preprocess(blank, z.enum(['now', 'earlier']).catch('now').default('now')), // 'earlier' = on the advertising page
    strip: flag,                            // home page: a row on the earlier-work screen after the case cards (the archive, Jalan Sesama)
    draft: flag,                            // hide from the site
  }),
});

const writing = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/writing' }),
  schema: z.object({
    title: z.string(),
    source: optionalText,                   // where it was published, e.g. "Medium"
    date: z.preprocess(blank, z.coerce.date().optional()),
    link: optionalText,                     // external link, used when there's no write-up
    draft: flag,
  }),
});

export const collections = { projects, writing };
