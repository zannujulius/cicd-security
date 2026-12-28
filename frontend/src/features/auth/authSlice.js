import { createSlice } from '@reduxjs/toolkit'
import { authApi } from './authApi'
import { sessionExpired } from './sessionActions'

// status: 'loading' (checking session on page load) | 'authenticated' | 'anonymous'
const initialState = { user: null, status: 'loading' }

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    const signIn = (state, { payload }) => {
      state.user = payload.user
      state.status = 'authenticated'
    }
    builder
      .addCase(sessionExpired, () => ({ user: null, status: 'anonymous' }))
      .addMatcher(authApi.endpoints.getMe.matchFulfilled, signIn)
      .addMatcher(authApi.endpoints.login.matchFulfilled, signIn)
      .addMatcher(authApi.endpoints.register.matchFulfilled, signIn)
      .addMatcher(authApi.endpoints.getMe.matchRejected, () => ({ user: null, status: 'anonymous' }))
      .addMatcher(authApi.endpoints.logout.matchFulfilled, () => ({ user: null, status: 'anonymous' }))
  },
})

export const selectUser = (state) => state.auth.user
export const selectAuthStatus = (state) => state.auth.status
export default authSlice.reducer
