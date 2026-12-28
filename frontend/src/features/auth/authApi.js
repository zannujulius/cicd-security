import { api } from '../../app/api'

export const authApi = api.injectEndpoints({
  endpoints: (build) => ({
    getMe: build.query({ query: () => '/auth/me' }),
    login: build.mutation({
      query: (body) => ({ url: '/auth/login', method: 'POST', body }),
    }),
    register: build.mutation({
      query: (body) => ({ url: '/auth/register', method: 'POST', body }),
    }),
    logout: build.mutation({
      query: () => ({ url: '/auth/logout', method: 'POST' }),
      // wipe cached cart/orders so the next user doesn't see them
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        await queryFulfilled
        dispatch(api.util.resetApiState())
      },
    }),
  }),
})

export const { useGetMeQuery, useLoginMutation, useRegisterMutation, useLogoutMutation } = authApi
