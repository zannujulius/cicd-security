import { api } from '../../app/api'

export const checkoutApi = api.injectEndpoints({
  endpoints: (build) => ({
    checkout: build.mutation({
      query: () => ({ url: '/checkout', method: 'POST' }),
      transformResponse: (res) => res.order,
      invalidatesTags: ['Cart', 'Order'], // the cart is emptied server-side
    }),
    getOrders: build.query({
      query: () => '/checkout/orders',
      transformResponse: (res) => res.orders,
      providesTags: ['Order'],
    }),
    getOrder: build.query({
      query: (id) => `/checkout/orders/${id}`,
      transformResponse: (res) => res.order,
      providesTags: ['Order'],
    }),
  }),
})

export const { useCheckoutMutation, useGetOrdersQuery, useGetOrderQuery } = checkoutApi
