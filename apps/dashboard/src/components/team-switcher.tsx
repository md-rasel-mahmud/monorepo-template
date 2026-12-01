"use client"

import React from "react"
import { useSelector } from "react-redux"

import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@repo/ui/sidebar"
import { APP_CONFIG } from "@/config/app.config"
import { type RootState } from "@/lib/store/store"

export interface TeamSwitcherProps {
  teams?: {
    name: string
    logo: React.ReactNode
    plan: string
  }[]
}

export function TeamSwitcher({ teams }: TeamSwitcherProps) {
  const authUser = useSelector((state: RootState) => state.auth.user)
  const currentRole = authUser?.user?.role

  const brandName = teams?.[0]?.name || APP_CONFIG.appName
  const subtitle = teams?.[0]?.plan || currentRole || "Starter"
  const logo = teams?.[0]?.logo || (
    <img
      src="/logo.svg"
      alt={brandName}
      className="size-8 rounded-lg object-contain"
    />
  )

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <SidebarMenuButton size="lg" className="cursor-default">
          <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-primary/10 text-primary overflow-hidden">
            {logo}
          </div>

          <div className="grid flex-1 text-left text-sm leading-tight min-w-0">
            <span className="truncate font-semibold">{brandName}</span>
            <span className="truncate text-xs text-muted-foreground">
              {subtitle}
            </span>
          </div>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
