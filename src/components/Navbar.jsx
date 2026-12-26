import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { notificationsApi } from '../api'
import { useAuth } from '../context/AuthContext'
import Avatar from './Avatar'
import { BellIcon, ChevronDownIcon, HomeIcon, LockIcon, LogoutIcon, UserIcon } from './Icons'

const navLinkClass = ({ isActive }) =>
  `flex flex-col items-center gap-0.5 rounded-md px-3 py-1.5 text-[11px] font-medium transition sm:flex-row sm:gap-2 sm:text-sm ${
    isActive ? 'text-brand' : 'text-muted hover:text-ink'
  }`

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const [unread, setUnread] = useState(0)
  const menuRef = useRef(null)

  const loadUnread = useCallback(async () => {
    try {
      const res = await notificationsApi.unreadCount()
      setUnread(res?.data?.unreadCount ?? 0)
    } catch {
      /* non-critical */
    }
  }, [])

  // Refresh the badge on navigation, on focus and every minute.
  useEffect(() => {
    loadUnread()
    const interval = setInterval(loadUnread, 60000)
    window.addEventListener('focus', loadUnread)
    window.addEventListener('notifications:changed', loadUnread)
    return () => {
      clearInterval(interval)
      window.removeEventListener('focus', loadUnread)
      window.removeEventListener('notifications:changed', loadUnread)
    }
  }, [loadUnread, location.pathname])

  useEffect(() => {
    if (!menuOpen) return undefined
    const onClick = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) setMenuOpen(false)
    }
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onClick)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [menuOpen])

  const handleLogout = () => {
    setMenuOpen(false)
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-2 px-4 sm:gap-4">
        <Link to="/" className="flex items-center gap-2 transition hover:opacity-90">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-brand text-base font-bold text-white">
            R
          </span>
          <span className="hidden text-lg font-semibold tracking-tight text-ink sm:block">
            Route Posts
          </span>
        </Link>

        <nav className="ml-auto flex items-center gap-1">
          <NavLink to="/" end className={navLinkClass}>
            <HomeIcon className="h-5 w-5" />
            <span>Home</span>
          </NavLink>
          <NavLink to="/profile" className={navLinkClass}>
            <UserIcon className="h-5 w-5" />
            <span>Profile</span>
          </NavLink>
          <NavLink to="/notifications" className={navLinkClass}>
            <span className="relative">
              <BellIcon className="h-5 w-5" />
              {unread > 0 && (
                <span className="absolute -right-2 -top-1.5 grid min-w-[1.1rem] place-items-center rounded-full bg-red-600 px-1 text-[10px] font-bold leading-4 text-white">
                  {unread > 99 ? '99+' : unread}
                </span>
              )}
            </span>
            <span>Alerts</span>
          </NavLink>
        </nav>

        <div className="relative ml-1 border-l border-line pl-2" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            className="flex items-center gap-1 rounded-full p-1 transition hover:bg-black/5"
          >
            <Avatar user={user} size="xs" />
            <ChevronDownIcon className="hidden h-4 w-4 text-muted sm:block" />
          </button>

          {menuOpen && (
            <div
              role="menu"
              className="absolute right-0 top-full mt-2 w-60 overflow-hidden rounded-xl border border-line bg-white shadow-xl"
            >
              <div className="flex items-center gap-3 border-b border-line px-4 py-3">
                <Avatar user={user} size="sm" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-ink">{user?.name}</p>
                  <p className="truncate text-xs text-muted">@{user?.username}</p>
                </div>
              </div>
              <Link
                to="/profile"
                role="menuitem"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-3 px-4 py-2.5 text-sm text-ink transition hover:bg-canvas"
              >
                <UserIcon className="h-4 w-4 text-muted" /> My profile
              </Link>
              <Link
                to="/change-password"
                role="menuitem"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-3 px-4 py-2.5 text-sm text-ink transition hover:bg-canvas"
              >
                <LockIcon className="h-4 w-4 text-muted" /> Change password
              </Link>
              <button
                type="button"
                role="menuitem"
                onClick={handleLogout}
                className="flex w-full items-center gap-3 border-t border-line px-4 py-2.5 text-left text-sm text-red-600 transition hover:bg-red-50"
              >
                <LogoutIcon className="h-4 w-4" /> Log out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
