import { RolesEnum } from "@/enums/role.enum"
import { Home, Layers, User, type LucideIcon } from "lucide-react"

export interface SidebarMenuItem {
  path: string
  icon: LucideIcon
  label: string
  labelKey: string
  roles: RolesEnum[]
  children?: SidebarMenuItem[]
}

const ALL_AUTHENTICATED_ROLES = [
  RolesEnum.SUPER_ADMIN,
  RolesEnum.ADMIN,
  RolesEnum.USER,
]

export const sidebarMenuItems: SidebarMenuItem[] = [
  {
    path: "/dashboard",
    icon: Home,
    label: "Dashboard",
    labelKey: "dashboard",
    roles: ALL_AUTHENTICATED_ROLES,
  },
  {
    path: "/demo",
    icon: Layers,
    label: "Demo Module",
    labelKey: "demo_module",
    roles: ALL_AUTHENTICATED_ROLES,
  },
  {
    path: "/profile",
    icon: User,
    label: "Profile",
    labelKey: "profile",
    roles: ALL_AUTHENTICATED_ROLES,
  },
]
