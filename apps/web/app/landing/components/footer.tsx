"use client"

import { Logo } from "@/components/logo"
import { APP_CONFIG } from "@/config/app.config"

export function LandingFooter() {
  return (
    <footer className="border-t bg-background">
      <div className="container mx-auto flex flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row sm:px-6 lg:px-8">
        <div className="flex items-center space-x-2">
          <Logo size={24} />
          <span className="font-semibold">{APP_CONFIG.appName}</span>
          <span className="text-xs text-muted-foreground">
            · {APP_CONFIG.shortDescription}
          </span>
        </div>
        <div className="flex flex-col items-center gap-1 text-sm text-muted-foreground sm:items-end">
          <p>
            © {new Date().getFullYear()} {APP_CONFIG.appName} (v
            {APP_CONFIG.version}). All rights reserved.
          </p>
          <p className="text-xs">{APP_CONFIG.email}</p>
        </div>
      </div>
    </footer>
  )
}
