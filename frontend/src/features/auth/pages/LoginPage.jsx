import { useNavigate } from 'react-router-dom'
import { errorMessage } from '../../../app/api'
import { useLoginMutation } from '../authApi'
import AuthForm from '../components/AuthForm'

export default function LoginPage() {
  const navigate = useNavigate()
  const [login, { isLoading, error }] = useLoginMutation()

  const onSubmit = async (credentials) => {
    const result = await login(credentials)
    if (!result.error) navigate('/')
  }

  return (
    <>
      <AuthForm mode="login" onSubmit={onSubmit} isLoading={isLoading} error={error && errorMessage(error)} />
      <p className="mt-4 text-center text-xs text-slate-400">Demo: demo@example.com / password123</p>
    </>
  )
}
