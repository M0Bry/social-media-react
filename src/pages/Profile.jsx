import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { postsApi, usersApi } from '../api'
import Avatar from '../components/Avatar'
import PostCard from '../components/PostCard'
import Spinner from '../components/Spinner'
import { CameraIcon, LockIcon, PlusIcon, SpinnerIcon } from '../components/Icons'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { formatDate } from '../utils/format'

const PAGE_SIZE = 10

/**
 * Handles both:
 *  - /profile        -> my profile (GET /users/profile-data, /posts/feed?only=me, PUT /users/upload-photo, saved posts)
 *  - /user/:userId   -> another member's posts (GET /posts?user=:userId)
 */
export default function Profile() {
  const { userId } = useParams()
  const { user: me, refreshUser } = useAuth()
  const toast = useToast()

  const isOwnProfile = !userId || userId === me?._id
  const targetId = isOwnProfile ? me?._id : userId

  const [profile, setProfile] = useState(isOwnProfile ? me : null)
  const [tab, setTab] = useState('posts')

  const [posts, setPosts] = useState([])
  const [pagination, setPagination] = useState({ currentPage: 1, numberOfPages: 1, total: 0 })
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState('')

  const [saved, setSaved] = useState([])
  const [savedLoading, setSavedLoading] = useState(false)
  const [savedError, setSavedError] = useState('')

  const [uploading, setUploading] = useState(false)
  const photoRef = useRef(null)

  const fetchPosts = useCallback(
    async (page = 1, { append = false } = {}) => {
      if (!targetId) return
      if (append) setLoadingMore(true)
      else setLoading(true)
      setError('')

      try {
        const res = isOwnProfile
          ? await postsApi.feed({ only: 'me', page, limit: PAGE_SIZE })
          : await postsApi.list({ user: targetId, page, limit: PAGE_SIZE })

        const list = res?.data?.posts || []
        setPosts((current) => (append ? [...current, ...list] : list))
        setPagination(res?.meta?.pagination || { currentPage: page, numberOfPages: 1, total: list.length })

        if (!isOwnProfile && list[0]?.user?._id === targetId) setProfile(list[0].user)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
        setLoadingMore(false)
      }
    },
    [isOwnProfile, targetId],
  )

  // Fresh profile data for the signed-in user.
  useEffect(() => {
    if (!isOwnProfile) return
    let active = true
    usersApi
      .profile()
      .then((res) => {
        if (active && res?.data?.user) setProfile(res.data.user)
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [isOwnProfile, refreshUser])

  useEffect(() => {
    setPosts([])
    setPagination({ currentPage: 1, numberOfPages: 1, total: 0 })
    fetchPosts(1)
  }, [fetchPosts])

  const shown = useMemo(() => (isOwnProfile ? profile || me : profile), [isOwnProfile, profile, me])
  const displayName = shown?.name || 'Member'
  const bookmarks = shown?.bookmarks || []

  // Saved posts = the bookmark ids on the profile, hydrated one by one.
  const loadSaved = useCallback(async () => {
    if (!isOwnProfile) return
    const ids = (profile || me)?.bookmarks || []
    setSavedLoading(true)
    setSavedError('')
    try {
      const results = await Promise.all(
        ids.slice(0, 20).map((id) => postsApi.byId(id).catch(() => null)),
      )
      setSaved(results.map((res) => res?.data?.post).filter(Boolean))
    } catch (err) {
      setSavedError(err.message)
    } finally {
      setSavedLoading(false)
    }
  }, [isOwnProfile, me, profile])

  useEffect(() => {
    if (tab !== 'saved') return
    loadSaved()
  }, [tab, loadSaved])

  const handleUploadPhoto = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      toast.error('Please choose an image file.')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be smaller than 5 MB.')
      return
    }

    const formData = new FormData()
    formData.append('photo', file)

    setUploading(true)
    try {
      const res = await usersApi.uploadPhoto(formData)
      await refreshUser?.()
      const nextPhoto = res?.data?.photo
      if (nextPhoto) setProfile((current) => ({ ...(current || {}), photo: nextPhoto }))
      toast.success('Profile photo updated.')
    } catch (err) {
      toast.error(err.message)
    } finally {
      setUploading(false)
      if (photoRef.current) photoRef.current.value = ''
    }
  }

  const handleUpdated = (updatedPost) => {
    setPosts((current) => current.map((post) => (post._id === updatedPost._id ? { ...post, ...updatedPost } : post)))
    setSaved((current) =>
      current
        .map((post) => (post._id === updatedPost._id ? { ...post, ...updatedPost } : post))
        .filter((post) => post.bookmarked !== false),
    )
  }

  const handleDeleted = (postId) => {
    setPosts((current) => current.filter((post) => post._id !== postId))
    setSaved((current) => current.filter((post) => post._id !== postId))
    setPagination((current) => ({ ...current, total: Math.max(0, (current.total || 1) - 1) }))
  }

  return (
    <div className="mx-auto max-w-3xl">
      {/* Profile header */}
      <section className="card overflow-hidden">
        <div className="h-28 bg-gradient-to-r from-brand via-brand to-brand-dark sm:h-36" />
        <div className="px-4 pb-5 sm:px-6">
          <div className="-mt-12 flex flex-wrap items-end justify-between gap-3 sm:-mt-14">
            <div className="relative">
              <Avatar user={shown || { name: displayName }} size="xl" ring />
              {isOwnProfile && (
                <>
                  <button
                    type="button"
                    onClick={() => photoRef.current?.click()}
                    disabled={uploading}
                    aria-label="Change profile photo"
                    title="Change profile photo"
                    className="absolute bottom-0 right-0 grid h-8 w-8 place-items-center rounded-full border-2 border-white bg-brand text-white shadow transition hover:bg-brand-dark disabled:opacity-70"
                  >
                    {uploading ? <SpinnerIcon className="h-4 w-4" /> : <CameraIcon className="h-4 w-4" />}
                  </button>
                  <input
                    ref={photoRef}
                    type="file"
                    accept="image/*"
                    onChange={handleUploadPhoto}
                    className="hidden"
                  />
                </>
              )}
            </div>

            {isOwnProfile && (
              <div className="mb-1 flex flex-wrap gap-2">
                <Link to="/" className="btn-primary gap-2 py-2 text-xs sm:text-sm">
                  <PlusIcon className="h-4 w-4" /> New post
                </Link>
                <Link to="/change-password" className="btn-outline gap-2 py-2 text-xs sm:text-sm">
                  <LockIcon className="h-4 w-4" /> Change password
                </Link>
              </div>
            )}
          </div>

          <h1 className="mt-3 text-2xl font-semibold tracking-tight text-ink">{displayName}</h1>
          <p className="text-sm text-muted">
            {shown?.username ? `@${shown.username}` : isOwnProfile ? '' : 'Member'}
          </p>

          {isOwnProfile && shown?.email && (
            <p className="mt-2 text-sm text-muted">
              <span className="font-semibold text-ink">Email:</span> {shown.email}
            </p>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
            {shown?.createdAt && <span>Joined {formatDate(shown.createdAt)}</span>}
            {isOwnProfile && shown?.dateOfBirth && <span>Born {formatDate(shown.dateOfBirth)}</span>}
            {shown?.gender && <span className="capitalize">{shown.gender}</span>}
          </div>

          <div className="mt-4 flex flex-wrap gap-2 text-xs">
            <span className="rounded-full bg-brand-light px-3 py-1.5 font-semibold text-brand">
              {loading && !posts.length ? '…' : (pagination.total ?? posts.length)} posts
            </span>
            <span className="rounded-full bg-canvas px-3 py-1.5 font-semibold text-muted">
              {shown?.followersCount ?? 0} followers
            </span>
            <span className="rounded-full bg-canvas px-3 py-1.5 font-semibold text-muted">
              {shown?.followingCount ?? 0} following
            </span>
            {isOwnProfile && (
              <span className="rounded-full bg-canvas px-3 py-1.5 font-semibold text-muted">
                {shown?.bookmarksCount ?? bookmarks.length} saved
              </span>
            )}
          </div>
        </div>
      </section>

      {/* Tabs */}
      <div className="mt-6 flex items-center gap-1 border-b border-line">
        {[
          { id: 'posts', label: isOwnProfile ? 'Your posts' : `Posts by ${displayName}` },
          ...(isOwnProfile ? [{ id: 'saved', label: 'Saved' }] : []),
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`-mb-px border-b-2 px-3 py-2.5 text-sm font-semibold transition ${
              tab === item.id
                ? 'border-brand text-brand'
                : 'border-transparent text-muted hover:text-ink'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'posts' && (
        <>
          {loading ? (
            <div className="card mt-4">
              <Spinner label="Loading posts…" />
            </div>
          ) : error ? (
            <div className="card mt-4 p-6 text-center">
              <p className="text-sm font-medium text-red-600">{error}</p>
              <button type="button" className="btn-outline mt-3" onClick={() => fetchPosts(1)}>
                Try again
              </button>
            </div>
          ) : posts.length === 0 ? (
            <div className="card mt-4 p-10 text-center">
              <p className="text-sm font-medium text-ink">
                {isOwnProfile ? 'You have not posted anything yet.' : 'This member has no public posts yet.'}
              </p>
              {isOwnProfile && (
                <Link to="/" className="btn-primary mt-3">
                  Create your first post
                </Link>
              )}
            </div>
          ) : (
            <div className="mt-4 space-y-4">
              {posts.map((post) => (
                <PostCard
                  key={post._id}
                  post={post}
                  onUpdated={handleUpdated}
                  onDeleted={handleDeleted}
                />
              ))}
            </div>
          )}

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
        </>
      )}

      {tab === 'saved' && (
        <>
          {savedLoading ? (
            <div className="card mt-4">
              <Spinner label="Loading saved posts…" />
            </div>
          ) : savedError ? (
            <div className="card mt-4 p-6 text-center">
              <p className="text-sm font-medium text-red-600">{savedError}</p>
              <button type="button" className="btn-outline mt-3" onClick={loadSaved}>
                Try again
              </button>
            </div>
          ) : saved.length === 0 ? (
            <div className="card mt-4 p-10 text-center">
              <p className="text-sm font-medium text-ink">No saved posts yet.</p>
              <p className="mt-1 text-sm text-muted">
                Tap the bookmark icon on any post to keep it here.
              </p>
            </div>
          ) : (
            <div className="mt-4 space-y-4">
              {saved.map((post) => (
                <PostCard key={post._id} post={post} onUpdated={handleUpdated} onDeleted={handleDeleted} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}
