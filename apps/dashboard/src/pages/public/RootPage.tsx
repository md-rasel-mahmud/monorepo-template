import { type RootState } from "@/lib/store/store"
import { useSelector } from "react-redux"
import { Navigate } from "react-router"

const RootPage = () => {
  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") : null
  const currentUser = useSelector((state: RootState) => state.auth.user)

  if (token && currentUser?.user?.role) {
    return <Navigate to="/dashboard" replace />
  }

  return <Navigate to="/auth/login" replace />
}

export default RootPage
