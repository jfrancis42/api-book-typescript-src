// ---- Types ----

export type HttpMethod =
  | 'GET'
  | 'HEAD'
  | 'POST'
  | 'PUT'
  | 'PATCH'
  | 'DELETE'
  | 'OPTIONS';

export interface MethodConstraints {
  method: HttpMethod;
  /**
   * Safe: does not modify server state.
   * GET and HEAD are safe; POST/PUT/PATCH/DELETE
   * are not.
   */
  safe: boolean;
  /**
   * Idempotent: calling N times has the same
   * effect as calling once.
   * GET, HEAD, PUT, DELETE are idempotent.
   * POST and PATCH are not.
   */
  idempotent: boolean;
  /**
   * Whether the request typically has a body.
   */
  hasBody: boolean;
  /** Conventional CRUD mapping. */
  crud: 'create' | 'read' | 'update' | 'delete'
    | 'utility';
}

// ---- RestMethod typed object ----

export const RestMethod = {
  GET: {
    method: 'GET',
    safe: true,
    idempotent: true,
    hasBody: false,
    crud: 'read',
  },
  HEAD: {
    method: 'HEAD',
    safe: true,
    idempotent: true,
    hasBody: false,
    crud: 'utility',
  },
  POST: {
    method: 'POST',
    safe: false,
    idempotent: false,
    hasBody: true,
    crud: 'create',
  },
  PUT: {
    method: 'PUT',
    safe: false,
    idempotent: true,
    hasBody: true,
    crud: 'update',
  },
  PATCH: {
    method: 'PATCH',
    safe: false,
    idempotent: false,
    hasBody: true,
    crud: 'update',
  },
  DELETE: {
    method: 'DELETE',
    safe: false,
    idempotent: true,
    hasBody: false,
    crud: 'delete',
  },
  OPTIONS: {
    method: 'OPTIONS',
    safe: true,
    idempotent: true,
    hasBody: false,
    crud: 'utility',
  },
} as const satisfies Record<
  HttpMethod,
  MethodConstraints
>;

// ---- Helpers ----

export function isSafeMethod(
  m: HttpMethod,
): boolean {
  return RestMethod[m].safe;
}

export function isIdempotentMethod(
  m: HttpMethod,
): boolean {
  return RestMethod[m].idempotent;
}

export function isRetryableMethod(
  m: HttpMethod,
): boolean {
  // Safe methods can always be retried.
  // Idempotent-but-not-safe methods (PUT, DELETE)
  // are retryable in most cases too.
  return RestMethod[m].idempotent;
}

/**
 * Given a REST resource path and method, build
 * a description of the operation for logging.
 */
export function describeOperation(
  method: HttpMethod,
  path: string,
): string {
  const { crud } = RestMethod[method];
  return `${method} ${path} [${crud}]`;
}
