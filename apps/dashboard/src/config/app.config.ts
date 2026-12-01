import rootAppConfig from "../../../../app.config.json"

const configuredApiBaseUrl = import.meta.env.VITE_API_BASE_URL?.replace(
  /\/+$/,
  "",
)

export const APP_CONFIG = rootAppConfig

export const API_BASE_URL =
  configuredApiBaseUrl ||
  `http://localhost:${APP_CONFIG.ports.backend}/api/v1`
