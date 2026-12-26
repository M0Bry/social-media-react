import { useCallback, useEffect, useRef, useState } from 'react'
import { commentsApi } from '../api'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import Avatar from './Avatar'
import CommentItem from './CommentItem'
import { ImageIcon, SendIcon, XIcon } from './Icons'

const PAGE_SIZE = 20

/**
 * Full comment CRUD for a single post:
 * list (paginated) · create · update · delete
 */
export default function CommentSection({ postId, postOwnerId, onCountChange }) {
  const { user } = useAuth()
  const toast = useToast()

  const [comments, setComments] = useState([])
  const [page, setPage] = useState(1)
  const [numberOfPages, setNumberOfPages] = useState(1)
  const [totalComments, setTotalComments] = useState(0)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState('')

  const [content, setContent] = useState('')
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [posting, setPosting] = useState(false)
  const fileRef = useRef(null)

  const fetchPage = useCallback(
    async (nextPage, replace = false) => {
      if (replace) setLoading(true)
      else setLoadingMore(true)
      setError('')
      try {
        const res = await commentsApi.list(postId, { page: nextPage, limit: PAGE_SIZE })
        const list = res?.data?.comments || []
        const pagination = res?.meta?.pagination || {}
        setComments((current) => {
          if (replace) return list
          const seen = new Set(current.map((item) => item._id))
          return [...current, ...list.filter((item) => !seen.has(item._id))]
        })
        setPage(pagination.currentPage || nextPage)
        setNumberOfPages(pagination.numberOfPages || 1)
        if (typeof pagination.total === 'number') setTotalComments(pagination.total)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
        setLoadingMore(false)
      }
    },
    [postId],
  )

  useEffect(() => {
    setComments([])
    setPage(1)
    setNumberOfPages(1)
    setTotalComments(0)
    fetchPage(1, true)
  }, [fetchPage])

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview)
    }
  }, [preview])

  const handleFile = (event) => {
    const picked = event.target.files?.[0]
    if (!picked) return
    if (!picked.type.startsWith('image/')) {
      toast.error('Please choose an image file.')
      return
    }
    setFile(picked)
    setPreview(URL.createObjectURL(picked))
  }

  const clearImage = () => {
    setFile(null)
    setPreview(null)
    if (fileRef.current) fileRef.current.value = ''
  }

  const handleCreate = async (event) => {
    event.preventDefault()
    const trimmed = content.trim()
    if (!trimmed) {
      toast.error('Write a comment first.')
      return
    }

    const formData = new FormData()
    formData.append('content', trimmed)
    if (file) formData.append('image', file)

    setPosting(true)
    try {
      const res = await commentsApi.create(postId, formData)
      const created = res?.data?.comment
      if (created) {
        setComments((current) => [created, ...current])
        setTotalComments((current) => current + 1)
        onCountChange?.(1)
      } else {
        fetchPage(1, true)
      }
      setContent('')
      clearImage()
      toast.success('Comment added.')
    } catch (err) {
      toast.error(err.message)
    } finally {
      setPosting(false)
    }
  }

  const handleUpdated = (updatedComment) => {
    setComments((current) => current.map((item) => (item._id === updatedComment._id ? { ...item, ...updatedComment } : item)))
  }

  const handleDeleted = (commentId) => {
    setComments((current) => current.filter((item) => item._id !== commentId))
    setTotalComments((current) => Math.max(0, current - 1))
    onCountChange?.(-1)
  }

  return (
    <section className="card mt-4 overflow-hidden">
      <div className="border-b border-line px-4 py-3">
        <h2 className="text-base font-semibold text-ink">
          Comments{' '}
          {totalComments ? <span className="text-muted">({totalComments})</span> : null}
        </h2>
      </div>

      {/* Create */}
      <form onSubmit={handleCreate} className="flex gap-3 border-b border-line px-4 py-4">
        <Avatar user={user} size="xs" />
        <div className="min-w-0 flex-1">
          <textarea
            value={content}
            onChange={(event) => setContent(event.target.value)}
            rows={2}
            placeholder="Add a comment…"
            className="w-full resize-none rounded-lg border border-line bg-white px-3.5 py-2.5 text-sm outline-none transition placeholder:text-muted/70 focus:border-brand focus:ring-2 focus:ring-brand/15"
          />

          {preview && (
            <div className="relative mt-2 inline-block">
              <img src={preview} alt="Comment attachment preview" className="max-h-40 rounded-lg border border-line" />
              <button
                type="button"
                onClick={clearImage}
                aria-label="Remove attachment"
                className="absolute right-1.5 top-1.5 grid h-7 w-7 place-items-center rounded-full bg-black/60 text-white hover:bg-black/80"
              >
                <XIcon className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          <div className="mt-2 flex items-center gap-2">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="btn-ghost gap-1.5 px-3 py-1.5 text-xs text-brand hover:bg-brand-light"
            >
              <ImageIcon className="h-4 w-4" /> Photo
            </button>
            <input ref={fileRef} type="file" accept="image/*" onChange={handleFile} className="hidden" />
            <button
              type="submit"
              className="btn-primary ml-auto gap-1.5 px-4 py-1.5 text-xs"
              disabled={posting || !content.trim()}
            >
              <SendIcon className="h-4 w-4" />
              {posting ? 'Posting…' : 'Comment'}
            </button>
          </div>
        </div>
      </form>

      {/* List */}
      {loading ? (
        <p className="px-4 py-6 text-center text-sm text-muted">Loading comments…</p>
      ) : error ? (
        <div className="px-4 py-6 text-center">
          <p className="text-sm text-red-600">{error}</p>
          <button type="button" className="btn-outline mt-3" onClick={() => fetchPage(1, true)}>
            Try again
          </button>
        </div>
      ) : comments.length === 0 ? (
        <p className="px-4 py-8 text-center text-sm text-muted">
          No comments yet — be the first to share your thoughts.
        </p>
      ) : (
        <ul className="divide-y divide-line">
          {comments.map((comment) => (
            <CommentItem
              key={comment._id}
              comment={comment}
              postId={postId}
              currentUser={user}
              postOwnerId={postOwnerId}
              onUpdated={handleUpdated}
              onDeleted={handleDeleted}
            />
          ))}
        </ul>
      )}

      {!loading && !error && page < numberOfPages && (
        <div className="border-t border-line p-3 text-center">
          <button
            type="button"
            className="btn-outline"
            onClick={() => fetchPage(page + 1)}
            disabled={loadingMore}
          >
            {loadingMore ? 'Loading…' : 'Load more comments'}
          </button>
        </div>
      )}
    </section>
  )
}
