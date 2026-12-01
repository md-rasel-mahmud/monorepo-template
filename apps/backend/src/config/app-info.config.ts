import * as fs from "fs";
import * as path from "path";

export interface SeedUserInfo {
  key: string;
  label: string;
  name: string;
  email: string;
  phone: string;
  password: string;
  role: string;
}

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
  seedUsers: SeedUserInfo[];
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
    web: 9001,
    dashboard: 9002,
    backend: 9003,
  },
  seedUsers: [
    {
      key: "super_admin",
      label: "Super Admin",
      name: "Super Admin",
      email: "superadmin@example.com",
      phone: "01700000000",
      password: "superadmin123",
      role: "SUPER_ADMIN",
    },
    {
      key: "admin",
      label: "Admin",
      name: "Admin",
      email: "admin@example.com",
      phone: "01800000000",
      password: "admin123",
      role: "ADMIN",
    },
    {
      key: "demo_user",
      label: "Demo User",
      name: "Demo User",
      email: "demo@example.com",
      phone: "01900000000",
      password: "demo1234",
      role: "USER",
    },
  ],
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
          seedUsers: Array.isArray(parsed?.seedUsers)
            ? parsed.seedUsers
            : DEFAULT_APP_INFO.seedUsers,
        };
      }
    } catch {
      // Fall back to default app info if root config cannot be parsed
    }
  }

  return DEFAULT_APP_INFO;
}

export const APP_INFO: RootAppInfo = loadRootAppInfo();
