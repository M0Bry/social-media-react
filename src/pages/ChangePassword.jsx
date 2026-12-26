import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { usersApi } from '../api'
import PasswordField from '../components/PasswordField'
import { LockIcon } from '../components/Icons'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { passwordError } from '../utils/format'

export default function ChangePassword() {
  const { applyNewToken } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()

  const [form, setForm] = useState({ password: '', newPassword: '', confirmPassword: '' })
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
    if (!form.password) next.password = 'Enter your current password.'

    const newError = passwordError(form.newPassword)
    if (newError) next.newPassword = newError
    if (form.newPassword && form.newPassword === form.password)
      next.newPassword = 'The new password must be different from the current one.'
    if (form.confirmPassword !== form.newPassword)
      next.confirmPassword = 'Passwords do not match.'

    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!validate()) return

    setBusy(true)
    setServerError('')
    try {
      const res = await usersApi.changePassword({
        password: form.password,
        newPassword: form.newPassword,
      })
      // The API rotates the token after a password change.
      if (res?.data?.token) applyNewToken(res.data.token)
      setForm({ password: '', newPassword: '', confirmPassword: '' })
      toast.success('Password changed successfully.')
      navigate('/profile')
    } catch (error) {
      setServerError(error.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto max-w-xl">
      <div className="mb-4">
        <h1 className="text-xl font-semibold tracking-tight text-ink">Change password</h1>
        <p className="text-sm text-muted">Keep your account safe with a strong, unique password.</p>
      </div>

      <section className="card p-5 sm:p-6">
        <div className="mb-5 flex items-start gap-3 rounded-lg bg-brand-light/70 p-3.5">
          <LockIcon className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
          <p className="text-xs leading-relaxed text-brand-dark">
            After changing your password, the API issues a new token — you stay signed in on this
            device automatically.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {serverError && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-sm font-medium text-red-700"
            >
              {serverError}
            </div>
          )}

          <PasswordField
            id="currentPassword"
            label="Current password"
            value={form.password}
            onChange={update('password')}
            error={errors.password}
            autoComplete="current-password"
          />

          <PasswordField
            id="newPassword"
            label="New password"
            value={form.newPassword}
            onChange={update('newPassword')}
            error={errors.newPassword}
            autoComplete="new-password"
          />

          <PasswordField
            id="confirmPassword"
            label="Confirm new password"
            value={form.confirmPassword}
            onChange={update('confirmPassword')}
            error={errors.confirmPassword}
            autoComplete="new-password"
          />

          <p className="hint">
            Minimum 8 characters with an uppercase letter, a lowercase letter, a number and a symbol
            (#?!@$%^&amp;*-).
          </p>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button type="submit" className="btn-primary" disabled={busy}>
              {busy ? 'Updating…' : 'Update password'}
            </button>
            <Link to="/profile" className="btn-ghost">
              Cancel
            </Link>
          </div>
        </form>
      </section>
    </div>
  )
}
