import { useCallback, useEffect, useState } from 'react'
import { commentsApi } from '../api'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import Avatar from './Avatar'
import CommentItem from './CommentItem'
import { SendIcon } from './Icons'

const PAGE_SIZE = 5

/**
 * Replies for one comment:
 * GET  /posts/:postId/comments/:commentId/replies
 * POST /posts/:postId/comments/:commentId/replies
 */
export default function Replies({ postId, comment, currentUser, postOwnerId }) {
  const { user } = useAuth()
  const toast = useToast()

  const [expanded, setExpanded] = useState(false)
  const [replies, setReplies] = useState([])
  const [total, setTotal] = useState(comment.repliesCount ?? 0)
  const [page, setPage] = useState(1)
  const [numberOfPages, setNumberOfPages] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [composerOpen, setComposerOpen] = useState(false)
  const [content, setContent] = useState('')
  const [posting, setPosting] = useState(false)

  useEffect(() => {
    setTotal(comment.repliesCount ?? 0)
  }, [comment.repliesCount, comment._id])

  const fetchPage = useCallback(
    async (nextPage, replace) => {
      setLoading(true)
      setError('')
      try {
        const res = await commentsApi.replies(postId, comment._id, {
          page: nextPage,
          limit: PAGE_SIZE,
        })
        const list = res?.data?.replies || []
        setReplies((current) => {
          if (replace) return list
          const seen = new Set(current.map((item) => item._id))
          return [...current, ...list.filter((item) => !seen.has(item._id))]
        })
        const pagination = res?.meta?.pagination || {}
        setPage(pagination.currentPage || nextPage)
        setNumberOfPages(pagination.numberOfPages || 1)
        if (typeof pagination.total === 'number') setTotal(pagination.total)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    },
    [postId, comment._id],
  )

  const toggle = () => {
    const next = !expanded
    setExpanded(next)
    if (next && replies.length === 0) fetchPage(1, true)
  }

  const submit = async (event) => {
    event.preventDefault()
    const trimmed = content.trim()
    if (!trimmed) return

    setPosting(true)
    try {
      const res = await commentsApi.createReply(postId, comment._id, { content: trimmed })
      const created = res?.data?.reply
      if (created) {
        setReplies((current) => [...current, created])
        setTotal((current) => current + 1)
        setExpanded(true)
      }
      setContent('')
      setComposerOpen(false)
      toast.success('Reply added.')
    } catch (err) {
      toast.error(err.message)
    } finally {
      setPosting(false)
    }
  }

  const handleUpdated = (updated) =>
    setReplies((current) => current.map((item) => (item._id === updated._id ? { ...item, ...updated } : item)))

  const handleDeleted = (replyId) => {
    setReplies((current) => current.filter((item) => item._id !== replyId))
    setTotal((current) => Math.max(0, current - 1))
  }

  const showToggle = total > 0 || replies.length > 0

  return (
    <div className="mt-1">
      <div className="flex items-center gap-3 pl-1">
        {showToggle && (
          <button
            type="button"
            onClick={toggle}
            className="text-[11px] font-semibold text-brand transition hover:underline"
          >
            {expanded ? 'Hide replies' : `View ${total} ${total === 1 ? 'reply' : 'replies'}`}
          </button>
        )}
        <button
          type="button"
          onClick={() => setComposerOpen((open) => !open)}
          className="text-[11px] font-semibold text-muted transition hover:text-brand"
        >
          Reply
        </button>
      </div>

      {composerOpen && (
        <form onSubmit={submit} className="mt-2 flex items-start gap-2 pl-1">
          <Avatar user={user} size="xs" />
          <div className="flex-1">
            <textarea
              value={content}
              onChange={(event) => setContent(event.target.value)}
              rows={2}
              autoFocus
              placeholder={`Reply to ${comment.commentCreator?.name || 'this comment'}…`}
              className="field resize-none text-sm"
            />
            <div className="mt-1.5 flex justify-end gap-2">
              <button
                type="button"
                className="btn-ghost px-3 py-1 text-xs"
                onClick={() => {
                  setComposerOpen(false)
                  setContent('')
                }}
                disabled={posting}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-primary gap-1.5 px-3 py-1 text-xs"
                disabled={posting || !content.trim()}
              >
                <SendIcon className="h-3.5 w-3.5" />
                {posting ? 'Sending…' : 'Reply'}
              </button>
            </div>
          </div>
        </form>
      )}

      {expanded && (
        <div className="mt-1 border-l-2 border-line pl-2">
          {loading && replies.length === 0 && (
            <p className="py-2 text-[11px] text-muted">Loading replies…</p>
          )}
          {error && <p className="py-2 text-[11px] text-red-600">{error}</p>}
          <ul className="divide-y divide-line/70">
            {replies.map((reply) => (
              <CommentItem
                key={reply._id}
                comment={reply}
                postId={postId}
                currentUser={currentUser}
                postOwnerId={postOwnerId}
                onUpdated={handleUpdated}
                onDeleted={handleDeleted}
                isReply
              />
            ))}
          </ul>

          {!loading && page < numberOfPages && (
            <button
              type="button"
              className="mb-2 text-[11px] font-semibold text-brand hover:underline"
              onClick={() => fetchPage(page + 1, false)}
            >
              Load more replies
            </button>
          )}
        </div>
      )}
    </div>
  )
}
