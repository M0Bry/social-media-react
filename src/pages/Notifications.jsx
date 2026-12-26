import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { notificationsApi } from '../api'
import Avatar from '../components/Avatar'
import Spinner from '../components/Spinner'
import { BellIcon, CheckIcon } from '../components/Icons'
import { useToast } from '../context/ToastContext'
import { timeAgo } from '../utils/format'

const PAGE_SIZE = 15

const TYPE_TEXT = {
  like_post: 'liked your post',
  comment_post: 'commented on your post',
  reply_comment: 'replied to your comment',
  like_comment: 'liked your comment',
  share_post: 'reposted your post',
  follow: 'started following you',
}

const TYPE_ICON = {
  like_post: '❤️',
  comment_post: '💬',
  reply_comment: '↩️',
  like_comment: '❤️',
  share_post: '🔁',
  follow: '👤',
}

const targetFor = (notification) => {
  if (notification.entityType === 'post' && notification.entityId)
    return `/posts/${notification.entityId}`
  if (notification.entityType === 'user' && notification.entityId)
    return `/user/${notification.entityId}`
  if (notification.actor?._id) return `/user/${notification.actor._id}`
  return '/'
}

export default function Notifications() {
  const toast = useToast()

  const [items, setItems] = useState([])
  const [page, setPage] = useState(1)
  const [numberOfPages, setNumberOfPages] = useState(1)
  const [unread, setUnread] = useState(0)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState('')
  const [busyAll, setBusyAll] = useState(false)

  const fetchPage = useCallback(async (nextPage, { append = false } = {}) => {
    if (append) setLoadingMore(true)
    else setLoading(true)
    setError('')
    try {
      const res = await notificationsApi.list({ page: nextPage, limit: PAGE_SIZE })
      const list = res?.data?.notifications || []
      setItems((current) => (append ? [...current, ...list] : list))
      const pagination = res?.meta?.pagination || {}
      setPage(pagination.currentPage || nextPage)
      setNumberOfPages(pagination.numberOfPages || 1)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
      setLoadingMore(false)
    }
  }, [])

  const fetchUnread = useCallback(async () => {
    try {
      const res = await notificationsApi.unreadCount()
      setUnread(res?.data?.unreadCount ?? 0)
    } catch {
      /* silent — the badge is not critical */
    }
  }, [])

  useEffect(() => {
    fetchPage(1)
    fetchUnread()
  }, [fetchPage, fetchUnread])

  const markRead = async (notification) => {
    if (notification.isRead) return
    setItems((current) =>
      current.map((item) => (item._id === notification._id ? { ...item, isRead: true } : item)),
    )
    setUnread((current) => Math.max(0, current - 1))
    try {
      await notificationsApi.markRead(notification._id)
      window.dispatchEvent(new Event('notifications:changed'))
    } catch {
      setItems((current) =>
        current.map((item) => (item._id === notification._id ? { ...item, isRead: false } : item)),
      )
      setUnread((current) => current + 1)
    }
  }

  const markAll = async () => {
    setBusyAll(true)
    try {
      await notificationsApi.markAllRead()
      setItems((current) => current.map((item) => ({ ...item, isRead: true })))
      setUnread(0)
      window.dispatchEvent(new Event('notifications:changed'))
      toast.success('All notifications marked as read.')
    } catch (err) {
      toast.error(err.message)
    } finally {
      setBusyAll(false)
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-ink">Notifications</h1>
          <p className="text-sm text-muted">
            {unread > 0 ? `${unread} unread` : 'You are all caught up.'}
          </p>
        </div>
        <button
          type="button"
          className="btn-outline gap-2 py-2 text-xs"
          onClick={markAll}
          disabled={busyAll || unread === 0}
        >
          <CheckIcon className="h-4 w-4" />
          {busyAll ? 'Marking…' : 'Mark all as read'}
        </button>
      </div>

      {loading ? (
        <div className="card">
          <Spinner label="Loading notifications…" />
        </div>
      ) : error ? (
        <div className="card p-6 text-center">
          <p className="text-sm font-medium text-red-600">{error}</p>
          <button type="button" className="btn-outline mt-3" onClick={() => fetchPage(1)}>
            Try again
          </button>
        </div>
      ) : items.length === 0 ? (
        <div className="card p-10 text-center">
          <BellIcon className="mx-auto h-10 w-10 text-line" />
          <p className="mt-3 text-sm font-medium text-ink">No notifications yet</p>
          <p className="mt-1 text-sm text-muted">
            When someone likes or comments on your posts, you&apos;ll see it here.
          </p>
        </div>
      ) : (
        <ul className="card divide-y divide-line overflow-hidden">
          {items.map((notification) => {
            const actor = notification.actor || {}
            const isUnread = !notification.isRead
            return (
              <li key={notification._id}>
                <Link
                  to={targetFor(notification)}
                  onClick={() => markRead(notification)}
                  className={`flex items-start gap-3 px-4 py-3.5 transition hover:bg-canvas ${
                    isUnread ? 'bg-brand-light/40' : 'bg-white'
                  }`}
                >
                  <div className="relative">
                    <Avatar user={actor} size="sm" />
                    <span className="absolute -bottom-1 -right-1 grid h-5 w-5 place-items-center rounded-full bg-white text-[10px] shadow ring-1 ring-line">
                      {TYPE_ICON[notification.type] || '🔔'}
                    </span>
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-sm leading-snug text-ink">
                      <span className="font-semibold">{actor.name || 'Someone'}</span>{' '}
                      {TYPE_TEXT[notification.type] || notification.type?.replace(/_/g, ' ')}
                      <span className="ml-1 text-xs text-muted">· {timeAgo(notification.createdAt)}</span>
                    </p>
                    {notification.entity?.body && (
                      <p className="mt-1 line-clamp-2 text-xs text-muted">{notification.entity.body}</p>
                    )}
                  </div>

                  {isUnread && <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-brand" />}
                </Link>
              </li>
            )
          })}
        </ul>
      )}

      {!loading && !error && page < numberOfPages && (
        <div className="mt-5 text-center">
          <button
            type="button"
            className="btn-outline"
            onClick={() => fetchPage(page + 1, { append: true })}
            disabled={loadingMore}
          >
            {loadingMore ? 'Loading…' : 'Load more'}
          </button>
        </div>
      )}
    </div>
  )
}
