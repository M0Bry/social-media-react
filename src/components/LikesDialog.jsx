import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { postsApi } from '../api'
import Avatar from './Avatar'
import Modal from './Modal'

const PAGE_SIZE = 10

/** Lists the people who liked a post (GET /posts/:postId/likes). */
export default function LikesDialog({ open, postId, onClose }) {
  const [users, setUsers] = useState([])
  const [page, setPage] = useState(1)
  const [numberOfPages, setNumberOfPages] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const fetchPage = useCallback(
    async (nextPage, replace) => {
      setLoading(true)
      setError('')
      try {
        const res = await postsApi.likes(postId, { page: nextPage, limit: PAGE_SIZE })
        const list = res?.data?.likes || []
        setUsers((current) => (replace ? list : [...current, ...list]))
        const pagination = res?.meta?.pagination || {}
        setPage(pagination.currentPage || nextPage)
        setNumberOfPages(pagination.numberOfPages || 1)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    },
    [postId],
  )

  useEffect(() => {
    if (!open || !postId) return
    setUsers([])
    fetchPage(1, true)
  }, [open, postId, fetchPage])

  return (
    <Modal open={open} title="Likes" onClose={onClose}>
      {error ? (
        <p className="px-4 py-6 text-center text-sm text-red-600">{error}</p>
      ) : users.length === 0 && !loading ? (
        <p className="px-4 py-8 text-center text-sm text-muted">No likes yet.</p>
      ) : (
        <ul className="divide-y divide-line">
          {users.map((person) => (
            <li key={person._id}>
              <Link
                to={`/user/${person._id}`}
                onClick={onClose}
                className="flex items-center gap-3 px-4 py-3 transition hover:bg-canvas"
              >
                <Avatar user={person} size="sm" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-ink">{person.name}</p>
                  <p className="truncate text-xs text-muted">@{person.username}</p>
                </div>
                <span className="ml-auto text-xs text-muted">
                  {person.followersCount ?? 0} followers
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {loading && <p className="px-4 py-4 text-center text-sm text-muted">Loading…</p>}

      {!loading && page < numberOfPages && (
        <div className="p-3 text-center">
          <button type="button" className="btn-ghost text-brand" onClick={() => fetchPage(page + 1, false)}>
            Load more
          </button>
        </div>
      )}
    </Modal>
  )
}
