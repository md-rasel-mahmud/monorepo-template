import { api } from "@/lib/store/api"

export interface DemoItem {
  _id: string
  title: string
  description?: string
  status: "ACTIVE" | "INACTIVE"
  createdAt?: string
  updatedAt?: string
}

export interface CreateDemoPayload {
  title: string
  description?: string
  status?: "ACTIVE" | "INACTIVE"
}

export interface UpdateDemoPayload {
  id: string
  body: Partial<CreateDemoPayload>
}

export const demoApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getDemoItems: builder.query<DemoItem[], void>({
      query: () => "demo",
      transformResponse: (response: any) => response?.data || [],
      providesTags: ["Demo"],
    }),
    createDemoItem: builder.mutation<any, CreateDemoPayload>({
      query: (body) => ({
        url: "demo",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Demo"],
    }),
    updateDemoItem: builder.mutation<any, UpdateDemoPayload>({
      query: ({ id, body }) => ({
        url: `demo/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Demo"],
    }),
    deleteDemoItem: builder.mutation<any, string>({
      query: (id) => ({
        url: `demo/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Demo"],
    }),
  }),
})

export const {
  useGetDemoItemsQuery,
  useCreateDemoItemMutation,
  useUpdateDemoItemMutation,
  useDeleteDemoItemMutation,
} = demoApi
