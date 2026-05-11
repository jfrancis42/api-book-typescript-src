import { XMLParser } from 'fast-xml-parser';
import { z } from 'zod';

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
  isArray: (name) =>
    name === 'entry',
});

const AtomEntrySchema = z.object({
  id: z.string(),
  title: z.string(),
  updated: z.coerce.date(),
  summary: z.string().optional(),
  link: z.union([
    z.object({
      '@_href': z.string(),
      '@_rel': z.string().optional(),
    }),
    z.array(z.object({
      '@_href': z.string(),
      '@_rel': z.string().optional(),
    })),
  ]).optional(),
}).transform(entry => ({
  id: entry.id,
  title: entry.title,
  updatedAt: entry.updated,
  summary: entry.summary ?? null,
  url: (() => {
    if (!entry.link) return null;
    const links = Array.isArray(entry.link)
      ? entry.link
      : [entry.link];
    return links[0]?.['@_href'] ?? null;
  })(),
}));

export type AtomEntry =
  z.output<typeof AtomEntrySchema>;

const AtomFeedSchema = z.object({
  feed: z.object({
    title: z.string(),
    updated: z.coerce.date(),
    entry: z.array(z.unknown())
      .default([]),
  }),
}).transform(raw => ({
  title: raw.feed.title,
  updatedAt: raw.feed.updated,
  entries: raw.feed.entry.map(
    e => AtomEntrySchema.parse(e),
  ),
}));

export type AtomFeed =
  z.output<typeof AtomFeedSchema>;

export function parseAtomFeed(xml: string): AtomFeed {
  const raw = parser.parse(xml);
  return AtomFeedSchema.parse(raw);
}
