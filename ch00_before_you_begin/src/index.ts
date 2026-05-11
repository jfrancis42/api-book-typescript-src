import { execSync } from 'node:child_process';

// ---- Types ----

export interface VersionInfo {
  major: number;
  minor: number;
  patch: number;
  raw: string;
}

export interface EnvironmentCheck {
  node: VersionInfo;
  typescript: VersionInfo;
  ok: boolean;
  issues: string[];
}

// ---- Helpers ----

export function parseVersion(
  raw: string,
): VersionInfo {
  const clean = raw.replace(/^[v^~>=<]/, '');
  const parts = clean.split('.').map(Number);
  return {
    major: parts[0] ?? 0,
    minor: parts[1] ?? 0,
    patch: parts[2] ?? 0,
    raw,
  };
}

// ---- Environment class ----

export class Environment {
  static getNodeVersion(): VersionInfo {
    return parseVersion(process.version);
  }

  static getTypeScriptVersion(): VersionInfo {
    try {
      const out = execSync(
        'npx tsc --version 2>/dev/null',
        { encoding: 'utf8' },
      );
      const match = out.match(
        /Version\s+([\d.]+)/,
      );
      const raw = match?.[1] ?? '0.0.0';
      return parseVersion(raw);
    } catch {
      return parseVersion('0.0.0');
    }
  }

  static check(
    minNodeMajor = 22,
    minTsMajor = 5,
  ): EnvironmentCheck {
    const node = Environment.getNodeVersion();
    const typescript =
      Environment.getTypeScriptVersion();

    const issues: string[] = [];

    if (node.major < minNodeMajor) {
      issues.push(
        `Node.js ${minNodeMajor}+ required,` +
        ` found ${node.raw}`,
      );
    }
    if (typescript.major < minTsMajor) {
      issues.push(
        `TypeScript ${minTsMajor}+ required,` +
        ` found ${typescript.raw}`,
      );
    }

    return {
      node,
      typescript,
      ok: issues.length === 0,
      issues,
    };
  }
}
