/* eslint-disable react-refresh/only-export-components */
import React, { Suspense, lazy } from "react"
import { RolesEnum } from "@/enums/role.enum"

const Dashboard = lazy(() => import("@/pages/private/Dashboard"))
const DemoPage = lazy(() => import("@/pages/private/DemoPage"))
const Profile = lazy(() => import("@/pages/private/Profile"))

const withSuspense = (element: React.ReactNode) => (
  <Suspense
    fallback={
      <div className="p-6 space-y-4">
        <div className="h-8 w-48 bg-muted animate-pulse rounded-md" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="h-28 bg-muted animate-pulse rounded-xl" />
          <div className="h-28 bg-muted animate-pulse rounded-xl" />
          <div className="h-28 bg-muted animate-pulse rounded-xl" />
        </div>
        <div className="h-64 bg-muted animate-pulse rounded-xl" />
      </div>
    }
  >
    {element}
  </Suspense>
)

const ALL_AUTHENTICATED_ROLES = [
  RolesEnum.SUPER_ADMIN,
  RolesEnum.ADMIN,
  RolesEnum.USER,
]

export const privateRoutes = [
  {
    path: "/dashboard",
    element: withSuspense(<Dashboard />),
    allowRoutes: ALL_AUTHENTICATED_ROLES,
  },
  {
    path: "/demo",
    element: withSuspense(<DemoPage />),
    allowRoutes: ALL_AUTHENTICATED_ROLES,
  },
  {
    path: "/profile",
    element: withSuspense(<Profile />),
    allowRoutes: ALL_AUTHENTICATED_ROLES,
  },
]
