import { useState } from 'react'
import { Link } from 'react-router-dom'
import Alert from '../../../components/Alert'
import Button from '../../../components/Button'
import FormField from '../../../components/FormField'

// Shared by the login and register pages
export default function AuthForm({ mode, onSubmit, isLoading, error }) {
  const isRegister = mode === 'register'
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value })

  const submit = (e) => {
    e.preventDefault()
    onSubmit(isRegister ? form : { email: form.email, password: form.password })
  }

  return (
    <form onSubmit={submit} className="mx-auto mt-10 max-w-sm space-y-4 rounded-xl bg-white p-6 shadow">
      <h1 className="text-xl font-semibold">{isRegister ? 'Create account' : 'Log in'}</h1>
      <Alert message={error} />
      {isRegister && <FormField label="Name" value={form.name} onChange={set('name')} required />}
      <FormField label="Email" type="email" value={form.email} onChange={set('email')} required />
      <FormField
        label="Password"
        type="password"
        value={form.password}
        onChange={set('password')}
        minLength={isRegister ? 8 : undefined}
        required
      />
      <Button type="submit" disabled={isLoading} className="w-full">
        {isLoading ? 'Please wait…' : isRegister ? 'Register' : 'Log in'}
      </Button>
      <p className="text-center text-sm text-slate-500">
        {isRegister ? (
          <>Already have an account? <Link className="text-indigo-600" to="/login">Log in</Link></>
        ) : (
          <>No account? <Link className="text-indigo-600" to="/register">Register</Link></>
        )}
      </p>
    </form>
  )
}
