import React from "react"
import { useTranslation } from "react-i18next"
import { useSelector } from "react-redux"
import { Link } from "react-router"
import {
  ArrowRight,
  Layers,
  Package,
  Shield,
  ShieldCheck,
  Users,
} from "lucide-react"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@repo/ui/card"
import { Button } from "@repo/ui/button"
import StatsCard from "@/components/dashboard/StatsCard"
import { DashboardGreeting } from "@/components/common/DashboardGreeting"
import { APP_CONFIG } from "@/config/app.config"
import { RolesEnum } from "@/enums/role.enum"
import { useGetDemoItemsQuery } from "@/lib/store/api/services/demo.service"
import type { RootState } from "@/lib/store/store"

const Dashboard: React.FC = () => {
  const { t } = useTranslation()
  const authUser = useSelector((state: RootState) => state.auth.user)
  const profile = authUser?.profile || authUser?.user
  const role = authUser?.user?.role
  const { data: demoItems = [] } = useGetDemoItemsQuery()

  const activeDemoCount = demoItems.filter(
    (item) => item.status === "ACTIVE"
  ).length

  const isSuperAdmin = role === RolesEnum.SUPER_ADMIN
  const canManageUsers = role === RolesEnum.SUPER_ADMIN || role === RolesEnum.ADMIN

  return (
    <div className="fadeIn space-y-6">
      {profile && <DashboardGreeting profile={profile} />}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title={t("demo_items_total")}
          value={demoItems.length}
          icon={Layers}
          description={t("demo_items_total_desc")}
        />
        <StatsCard
          title={t("active_items")}
          value={activeDemoCount}
          icon={Package}
          description={t("active_items_desc")}
        />
        <StatsCard
          title={t("account_role")}
          value={role || "USER"}
          icon={ShieldCheck}
          description={t("current_session_role")}
        />
        <StatsCard
          title={t("user")}
          value={profile?.name || "—"}
          icon={Users}
          description={authUser?.user?.phone || ""}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>
            {APP_CONFIG.appName} — v{APP_CONFIG.version}
          </CardTitle>
          <CardDescription>{APP_CONFIG.description}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          {isSuperAdmin && (
            <Link to="/admins">
              <Button>
                <Shield className="size-4" />
                {t("admin_management")}
              </Button>
            </Link>
          )}
          {canManageUsers && (
            <Link to="/users">
              <Button variant={isSuperAdmin ? "outline" : "default"}>
                <Users className="size-4" />
                {t("user_management")}
              </Button>
            </Link>
          )}
          <Link to="/demo">
            <Button variant="outline">
              {t("open_demo_module")}
              <ArrowRight className="size-4" />
            </Button>
          </Link>
          <Link to="/profile">
            <Button variant="outline">{t("profile")}</Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  )
}

export default Dashboard
