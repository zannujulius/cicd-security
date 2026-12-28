import { createAction } from '@reduxjs/toolkit'

// Kept in its own file (no imports from api/slice) to avoid circular imports.
export const sessionExpired = createAction('auth/sessionExpired')
