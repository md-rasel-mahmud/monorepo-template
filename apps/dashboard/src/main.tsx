import { StrictMode } from "react"
import { createRoot } from "react-dom/client"

import "./index.css"
import "@/lib/i18n"
import App from "./App.tsx"

import { ErrorBoundary } from "@/components/common/ErrorBoundary"
import { APP_CONFIG } from "@/config/app.config"

document.title = APP_CONFIG.appName

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>
)
