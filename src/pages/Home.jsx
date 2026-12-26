import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { postsApi } from '../api'
import Avatar from '../components/Avatar'
import PostCard from '../components/PostCard'
import PostForm from '../components/PostForm'
import Spinner from '../components/Spinner'
import SuggestionsCard from '../components/SuggestionsCard'
import { BellIcon, BookmarkIcon, LockIcon, UserIcon } from '../components/Icons'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { formatDate } from '../utils/format'

const PAGE_SIZE = 10

export default function Home() {
  const { user } = useAuth()
  const toast = useToast()

  const [posts, setPosts] = useState([])
  const [pagination, setPagination] = useState({ currentPage: 1, numberOfPages: 1, total: 0 })
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState('')

  const fetchPosts = useCallback(async (page = 1, { append = false } = {}) => {
    if (append) setLoadingMore(true)
    else setLoading(true)
    setError('')
    try {
      const res = await postsApi.list({ page, limit: PAGE_SIZE })
      const list = res?.data?.posts || []
      setPosts((current) => (append ? [...current, ...list] : list))
      setPagination(res?.meta?.pagination || { currentPage: page, numberOfPages: 1, total: list.length })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
      setLoadingMore(false)
    }
  }, [])

  useEffect(() => {
    fetchPosts(1)
  }, [fetchPosts])

  const handleCreate = async (formData) => {
    await postsApi.create(formData)
    toast.success('Your post is live!')
    await fetchPosts(1)
  }

  const handleUpdated = (updatedPost) => {
    setPosts((current) => current.map((post) => (post._id === updatedPost._id ? { ...post, ...updatedPost } : post)))
  }

  const handleDeleted = (postId) => {
    setPosts((current) => current.filter((post) => post._id !== postId))
    setPagination((current) => ({ ...current, total: Math.max(0, (current.total || 1) - 1) }))
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[240px_minmax(0,1fr)] xl:grid-cols-[240px_minmax(0,1fr)_280px]">
      {/* Left rail */}
      <aside className="hidden lg:block">
        <div className="card sticky top-[5.25rem] overflow-hidden">
          <div className="h-14 bg-gradient-to-r from-brand to-brand-dark" />
          <div className="-mt-7 px-4 pb-4 text-center">
            <Link to="/profile" className="inline-block">
              <Avatar user={user} size="lg" ring />
            </Link>
            <Link
              to="/profile"
              className="mt-2 block truncate text-sm font-semibold text-ink hover:text-brand hover:underline"
            >
              {user?.name}
            </Link>
            <p className="truncate text-xs text-muted">@{user?.username}</p>
            {user?.createdAt && (
              <p className="mt-2 text-[11px] text-muted">Joined {formatDate(user.createdAt)}</p>
            )}
          </div>

          <div className="border-t border-line px-4 py-3 text-xs">
            <div className="flex items-center justify-between py-1 text-muted">
              <span>Community posts</span>
              <span className="font-semibold text-brand">{pagination.total ?? 0}</span>
            </div>
            <div className="flex items-center justify-between py-1 text-muted">
              <span>Followers</span>
              <span className="font-semibold text-brand">{user?.followersCount ?? 0}</span>
            </div>
            <div className="flex items-center justify-between py-1 text-muted">
              <span>Following</span>
              <span className="font-semibold text-brand">{user?.followingCount ?? 0}</span>
            </div>
          </div>

          <div className="border-t border-line p-2">
            <Link
              to="/profile"
              className="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-ink transition hover:bg-canvas"
            >
              <UserIcon className="h-4 w-4 text-muted" /> My profile
            </Link>
            <Link
              to="/change-password"
              className="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-ink transition hover:bg-canvas"
            >
              <LockIcon className="h-4 w-4 text-muted" /> Change password
            </Link>
          </div>
        </div>
      </aside>

      {/* Feed */}
      <div className="min-w-0">
        <div className="mb-4 flex items-end justify-between gap-3">
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-ink">Home</h1>
            <p className="text-sm text-muted">The latest posts from the Route community.</p>
          </div>
          <button
            type="button"
            onClick={() => fetchPosts(1)}
            className="btn-ghost hidden text-brand hover:bg-brand-light sm:inline-flex"
            disabled={loading}
          >
            Refresh
          </button>
        </div>

        <PostForm onSubmit={handleCreate} />

        <div className="mt-4 space-y-4">
          {loading ? (
            <div className="card">
              <Spinner label="Loading posts…" />
            </div>
          ) : error ? (
            <div className="card p-6 text-center">
              <p className="text-sm font-medium text-red-600">{error}</p>
              <button type="button" className="btn-outline mt-3" onClick={() => fetchPosts(1)}>
                Try again
              </button>
            </div>
          ) : posts.length === 0 ? (
            <div className="card p-10 text-center">
              <p className="text-sm font-medium text-ink">No posts yet.</p>
              <p className="mt-1 text-sm text-muted">Be the first one to share something.</p>
            </div>
          ) : (
            posts.map((post) => (
              <PostCard
                key={post._id}
                post={post}
                onUpdated={handleUpdated}
                onDeleted={handleDeleted}
                onReposted={() => fetchPosts(1)}
              />
            ))
          )}
        </div>

        {!loading && !error && pagination.currentPage < pagination.numberOfPages && (
          <div className="mt-5 text-center">
            <button
              type="button"
              className="btn-outline"
              onClick={() => fetchPosts((pagination.currentPage || 1) + 1, { append: true })}
              disabled={loadingMore}
            >
              {loadingMore ? 'Loading…' : 'Load more posts'}
            </button>
          </div>
        )}
      </div>

      {/* Right rail */}
      <aside className="hidden xl:block">
        <div className="sticky top-[5.25rem] space-y-4">
          <SuggestionsCard />

          <div className="card px-4 py-3">
            <h2 className="text-sm font-semibold text-ink">Quick links</h2>
            <div className="mt-2 space-y-1 text-xs">
              <Link
                to="/notifications"
                className="flex items-center gap-2 rounded px-1 py-1.5 text-muted transition hover:bg-canvas hover:text-brand"
              >
                <BellIcon className="h-4 w-4" /> Notifications
              </Link>
              <Link
                to="/profile"
                className="flex items-center gap-2 rounded px-1 py-1.5 text-muted transition hover:bg-canvas hover:text-brand"
              >
                <BookmarkIcon className="h-4 w-4" /> Saved posts
              </Link>
              <Link
                to="/change-password"
                className="flex items-center gap-2 rounded px-1 py-1.5 text-muted transition hover:bg-canvas hover:text-brand"
              >
                <LockIcon className="h-4 w-4" /> Change password
              </Link>
            </div>
          </div>
        </div>
      </aside>
    </div>
  )
}
