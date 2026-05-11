import ky from 'ky';
import { parseAtomFeed } from './atom.js';

const xml = await ky
  .get(
    'https://github.com/microsoft/typescript/commits/main.atom',
  )
  .text();

const feed = parseAtomFeed(xml);
console.log(`Feed: ${feed.title}`);
for (const entry of feed.entries.slice(0, 3)) {
  console.log(
    `  ${entry.updatedAt.toDateString()}: ${entry.title}`,
  );
}
