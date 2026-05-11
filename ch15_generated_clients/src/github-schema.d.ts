/**
 * Minimal OpenAPI schema types for ch15 demo.
 *
 * In production, generate this file with:
 *   npm run generate
 *
 * This creates types from the full GitHub API spec.
 */

export interface paths {
  '/users/{username}': {
    get: {
      parameters: {
        path: { username: string };
      };
      responses: {
        200: {
          content: {
            'application/json': {
              login: string;
              id: number;
              name: string | null;
              email: string | null;
              public_repos: number;
              followers: number;
              following: number;
            };
          };
        };
        404: {
          content: {
            'application/json': {
              message: string;
              documentation_url: string;
            };
          };
        };
      };
    };
  };
  '/repos/{owner}/{repo}/issues': {
    get: {
      parameters: {
        path: {
          owner: string;
          repo: string;
        };
        query?: {
          state?: 'open' | 'closed' | 'all';
          per_page?: number;
          page?: number;
        };
      };
      responses: {
        200: {
          content: {
            'application/json': Array<{
              id: number;
              number: number;
              title: string;
              state: 'open' | 'closed';
              body: string | null;
            }>;
          };
        };
        404: {
          content: {
            'application/json': {
              message: string;
            };
          };
        };
      };
    };
    post: {
      parameters: {
        path: {
          owner: string;
          repo: string;
        };
      };
      requestBody: {
        content: {
          'application/json': {
            title: string;
            body?: string;
            labels?: string[];
          };
        };
      };
      responses: {
        201: {
          content: {
            'application/json': {
              id: number;
              number: number;
              title: string;
              state: 'open' | 'closed';
              body: string | null;
            };
          };
        };
      };
    };
  };
}
