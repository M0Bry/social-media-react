import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { usersApi } from '../api'
import Avatar from './Avatar'
import { SpinnerIcon } from './Icons'

const PAGE_SIZE = 5

/** "People you may know" — GET /users/suggestions */
export default function SuggestionsCard({ className = '' }) {
  const [people, setPeople] = useState([])
  const [page, setPage] = useState(1)
  const [numberOfPages, setNumberOfPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState('')

  const fetchPage = useCallback(async (nextPage, replace) => {
    if (replace) setLoading(true)
    else setLoadingMore(true)
    setError('')
    try {
      const res = await usersApi.suggestions({ page: nextPage, limit: PAGE_SIZE })
      const list = res?.data?.suggestions || []
      setPeople((current) => {
        if (replace) return list
        const seen = new Set(current.map((item) => item._id))
        return [...current, ...list.filter((item) => !seen.has(item._id))]
      })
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

  useEffect(() => {
    fetchPage(1, true)
  }, [fetchPage])

  return (
    <section className={`card overflow-hidden ${className}`}>
      <div className="border-b border-line px-4 py-3">
        <h2 className="text-sm font-semibold text-ink">People you may know</h2>
      </div>

      {loading ? (
        <p className="flex items-center justify-center gap-2 px-4 py-6 text-xs text-muted">
          <SpinnerIcon className="h-4 w-4 text-brand" /> Loading…
        </p>
      ) : error ? (
        <p className="px-4 py-6 text-center text-xs text-red-600">{error}</p>
      ) : people.length === 0 ? (
        <p className="px-4 py-6 text-center text-xs text-muted">No suggestions right now.</p>
      ) : (
        <ul className="divide-y divide-line/70">
          {people.map((person) => (
            <li key={person._id}>
              <Link
                to={`/user/${person._id}`}
                className="flex items-center gap-3 px-4 py-2.5 transition hover:bg-canvas"
              >
                <Avatar user={person} size="xs" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-ink">{person.name}</p>
                  <p className="truncate text-[11px] text-muted">
                    {person.followersCount ?? 0} followers
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {!loading && !error && page < numberOfPages && (
        <div className="border-t border-line p-2 text-center">
          <button
            type="button"
            className="btn-ghost w-full justify-center py-1.5 text-xs text-brand"
            onClick={() => fetchPage(page + 1, false)}
            disabled={loadingMore}
          >
            {loadingMore ? 'Loading…' : 'Show more'}
          </button>
        </div>
      )}
    </section>
  )
}
