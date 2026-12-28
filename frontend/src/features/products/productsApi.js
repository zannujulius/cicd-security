import { api } from '../../app/api'

export const productsApi = api.injectEndpoints({
  endpoints: (build) => ({
    getProducts: build.query({
      query: () => '/products',
      transformResponse: (res) => res.products,
      providesTags: ['Product'],
    }),
    addProduct: build.mutation({
      query: (body) => ({ url: '/products', method: 'POST', body }),
      invalidatesTags: ['Product'],
    }),
  }),
})

export const { useGetProductsQuery, useAddProductMutation } = productsApi
