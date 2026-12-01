const appConfig = () => ({
  environment: process.env.NODE_ENV || "development",
  jwt_secret: process.env.JWT_SECRET,
  access_token_expiration_minute: process.env.JWT_ACCESS_EXPIRATION_MINUTES,
  access_token_expiration_days: process.env.JWT_ACCESS_EXPIRATION_DAYS,
  refresh_token_expiration_days: process.env.JWT_REFRESH_EXPIRATION_DAYS,
  master_password: process.env.MASTER_PASSWORD,
  frontend_url: process.env.FRONTEND_URL || "http://localhost:7722",
  backend_url: process.env.APP_URL || "http://localhost:7733",
});

export type AppConfigType = ReturnType<typeof appConfig>;

export { appConfig };
