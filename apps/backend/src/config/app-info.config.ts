import * as fs from "fs";
import * as path from "path";

export interface RootAppInfo {
  appName: string;
  slug: string;
  description: string;
  shortDescription: string;
  version: string;
  author: string;
  website: string;
  email: string;
  ports: {
    web: number;
    dashboard: number;
    backend: number;
  };
}

const DEFAULT_APP_INFO: RootAppInfo = {
  appName: "Monorepo Template",
  slug: "monorepo-template",
  description:
    "This is a modern full-stack template built with NestJS, MongoDB, React, and Next.js.",
  shortDescription: "Modern full-stack template",
  version: "1.0.0",
  author: "Monorepo Template Team",
  website: "https://example.com",
  email: "[EMAIL_ADDRESS]",
  ports: {
    web: 9000,
    dashboard: 8000,
    backend: 7000,
  },
};

function loadRootAppInfo(): RootAppInfo {
  const candidates = [
    path.resolve(__dirname, "../../../../app.config.json"),
    path.resolve(process.cwd(), "../../app.config.json"),
    path.resolve(process.cwd(), "app.config.json"),
  ];

  for (const candidate of candidates) {
    try {
      if (fs.existsSync(candidate)) {
        const raw = fs.readFileSync(candidate, "utf8");
        const parsed = JSON.parse(raw);
        return {
          ...DEFAULT_APP_INFO,
          ...parsed,
          ports: {
            ...DEFAULT_APP_INFO.ports,
            ...(parsed?.ports || {}),
          },
        };
      }
    } catch {
      // Fall back to default app info if root config cannot be parsed
    }
  }

  return DEFAULT_APP_INFO;
}

export const APP_INFO: RootAppInfo = loadRootAppInfo();
