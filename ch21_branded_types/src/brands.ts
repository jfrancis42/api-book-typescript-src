export type Brand<T, K extends string> =
  T & { readonly __brand: K };

export type UserId = Brand<number, 'UserId'>;
export type RepoId = Brand<number, 'RepoId'>;
export type IssueNumber = Brand<
  number, 'IssueNumber'
>;
export type GitHubLogin = Brand<
  string, 'GitHubLogin'
>;
export type ShaHash = Brand<string, 'ShaHash'>;

export function toUserId(n: number): UserId {
  if (!Number.isInteger(n) || n <= 0) {
    throw new RangeError(
      `Invalid UserId: ${n}`,
    );
  }
  return n as UserId;
}

export function toRepoId(n: number): RepoId {
  if (!Number.isInteger(n) || n <= 0) {
    throw new RangeError(
      `Invalid RepoId: ${n}`,
    );
  }
  return n as RepoId;
}

export function toIssueNumber(
  n: number,
): IssueNumber {
  if (!Number.isInteger(n) || n <= 0) {
    throw new RangeError(
      `Invalid IssueNumber: ${n}`,
    );
  }
  return n as IssueNumber;
}

export function toLogin(
  s: string,
): GitHubLogin {
  if (!/^[a-zA-Z\d](?:[a-zA-Z\d]|-(?=[a-zA-Z\d])){0,38}$/.test(s)) {
    throw new TypeError(
      `Invalid GitHub login: ${s}`,
    );
  }
  return s as GitHubLogin;
}

export function toShaHash(
  s: string,
): ShaHash {
  if (!/^[0-9a-f]{40}$/.test(s)) {
    throw new TypeError(
      `Invalid SHA hash: ${s}`,
    );
  }
  return s as ShaHash;
}
