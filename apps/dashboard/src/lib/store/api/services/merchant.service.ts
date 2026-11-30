import { api } from "../index"

export interface MerchantClinicBranch {
  _id: string
  name: string
  address?: string
  logo?: string
  contactNumber?: string
  isMainBranch?: boolean
  active?: boolean
  createdAt?: string
}

export interface MerchantSubscriptionInfo {
  _id: string
  planName: string
  monthlyPrice?: number
  halfYearlyPrice?: number
  yearlyPrice?: number
  doctorLimit?: number
  patientLimit?: number
  staffLimit?: number
}

export interface MerchantRecord {
  _id: string
  name: string
  email?: string
  mobile?: string
  phone?: string
  address?: string
  note?: string
  gender?: "MALE" | "FEMALE" | "OTHER"
  clinicName: string
  clinicAddress: string
  licenseNumber?: string
  subdomain?: string
  domain?: string
  customDomain?: string
  status: "ACTIVE" | "INACTIVE" | "BANNED" | string
  subscriptionStatus: "DEMO" | "ACTIVE" | "EXPIRED" | "PENDING" | string
  subscriptionStartDate?: string
  subscriptionEndDate?: string
  subscriptionPackage?: MerchantSubscriptionInfo | string | null
  numberOfBeds?: number
  servicesOffered?: string[]
  totalClinics?: number
  totalDoctors?: number
  totalPatients?: number
  totalStaff?: number
  user?: {
    _id: string
    name?: string
    phone?: string
    email?: string
    status?: string
    isActive?: boolean
  }
  createdAt?: string
  updatedAt?: string
}

export interface MerchantDetails extends MerchantRecord {
  clinics: MerchantClinicBranch[]
  stats: {
    totalClinics: number
    totalDoctors: number
    totalPatients: number
    totalStaff: number
    totalAppointments: number
    totalInvoices: number
  }
}

export interface CreateMerchantPayload {
  name: string
  phone: string
  email?: string
  password: string
  gender: "MALE" | "FEMALE" | "OTHER"
  address?: string
  note?: string
  clinicName: string
  clinicAddress: string
  licenseNumber?: string
  subdomain?: string
  domain?: string
  customDomain?: string
  numberOfBeds?: number
  servicesOffered?: string[]
  status?: "ACTIVE" | "INACTIVE" | "BANNED"
  subscriptionPackage?: string
  subscriptionStatus?: "DEMO" | "ACTIVE" | "EXPIRED" | "PENDING"
  billingCycle?: "demo" | "monthly" | "half_yearly" | "yearly" | "custom"
}

export type UpdateMerchantPayload = Partial<Omit<CreateMerchantPayload, "password">>

export interface AssignMerchantSubscriptionPayload {
  subscriptionPackage?: string | null
  subscriptionStatus: "DEMO" | "ACTIVE" | "EXPIRED" | "PENDING"
  billingCycle?: "demo" | "monthly" | "half_yearly" | "yearly" | "custom"
  subscriptionStartDate?: string
  subscriptionEndDate?: string
}

