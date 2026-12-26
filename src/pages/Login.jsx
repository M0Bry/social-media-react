import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import AuthShell from '../components/AuthShell'
import PasswordField from '../components/PasswordField'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

// Convenience account created on the public Route Posts API for quick demos.
const DEMO = { login: 'demo.route@example.com', password: 'Route@2026' }

export default function Login() {
  const { login } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const redirectTo = location.state?.from || '/'

  const [form, setForm] = useState({ login: '', password: '' })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [busy, setBusy] = useState(false)

  const update = (key) => (value) => {
    setForm((current) => ({ ...current, [key]: value }))
    setErrors((current) => ({ ...current, [key]: '' }))
    setServerError('')
  }

  const validate = () => {
    const next = {}
    if (!form.login.trim()) next.login = 'Enter your email or username.'
    if (!form.password) next.password = 'Enter your password.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!validate()) return

    setBusy(true)
    setServerError('')
    try {
      const user = await login({ login: form.login.trim(), password: form.password })
      toast.success(`Welcome back, ${user?.name?.split(' ')[0] || 'friend'}!`)
      navigate(redirectTo, { replace: true })
    } catch (error) {
      setServerError(error.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthShell
      title="Sign in"
      subtitle="Welcome back — stay up to date with your community."
      footer={
        <>
          New to Route Posts?{' '}
          <Link to="/signup" className="font-semibold text-brand hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {serverError && (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-sm font-medium text-red-700"
          >
            {serverError}
          </div>
        )}

        <div>
          <label className="label" htmlFor="login">
            Email or username
          </label>
          <input
            id="login"
            type="text"
            autoComplete="username"
            value={form.login}
            onChange={(event) => update('login')(event.target.value)}
            placeholder="you@example.com"
            className={`field ${errors.login ? 'border-red-400' : ''}`}
            aria-invalid={Boolean(errors.login)}
          />
          {errors.login && <p className="err mt-1">{errors.login}</p>}
        </div>

        <PasswordField
          id="password"
          label="Password"
          value={form.password}
          onChange={update('password')}
          error={errors.password}
          autoComplete="current-password"
        />

        <button type="submit" className="btn-primary w-full" disabled={busy}>
          {busy ? 'Signing in…' : 'Sign in'}
        </button>

        <button
          type="button"
          onClick={() => {
            setForm({ login: DEMO.login, password: DEMO.password })
            setErrors({})
            setServerError('')
          }}
          className="w-full text-center text-xs font-semibold text-muted transition hover:text-brand"
        >
          Just exploring? Use the demo account
        </button>
      </form>
    </AuthShell>
  )
}
