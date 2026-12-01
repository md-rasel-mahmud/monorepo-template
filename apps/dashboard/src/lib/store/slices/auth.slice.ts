import { type Gender } from "@/enums/gender.enums"
import { type RolesEnum } from "@/enums/role.enum"
import { createSlice, type PayloadAction } from "@reduxjs/toolkit"

export interface AuthUserRecord {
  _id: string
  name?: string
  phone: string
  email?: string
  role: RolesEnum
  gender?: Gender
  address?: string
  avatar?: string
  status?: string
}

interface AuthState {
  user?: null | {
    user: AuthUserRecord
    profile?: AuthUserRecord
  }
  token?: string | null
  isLoading?: boolean
}

const initialState = {
  user: null,
  token: localStorage.getItem("token") || null,
} satisfies AuthState as unknown as AuthState

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setUser: (
      state,
      action: PayloadAction<{
        user: AuthState["user"]
        token?: string | null
      } | null>
    ) => {
      state.user = action.payload?.user ?? null

      if (action.payload?.token) {
        state.token = action.payload.token
        localStorage.setItem("token", action.payload.token)
      }
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload
    },
    logout: (state) => {
      state.user = null
      state.token = null
      state.isLoading = false
      localStorage.removeItem("token")
    },
    resetUser: (state) => {
      state.user = null
      state.token = null
      state.isLoading = false
      localStorage.removeItem("token")
    },
  },
})

export const { setUser, setLoading, logout, resetUser } = authSlice.actions
export default authSlice.reducer
