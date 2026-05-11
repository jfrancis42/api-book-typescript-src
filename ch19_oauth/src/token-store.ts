import { z } from 'zod';
import {
  readFile, writeFile,
} from 'node:fs/promises';

export const OAuthTokenSchema = z.object({
  access_token: z.string(),
  token_type: z.string(),
  scope: z.string(),
  refresh_token: z.string().optional(),
  expires_at: z.number().optional(),
});

export type OAuthToken =
  z.infer<typeof OAuthTokenSchema>;

export interface TokenStore {
  save(token: OAuthToken): Promise<void>;
  load(): Promise<OAuthToken | null>;
  clear(): Promise<void>;
}

export class MemoryTokenStore
  implements TokenStore {
  #token: OAuthToken | null = null;

  async save(token: OAuthToken): Promise<void> {
    this.#token = token;
  }

  async load(): Promise<OAuthToken | null> {
    return this.#token;
  }

  async clear(): Promise<void> {
    this.#token = null;
  }
}

export class FileTokenStore
  implements TokenStore {
  #path: string;

  constructor(path: string) {
    this.#path = path;
  }

  async save(token: OAuthToken): Promise<void> {
    await writeFile(
      this.#path,
      JSON.stringify(token, null, 2),
      'utf8',
    );
  }

  async load(): Promise<OAuthToken | null> {
    try {
      const raw = await readFile(
        this.#path, 'utf8',
      );
      return OAuthTokenSchema.parse(
        JSON.parse(raw),
      );
    } catch {
      return null;
    }
  }

  async clear(): Promise<void> {
    try {
      const { unlink } =
        await import('node:fs/promises');
      await unlink(this.#path);
    } catch {
      // File may not exist
    }
  }
}
