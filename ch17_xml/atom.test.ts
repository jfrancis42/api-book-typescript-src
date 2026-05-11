import { describe, it, expect } from 'vitest';
import { parseAtomFeed } from './src/atom.js';

const SINGLE_ENTRY_XML = `<?xml version="1.0"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>TypeScript commits</title>
  <updated>2024-03-01T12:00:00Z</updated>
  <entry>
    <id>urn:github:commit:abc123</id>
    <title>Add new feature</title>
    <updated>2024-03-01T11:00:00Z</updated>
    <link href="https://github.com/commit/abc"/>
    <summary>Feature summary</summary>
  </entry>
</feed>`;

const MULTI_ENTRY_XML = `<?xml version="1.0"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>TypeScript commits</title>
  <updated>2024-03-01T12:00:00Z</updated>
  <entry>
    <id>urn:github:commit:abc</id>
    <title>First commit</title>
    <updated>2024-03-01T11:00:00Z</updated>
  </entry>
  <entry>
    <id>urn:github:commit:def</id>
    <title>Second commit</title>
    <updated>2024-03-01T10:00:00Z</updated>
  </entry>
</feed>`;

const EMPTY_FEED_XML = `<?xml version="1.0"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>Empty</title>
  <updated>2024-03-01T12:00:00Z</updated>
</feed>`;

describe('parseAtomFeed()', () => {
  it('parses single entry', () => {
    const feed = parseAtomFeed(SINGLE_ENTRY_XML);
    expect(feed.title).toBe('TypeScript commits');
    expect(feed.entries).toHaveLength(1);
    expect(feed.entries[0]?.title).toBe('Add new feature');
    expect(feed.entries[0]?.updatedAt).toBeInstanceOf(Date);
    expect(feed.entries[0]?.summary).toBe('Feature summary');
  });

  it('parses multiple entries', () => {
    const feed = parseAtomFeed(MULTI_ENTRY_XML);
    expect(feed.entries).toHaveLength(2);
    expect(feed.entries[0]?.title).toBe('First commit');
    expect(feed.entries[1]?.title).toBe('Second commit');
  });

  it('handles empty entry list', () => {
    const feed = parseAtomFeed(EMPTY_FEED_XML);
    expect(feed.entries).toHaveLength(0);
  });

  it('extracts link href', () => {
    const feed = parseAtomFeed(SINGLE_ENTRY_XML);
    expect(feed.entries[0]?.url).toBe(
      'https://github.com/commit/abc',
    );
  });
});
