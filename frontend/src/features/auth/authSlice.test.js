import { describe, expect, it } from 'vitest'
import reducer from './authSlice'
import { authApi } from './authApi'
import { sessionExpired } from './sessionActions'

const user = { id: 1, email: 'a@b.co', name: 'A' }
const authed = { user, status: 'authenticated' }

describe('authSlice', () => {
  it('starts in loading state', () => {
    expect(reducer(undefined, { type: 'init' })).toEqual({ user: null, status: 'loading' })
  })

  it('stores the user after login', () => {
    const action = { type: 'api/executeMutation/fulfilled', payload: { user }, meta: { arg: { endpointName: 'login', type: 'mutation' } } }
    expect(authApi.endpoints.login.matchFulfilled(action)).toBe(true)
    expect(reducer(undefined, action)).toEqual(authed)
  })

  it('clears the user when the session expires', () => {
    expect(reducer(authed, sessionExpired())).toEqual({ user: null, status: 'anonymous' })
  })

  it('clears the user after logout', () => {
    const action = { type: 'api/executeMutation/fulfilled', payload: undefined, meta: { arg: { endpointName: 'logout', type: 'mutation' } } }
    expect(reducer(authed, action)).toEqual({ user: null, status: 'anonymous' })
  })
})
