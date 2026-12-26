import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Spinner from './Spinner'

/** Blocks private pages when there is no valid session. */
export default function ProtectedRoute() {
  const { isAuthenticated, booting } = useAuth()
  const location = useLocation()

  if (booting) {
    return (
      <div className="mx-auto max-w-md px-4 py-20">
        <Spinner label="Checking your session…" />
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  return <Outlet />
}

/** Keeps logged-in users away from the auth pages. */
export function PublicOnlyRoute() {
  const { isAuthenticated, booting } = useAuth()

  if (booting) {
    return (
      <div className="mx-auto max-w-md px-4 py-20">
        <Spinner label="Checking your session…" />
      </div>
    )
  }

  return isAuthenticated ? <Navigate to="/" replace /> : <Outlet />
}
