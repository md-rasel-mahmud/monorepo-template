import * as React from "react"
import { APP_CONFIG } from "@/config/app.config"
import { cn } from "@/lib/utils"

interface LogoProps {
  size?: number
  className?: string
}

export function Logo({ size = 28, className }: LogoProps) {
  return (
    <img
      src="/logo.svg"
      alt={`${APP_CONFIG.appName} Logo`}
      width={size}
      height={size}
      className={cn("rounded-lg object-contain", className)}
      style={{ width: size, height: size }}
    />
  )
}