export const merchantApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getAggregatedMerchants: builder.query<MerchantRecord[], void>({
      query: () => "/merchants/aggregated/overview",
      transformResponse: (response: any) => response?.data || response || [],
      providesTags: ["Merchants"],
    }),
    getAllMerchants: builder.query<MerchantRecord[], void>({
      query: () => "/merchants",
      transformResponse: (response: any) => response?.data || response || [],
      providesTags: ["Merchants"],
    }),
    getMerchantDetails: builder.query<MerchantDetails, string>({
      query: (id) => `/merchants/${id}/details`,
      transformResponse: (response: any) => response?.data || response,
      providesTags: (_res, _err, id) => [{ type: "Merchants", id }, "Merchants"],
    }),
    resolveTenant: builder.query<any, string>({
      query: (domain) => `/merchants/resolve?domain=${encodeURIComponent(domain)}`,
      transformResponse: (response: any) => response?.data || response,
    }),
    createMerchant: builder.mutation<MerchantDetails, CreateMerchantPayload>({
      query: (body) => ({
        url: "/merchants",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Merchants", "Clinics"],
    }),
    updateMerchant: builder.mutation<
      MerchantRecord,
      { id: string; data: UpdateMerchantPayload }
    >({
      query: ({ id, data }) => ({
        url: `/merchants/${id}`,
        method: "PATCH",
        body: data,
      }),
      invalidatesTags: (_res, _err, { id }) => [
        { type: "Merchants", id },
        "Merchants",
      ],
    }),
    updateMerchantStatus: builder.mutation<
      MerchantRecord,
      { id: string; status: string }
    >({
      query: ({ id, status }) => ({
        url: `/merchants/${id}/status`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: (_res, _err, { id }) => [
        { type: "Merchants", id },
        "Merchants",
      ],
    }),
    assignMerchantSubscription: builder.mutation<
      MerchantRecord,
      { id: string; data: AssignMerchantSubscriptionPayload }
    >({
      query: ({ id, data }) => ({
        url: `/merchants/${id}/subscription`,
        method: "PATCH",
        body: data,
      }),
      invalidatesTags: (_res, _err, { id }) => [
        { type: "Merchants", id },
        "Merchants",
      ],
    }),
    resetMerchantPassword: builder.mutation<
      { message: string },
      { id: string; password: string }
    >({
      query: ({ id, password }) => ({
        url: `/merchants/${id}/reset-password`,
        method: "PATCH",
        body: { password },
      }),
    }),
    deleteMerchant: builder.mutation<void, string>({
      query: (id) => ({
        url: `/merchants/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Merchants", "Clinics"],
    }),
    getMerchantClinics: builder.query<MerchantClinicBranch[], string>({
      query: (merchantId) => `/merchants/${merchantId}/clinics`,
      transformResponse: (response: any) => response?.data || response || [],
      providesTags: ["Merchants", "Clinics"],
    }),
    createMerchantClinic: builder.mutation<
      MerchantClinicBranch,
      {
        merchantId: string
        data: {
          name: string
          address?: string
          contactNumber?: string
          isMainBranch?: boolean
          active?: boolean
        }
      }
    >({
      query: ({ merchantId, data }) => ({
        url: `/merchants/${merchantId}/clinics`,
        method: "POST",
        body: data,
      }),
      invalidatesTags: (_res, _err, { merchantId }) => [
        { type: "Merchants", id: merchantId },
        "Merchants",
        "Clinics",
      ],
    }),
    updateMerchantClinic: builder.mutation<
      MerchantClinicBranch,
      {
        merchantId: string
        clinicId: string
        data: {
          name?: string
          address?: string
          contactNumber?: string
          isMainBranch?: boolean
          active?: boolean
        }
      }
    >({
      query: ({ merchantId, clinicId, data }) => ({
        url: `/merchants/${merchantId}/clinics/${clinicId}`,
        method: "PATCH",
        body: data,
      }),
      invalidatesTags: (_res, _err, { merchantId }) => [
        { type: "Merchants", id: merchantId },
        "Merchants",
        "Clinics",
      ],
    }),
    deleteMerchantClinic: builder.mutation<
      { message: string },
      { merchantId: string; clinicId: string }
    >({
      query: ({ merchantId, clinicId }) => ({
        url: `/merchants/${merchantId}/clinics/${clinicId}`,
        method: "DELETE",
      }),
      invalidatesTags: (_res, _err, { merchantId }) => [
        { type: "Merchants", id: merchantId },
        "Merchants",
        "Clinics",
      ],
    }),
  }),
})

export const {
  useGetAggregatedMerchantsQuery,
  useGetAllMerchantsQuery,
  useGetMerchantDetailsQuery,
  useResolveTenantQuery,
  useCreateMerchantMutation,
  useUpdateMerchantMutation,
  useUpdateMerchantStatusMutation,
  useAssignMerchantSubscriptionMutation,
  useResetMerchantPasswordMutation,
  useDeleteMerchantMutation,
  useGetMerchantClinicsQuery,
  useCreateMerchantClinicMutation,
  useUpdateMerchantClinicMutation,
  useDeleteMerchantClinicMutation,
} = merchantApi
