import { api } from '../../app/api'

export const paymentsApi = api.injectEndpoints({
  endpoints: (build) => ({
    pay: build.mutation({
      query: (orderId) => ({ url: '/payments', method: 'POST', body: { orderId } }),
      invalidatesTags: ['Order'],
    }),
  }),
})

export const { usePayMutation } = paymentsApi
