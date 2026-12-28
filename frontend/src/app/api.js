import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { sessionExpired } from '../features/auth/sessionActions'

const rawBaseQuery = fetchBaseQuery({ baseUrl: '/api', credentials: 'include' })

// If any request other than the auth checks comes back 401, the session is gone.
const baseQuery = async (args, api, extra) => {
  const result = await rawBaseQuery(args, api, extra)
  if (result.error?.status === 401 && !['getMe', 'login', 'register'].includes(api.endpoint)) {
    api.dispatch(sessionExpired())
  }
  return result
}

// Feature folders add their endpoints with api.injectEndpoints(...)
export const api = createApi({
  reducerPath: 'api',
  baseQuery,
  tagTypes: ['Product', 'Cart', 'Order'],
  endpoints: () => ({}),
})

export const errorMessage = (error) =>
  error?.data?.details?.map((d) => `${d.field}: ${d.message}`).join(', ') ||
  error?.data?.error ||
  'Something went wrong'
