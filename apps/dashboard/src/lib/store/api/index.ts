import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react"

type AuthTokenState = {
  auth?: {
    token?: string | null
  }
}

const baseQuery = fetchBaseQuery({
  baseUrl: import.meta.env.VITE_API_BASE_URL,
  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as AuthTokenState)?.auth?.token

    if (token) {
      headers.set("authorization", `Bearer ${token}`)
    }

    return headers
  },
})

export const api = createApi({
  reducerPath: "api",
  baseQuery,
  tagTypes: ["Users", "Admins", "Demo"],
  endpoints: () => ({}),
})
