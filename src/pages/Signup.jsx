import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthShell from '../components/AuthShell'
import PasswordField from '../components/PasswordField'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { passwordError } from '../utils/format'

const emptyForm = {
  name: '',
  username: '',
  email: '',
  password: '',
  rePassword: '',
  dateOfBirth: '',
  gender: '',
}

export default function Signup() {
  const { signup } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()

  const [form, setForm] = useState(emptyForm)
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

    if (form.name.trim().length < 2) next.name = 'Name must be at least 2 characters.'
    if (form.username.trim() && form.username.trim().length < 3)
      next.username = 'Username must be at least 3 characters.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim()))
      next.email = 'Enter a valid email address.'

    const passError = passwordError(form.password)
    if (passError) next.password = passError
    if (form.password !== form.rePassword) next.rePassword = 'Passwords do not match.'

    if (!form.dateOfBirth) {
      next.dateOfBirth = 'Date of birth is required.'
    } else {
      const birth = new Date(form.dateOfBirth)
      if (birth > new Date()) next.dateOfBirth = 'Date of birth cannot be in the future.'
    }

    if (!form.gender) next.gender = 'Please select your gender.'

    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!validate()) return

    const payload = {
      name: form.name.trim(),
      email: form.email.trim().toLowerCase(),
      password: form.password,
      rePassword: form.rePassword,
      dateOfBirth: form.dateOfBirth,
      gender: form.gender,
    }
    if (form.username.trim()) payload.username = form.username.trim()

    setBusy(true)
    setServerError('')
    try {
      const user = await signup(payload)
      toast.success(`Account created — welcome, ${user?.name?.split(' ')[0] || 'friend'}!`)
      navigate('/', { replace: true })
    } catch (error) {
      setServerError(error.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthShell
      title="Create your account"
      subtitle="It takes less than a minute — then you can start posting."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-brand hover:underline">
            Sign in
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

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="name">
              Full name
            </label>
            <input
              id="name"
              value={form.name}
              onChange={(event) => update('name')(event.target.value)}
              placeholder="Omar Hassan"
              className={`field ${errors.name ? 'border-red-400' : ''}`}
              autoComplete="name"
            />
            {errors.name && <p className="err mt-1">{errors.name}</p>}
          </div>

          <div>
            <label className="label" htmlFor="username">
              Username <span className="font-normal text-muted">(optional)</span>
            </label>
            <input
              id="username"
              value={form.username}
              onChange={(event) => update('username')(event.target.value)}
              placeholder="omarhassan"
              className={`field ${errors.username ? 'border-red-400' : ''}`}
              autoComplete="username"
            />
            {errors.username && <p className="err mt-1">{errors.username}</p>}
          </div>
        </div>

        <div>
          <label className="label" htmlFor="email">
            Email
          </label>
          <input
            id="email"
            type="email"
            value={form.email}
            onChange={(event) => update('email')(event.target.value)}
            placeholder="you@example.com"
            className={`field ${errors.email ? 'border-red-400' : ''}`}
            autoComplete="email"
          />
          {errors.email && <p className="err mt-1">{errors.email}</p>}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <PasswordField
            id="password"
            label="Password"
            value={form.password}
            onChange={update('password')}
            error={errors.password}
            autoComplete="new-password"
          />
          <PasswordField
            id="rePassword"
            label="Confirm password"
            value={form.rePassword}
            onChange={update('rePassword')}
            error={errors.rePassword}
            autoComplete="new-password"
          />
        </div>
        <p className="-mt-2 hint">
          Minimum 8 characters with an uppercase letter, a lowercase letter, a number and a symbol
          (#?!@$%^&amp;*-).
        </p>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="dateOfBirth">
              Date of birth
            </label>
            <input
              id="dateOfBirth"
              type="date"
              value={form.dateOfBirth}
              max={new Date().toISOString().slice(0, 10)}
              onChange={(event) => update('dateOfBirth')(event.target.value)}
              className={`field ${errors.dateOfBirth ? 'border-red-400' : ''}`}
            />
            {errors.dateOfBirth && <p className="err mt-1">{errors.dateOfBirth}</p>}
          </div>

          <div>
            <label className="label" htmlFor="gender">
              Gender
            </label>
            <select
              id="gender"
              value={form.gender}
              onChange={(event) => update('gender')(event.target.value)}
              className={`field ${errors.gender ? 'border-red-400' : ''}`}
            >
              <option value="">Select…</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
            </select>
            {errors.gender && <p className="err mt-1">{errors.gender}</p>}
          </div>
        </div>

        <button type="submit" className="btn-primary w-full" disabled={busy}>
          {busy ? 'Creating account…' : 'Create account'}
        </button>
      </form>
    </AuthShell>
  )
}
