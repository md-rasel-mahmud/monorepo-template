import * as React from "react"
import { ShoppingBag } from "lucide-react"
import { APP_CONFIG } from "@/config/app.config"
import { cn } from "@/lib/utils"

interface LogoProps {
  size?: number
  className?: string
}

export function Logo({ size = 28, className }: LogoProps) {
  return (
    <div
      className={cn(
        "flex items-center justify-center rounded-lg bg-primary/10 text-primary",
        className
      )}
      style={{ width: size, height: size }}
      aria-label={`${APP_CONFIG.appName} Logo`}
    >
      <ShoppingBag style={{ width: size * 0.6, height: size * 0.6 }} />
    </div>
  )
}
