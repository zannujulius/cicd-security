import { useNavigate } from 'react-router-dom'
import { errorMessage } from '../../../app/api'
import { useRegisterMutation } from '../authApi'
import AuthForm from '../components/AuthForm'

export default function RegisterPage() {
  const navigate = useNavigate()
  const [register, { isLoading, error }] = useRegisterMutation()

  const onSubmit = async (details) => {
    const result = await register(details)
    if (!result.error) navigate('/')
  }

  return <AuthForm mode="register" onSubmit={onSubmit} isLoading={isLoading} error={error && errorMessage(error)} />
}
