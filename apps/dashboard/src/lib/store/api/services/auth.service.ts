import { api } from "@/lib/store/api"
import { setUser } from "@/lib/store/slices/auth.slice"
import { errorSetter } from "@/lib/utils"
import { userApi } from "./user.service"

interface AuthMutationArg {
  postBody: Record<string, unknown>
  setError?: (field: any, error: { type: string; message: string }) => void
  navigate?: (to: string, options?: { replace?: boolean }) => void
}

export const authApi = api.injectEndpoints({
  endpoints: (builder) => ({
    signup: builder.mutation<any, AuthMutationArg>({
      query: ({ postBody }) => ({
        url: "auth/signup",
        method: "POST",
        body: postBody,
      }),
      async onQueryStarted({ setError, navigate }, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled

          if (data && navigate) {
            navigate("/auth/login")
          }
        } catch (error) {
          if (setError) {
            errorSetter(error as any, setError as any)
          }
        }
      },
    }),

    login: builder.mutation<any, AuthMutationArg>({
      query: ({ postBody }) => ({
        url: "auth/login",
        method: "POST",
        body: postBody,
      }),
      async onQueryStarted(
        { setError, navigate },
        { dispatch, queryFulfilled }
      ) {
        try {
          const { data } = await queryFulfilled
          const payload = data?.data

          dispatch(
            setUser({
              user: { user: payload?.user, profile: payload?.user },
              token: payload?.accessToken,
            })
          )

          if (payload?.user) {
            dispatch(
              userApi.util.upsertQueryData("getCurrentUser", undefined, {
                data: {
                  user: payload.user,
                  profile: payload.user,
                },
                message: "User fetched successfully",
              })
            )
          }

          if (navigate) {
            navigate("/dashboard", { replace: true })
          }
        } catch (error) {
          if (setError) {
            errorSetter(error as any, setError as any)
          }
        }
      },
    }),
  }),
})

export const { useSignupMutation, useLoginMutation } = authApi
