import { APP_INFO } from "./app-info.config";

const localUrl = (port: number) => `http://localhost:${port}`;

const configuredUrl = (value: string | undefined, fallback: string) =>
  value?.split(",")[0]?.trim().replace(/\/+$/, "") || fallback;

const appConfig = () => ({
  environment: process.env.NODE_ENV || "development",
  jwt_secret: process.env.JWT_SECRET,
  access_token_expiration_minute: process.env.JWT_ACCESS_EXPIRATION_MINUTES,
  access_token_expiration_days: process.env.JWT_ACCESS_EXPIRATION_DAYS,
  refresh_token_expiration_days: process.env.JWT_REFRESH_EXPIRATION_DAYS,
  master_password: process.env.MASTER_PASSWORD,
  frontend_url: configuredUrl(
    process.env.FRONTEND_URL,
    localUrl(APP_INFO.ports.dashboard),
  ),
  backend_url: configuredUrl(
    process.env.APP_URL,
    localUrl(APP_INFO.ports.backend),
  ),
});

export type AppConfigType = ReturnType<typeof appConfig>;

export { appConfig };
