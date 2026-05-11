export function parseLinkHeader(
  header: string | null,
): Record<string, string> {
  if (!header) return {};

  const links: Record<string, string> = {};
  const parts = header.split(',');

  for (const part of parts) {
    const match = part
      .trim()
      .match(/^<([^>]+)>;\s*rel="([^"]+)"$/);
    if (match?.[1] && match?.[2]) {
      links[match[2]] = match[1];
    }
  }

  return links;
}

export async function* paginate<T>(
  fetchPage: (
    url: string,
  ) => Promise<{ items: T[]; nextUrl: string | null }>,
  firstUrl: string,
): AsyncGenerator<T, void, unknown> {
  let url: string | null = firstUrl;

  while (url !== null) {
    const { items, nextUrl } =
      await fetchPage(url);
    for (const item of items) {
      yield item;
    }
    url = nextUrl;
  }
}
