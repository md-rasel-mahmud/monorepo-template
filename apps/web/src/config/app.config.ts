import rootAppConfig from "../../../../app.config.json"

const configuredDashboardUrl =
  process.env.NEXT_PUBLIC_DASHBOARD_URL?.replace(/\/+$/, "")

export const APP_CONFIG = rootAppConfig

export const DASHBOARD_URL =
  configuredDashboardUrl ||
  `http://localhost:${APP_CONFIG.ports.dashboard}`
