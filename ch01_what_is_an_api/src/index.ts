// ---- Types ----

export type StatusFamily =
  | 'informational'
  | 'success'
  | 'redirect'
  | 'clientError'
  | 'serverError';

export interface StatusInfo {
  code: number;
  name: string;
  family: StatusFamily;
  retryable: boolean;
  description: string;
}

// ---- Known status codes ----

const STATUS_MAP: ReadonlyMap<number, StatusInfo> =
  new Map([
    [200, {
      code: 200,
      name: 'OK',
      family: 'success',
      retryable: false,
      description: 'Request succeeded',
    }],
    [201, {
      code: 201,
      name: 'Created',
      family: 'success',
      retryable: false,
      description: 'Resource was created',
    }],
    [204, {
      code: 204,
      name: 'No Content',
      family: 'success',
      retryable: false,
      description: 'Success, no response body',
    }],
    [301, {
      code: 301,
      name: 'Moved Permanently',
      family: 'redirect',
      retryable: false,
      description: 'Resource moved permanently',
    }],
    [304, {
      code: 304,
      name: 'Not Modified',
      family: 'redirect',
      retryable: false,
      description: 'Cached content still valid',
    }],
    [400, {
      code: 400,
      name: 'Bad Request',
      family: 'clientError',
      retryable: false,
      description: 'Malformed request',
    }],
    [401, {
      code: 401,
      name: 'Unauthorized',
      family: 'clientError',
      retryable: false,
      description: 'Missing or invalid credentials',
    }],
    [403, {
      code: 403,
      name: 'Forbidden',
      family: 'clientError',
      retryable: false,
      description: 'Credentials valid but no permission',
    }],
    [404, {
      code: 404,
      name: 'Not Found',
      family: 'clientError',
      retryable: false,
      description: 'Resource does not exist',
    }],
    [422, {
      code: 422,
      name: 'Unprocessable Entity',
      family: 'clientError',
      retryable: false,
      description: 'Validation failed',
    }],
    [429, {
      code: 429,
      name: 'Too Many Requests',
      family: 'clientError',
      retryable: true,
      description: 'Rate limit exceeded',
    }],
    [500, {
      code: 500,
      name: 'Internal Server Error',
      family: 'serverError',
      retryable: true,
      description: 'Server encountered an error',
    }],
    [502, {
      code: 502,
      name: 'Bad Gateway',
      family: 'serverError',
      retryable: true,
      description: 'Upstream server error',
    }],
    [503, {
      code: 503,
      name: 'Service Unavailable',
      family: 'serverError',
      retryable: true,
      description: 'Server temporarily unavailable',
    }],
  ]);

// ---- HttpStatus class ----

export class HttpStatus {
  readonly #code: number;

  constructor(code: number) {
    this.#code = code;
  }

  get code(): number {
    return this.#code;
  }

  get family(): StatusFamily {
    if (this.#code >= 100 && this.#code < 200) {
      return 'informational';
    }
    if (this.#code >= 200 && this.#code < 300) {
      return 'success';
    }
    if (this.#code >= 300 && this.#code < 400) {
      return 'redirect';
    }
    if (this.#code >= 400 && this.#code < 500) {
      return 'clientError';
    }
    return 'serverError';
  }

  get isSuccess(): boolean {
    return this.family === 'success';
  }

  get isRedirect(): boolean {
    return this.family === 'redirect';
  }

  get isClientError(): boolean {
    return this.family === 'clientError';
  }

  get isServerError(): boolean {
    return this.family === 'serverError';
  }

  get isRetryable(): boolean {
    const known = STATUS_MAP.get(this.#code);
    if (known !== undefined) {
      return known.retryable;
    }
    // Unknown 5xx are generally retryable;
    // unknown 4xx are not.
    return this.isServerError;
  }

  lookup(): StatusInfo | undefined {
    return STATUS_MAP.get(this.#code);
  }

  toString(): string {
    const info = this.lookup();
    if (info) {
      return `${this.#code} ${info.name}`;
    }
    return `${this.#code} ${this.family}`;
  }
}
