import { useSelector } from 'react-redux'
import { Navigate, Outlet } from 'react-router-dom'
import { selectAuthStatus } from '../features/auth/authSlice'
import Spinner from './Spinner'

export default function ProtectedRoute() {
  const status = useSelector(selectAuthStatus)
  if (status === 'loading') return <Spinner />
  if (status === 'anonymous') return <Navigate to="/login" replace />
  return <Outlet />
}
