import { api } from "@/lib/store/api"
import { setUser } from "@/lib/store/slices/auth.slice"
import { type Gender } from "@/enums/gender.enums"
import { type RolesEnum } from "@/enums/role.enum"
import { type UserStatus } from "@/enums/status.enum"

export interface ManagedAccount {
  _id: string
  name?: string
  phone: string
  email?: string
  role: RolesEnum
  gender?: Gender
  address?: string
  avatar?: string
  status: UserStatus
  createdAt?: string
  updatedAt?: string
}

export interface PaginationMeta {
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface AccountStats {
  total: number
  active: number
  inactive: number
  banned: number
}

export interface PaginatedAccountsResponse {
  items: ManagedAccount[]
  meta: PaginationMeta
  stats: AccountStats
}

export interface ListAccountsParams {
  search?: string
  status?: string
  page?: number
  limit?: number
  sortBy?: string
  sortOrder?: "asc" | "desc"
}

export interface CreateAccountPayload {
  name: string
  phone: string
  password: string
  email?: string
  gender?: Gender
  address?: string
  status?: UserStatus
}

export interface UpdateAccountPayload {
  name?: string
  phone?: string
  password?: string
  email?: string
  gender?: Gender
  address?: string
  status?: UserStatus
}

export interface ChangePasswordPayload {
  currentPassword: string
  newPassword: string
}

const EMPTY_PAGINATED_RESPONSE: PaginatedAccountsResponse = {
  items: [],
  meta: { page: 1, limit: 10, total: 0, totalPages: 1 },
  stats: { total: 0, active: 0, inactive: 0, banned: 0 },
}

const buildQueryParams = (params?: ListAccountsParams) => {
  const query: Record<string, string | number> = {}
  if (params?.search?.trim()) query.search = params.search.trim()
  if (params?.status && params.status !== "ALL") query.status = params.status
  if (params?.page) query.page = params.page
  if (params?.limit) query.limit = params.limit
  if (params?.sortBy) query.sortBy = params.sortBy
  if (params?.sortOrder) query.sortOrder = params.sortOrder
  return query
}

const normalizePaginatedResponse = (
  response: any
): PaginatedAccountsResponse => {
  const data = response?.data
  if (!data || !Array.isArray(data.items)) {
    return EMPTY_PAGINATED_RESPONSE
  }
  return {
    items: data.items,
    meta: data.meta || EMPTY_PAGINATED_RESPONSE.meta,
    stats: data.stats || EMPTY_PAGINATED_RESPONSE.stats,
  }
}

export const userApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getCurrentUser: builder.query<any, void>({
      query: () => "users/profile",
    }),

    updateCurrentUser: builder.mutation<any, { body: Record<string, unknown> }>(
      {
        query: ({ body }) => ({
          url: "users/profile",
          method: "PATCH",
          body,
        }),
        async onQueryStarted({ body }, { dispatch, queryFulfilled }) {
          const patchResult = dispatch(
            userApi.util.updateQueryData(
              "getCurrentUser",
              undefined,
              (draft: any) => {
                if (draft?.data?.user) {
                  Object.assign(draft.data.user, body)
                }
              }
            )
          )

          try {
            const { data } = await queryFulfilled
            const updatedUser = data?.data?.user
            if (updatedUser) {
              dispatch(
                setUser({
                  user: {
                    user: updatedUser,
                    profile: updatedUser,
                  },
                })
              )
              dispatch(
                userApi.util.updateQueryData(
                  "getCurrentUser",
                  undefined,
                  (draft: any) => {
                    if (draft?.data) {
                      draft.data.user = updatedUser
                    }
                  }
                )
              )
            }
          } catch {
            patchResult.undo()
          }
        },
      }
    ),

    changePassword: builder.mutation<any, ChangePasswordPayload>({
      query: (body) => ({
        url: "users/profile/password",
        method: "PATCH",
        body,
      }),
    }),

    // ==================== SUPER_ADMIN: Admin Management ====================

    getPlatformAdmins: builder.query<
      PaginatedAccountsResponse,
      ListAccountsParams | void
    >({
      query: (params) => ({
        url: "/users/admins",
        params: params ? buildQueryParams(params) : undefined,
      }),
      transformResponse: normalizePaginatedResponse,
      providesTags: ["Admins"],
    }),

    createPlatformAdmin: builder.mutation<any, CreateAccountPayload>({
      query: (body) => ({
        url: "/users/admins",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Admins"],
    }),

    updatePlatformAdmin: builder.mutation<
      any,
      { id: string; body: UpdateAccountPayload }
    >({
      query: ({ id, body }) => ({
        url: `/users/admins/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Admins"],
    }),

    updateAdminStatus: builder.mutation<
      any,
      { id: string; status: UserStatus }
    >({
      query: ({ id, status }) => ({
        url: `/users/admins/${id}/status`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: ["Admins"],
    }),

    deletePlatformAdmin: builder.mutation<any, string>({
      query: (id) => ({
        url: `/users/admins/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Admins"],
    }),

    // ==================== SUPER_ADMIN & ADMIN: User Management ====================

    getUsers: builder.query<
      PaginatedAccountsResponse,
      ListAccountsParams | void
    >({
      query: (params) => ({
        url: "/users",
        params: params ? buildQueryParams(params) : undefined,
      }),
      transformResponse: normalizePaginatedResponse,
      providesTags: ["Users"],
    }),

    createUser: builder.mutation<any, CreateAccountPayload>({
      query: (body) => ({
        url: "/users",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Users"],
    }),

    updateUser: builder.mutation<
      any,
      { id: string; body: UpdateAccountPayload }
    >({
      query: ({ id, body }) => ({
        url: `/users/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Users"],
    }),

    updateUserStatus: builder.mutation<any, { id: string; status: UserStatus }>(
      {
        query: ({ id, status }) => ({
          url: `/users/${id}/status`,
          method: "PATCH",
          body: { status },
        }),
        invalidatesTags: ["Users"],
      }
    ),

    deleteUser: builder.mutation<any, string>({
      query: (id) => ({
        url: `/users/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Users"],
    }),
  }),
})

export const {
  useGetCurrentUserQuery,
  useUpdateCurrentUserMutation,
  useChangePasswordMutation,
  useGetPlatformAdminsQuery,
  useCreatePlatformAdminMutation,
  useUpdatePlatformAdminMutation,
  useUpdateAdminStatusMutation,
  useDeletePlatformAdminMutation,
  useGetUsersQuery,
  useCreateUserMutation,
  useUpdateUserMutation,
  useUpdateUserStatusMutation,
  useDeleteUserMutation,
} = userApi
