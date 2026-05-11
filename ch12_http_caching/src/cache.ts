export interface CacheEntry<T> {
  data: T;
  etag: string | null;
  lastModified: string | null;
  storedAt: number;
  ttlMs: number;
}

export class ResponseCache {
  #entries: Map<string, CacheEntry<unknown>> =
    new Map();

  set<T>(
    key: string,
    data: T,
    headers: Headers,
    ttlMs = 60_000,
  ): void {
    this.#entries.set(key, {
      data,
      etag: headers.get('etag'),
      lastModified: headers.get('last-modified'),
      storedAt: Date.now(),
      ttlMs,
    } satisfies CacheEntry<T>);
  }

  get<T>(key: string): CacheEntry<T> | null {
    const entry = this.#entries.get(key);
    if (!entry) return null;

    // Check TTL
    if (
      Date.now() - entry.storedAt > entry.ttlMs
    ) {
      this.#entries.delete(key);
      return null;
    }

    return entry as CacheEntry<T>;
  }

  clear(): void {
    this.#entries.clear();
  }

  get size(): number {
    return this.#entries.size;
  }
}
