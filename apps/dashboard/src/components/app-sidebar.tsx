"use client"

import * as React from "react"
import { useSelector } from "react-redux"
import { useLocation } from "react-router"
import { useTranslation } from "react-i18next"

import { NavMain } from "@/components/nav-main"
import { NavUser } from "@/components/nav-user"
import { TeamSwitcher } from "@/components/team-switcher"
import { sidebarMenuItems } from "@/constants/sidebar-menu-items"
import { type RootState } from "@/lib/store/store"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@repo/ui/sidebar"

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const location = useLocation()
  const { t } = useTranslation()
  const authUser = useSelector((state: RootState) => state.auth.user)
  const currentRole = authUser?.user?.role

  const navMainItems = React.useMemo(() => {
    if (!currentRole) {
      return []
    }

    return sidebarMenuItems
      .filter((item) => item.roles.includes(currentRole))
      .map((item) => ({
        title: t(item.labelKey, item.label),
        url: item.path,
        icon: React.createElement(item.icon, { className: "size-4" }),
        isActive:
          location.pathname === item.path ||
          location.pathname.startsWith(`${item.path}/`),
        items: item.children
          ?.filter((child) => child.roles.includes(currentRole))
          .map((child) => ({
            title: t(child.labelKey, child.label),
            url: child.path,
          })),
      }))
  }, [currentRole, location.pathname, t])

  const sidebarUser = React.useMemo(
    () => ({
      name: authUser?.user?.name || authUser?.profile?.name || "User",
      email: authUser?.user?.phone || "",
      role: authUser?.user?.role || "User",
      avatar: authUser?.user?.avatar || "",
    }),
    [authUser]
  )

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <TeamSwitcher />
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={navMainItems} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={sidebarUser} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
