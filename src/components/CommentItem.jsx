import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { commentsApi } from '../api'
import { useToast } from '../context/ToastContext'
import { timeAgo } from '../utils/format'
import Avatar from './Avatar'
import ConfirmDialog from './ConfirmDialog'
import { EditIcon, HeartIcon, TrashIcon } from './Icons'
import Replies from './Replies'

export default function CommentItem({
  comment,
  postId,
  currentUser,
  postOwnerId,
  onUpdated,
  onDeleted,
  isReply = false,
}) {
  const toast = useToast()
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(comment.content || '')
  const [busy, setBusy] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const [liked, setLiked] = useState(false)
  const [likeCount, setLikeCount] = useState(0)
  const [likeBusy, setLikeBusy] = useState(false)

  const creator = comment.commentCreator || {}
  const isAuthor = Boolean(currentUser?._id && creator._id === currentUser._id)
  // The API lets the post owner delete any comment on their post.
  const canDelete = isAuthor || Boolean(postOwnerId && postOwnerId === currentUser?._id)

  useEffect(() => {
    setLiked(Boolean(currentUser?._id && comment.likes?.includes(currentUser._id)))
    setLikeCount(comment.likesCount ?? comment.likes?.length ?? 0)
  }, [comment._id, comment.likes, comment.likesCount, currentUser?._id])

  const save = async () => {
    const content = draft.trim()
    if (!content) {
      toast.error('Comment cannot be empty.')
      return
    }
    if (content === comment.content) {
      setEditing(false)
      return
    }
    setBusy(true)
    try {
      const res = await commentsApi.update(postId, comment._id, { content })
      const updated = res?.data?.comment
      onUpdated?.({ ...comment, ...updated, commentCreator: comment.commentCreator })
      toast.success('Comment updated.')
      setEditing(false)
    } catch (err) {
      toast.error(err.message)
    } finally {
      setBusy(false)
    }
  }

  const remove = async () => {
    setDeleting(true)
    try {
      await commentsApi.remove(postId, comment._id)
      onDeleted?.(comment._id)
      toast.success('Comment deleted.')
      setConfirmOpen(false)
    } catch (err) {
      toast.error(err.message)
    } finally {
      setDeleting(false)
    }
  }

  const toggleLike = async () => {
    if (likeBusy) return
    const nextLiked = !liked
    setLiked(nextLiked)
    setLikeCount((current) => Math.max(0, current + (nextLiked ? 1 : -1)))
    setLikeBusy(true)
    try {
      const res = await commentsApi.toggleLike(postId, comment._id)
      const { liked: serverLiked, likesCount, comment: serverComment } = res?.data || {}
      setLiked(Boolean(serverLiked))
      setLikeCount(likesCount ?? 0)
      onUpdated?.({ ...comment, likes: serverComment?.likes ?? comment.likes, likesCount: likesCount ?? 0 })
    } catch (err) {
      setLiked(!nextLiked)
      setLikeCount((current) => Math.max(0, current + (nextLiked ? -1 : 1)))
      toast.error(err.message)
    } finally {
      setLikeBusy(false)
    }
  }

  return (
    <li className={`flex gap-3 py-3 ${isReply ? 'px-1' : 'px-4'}`}>
      <Link to={creator._id ? `/user/${creator._id}` : '/profile'} className="shrink-0">
        <Avatar user={creator} size={isReply ? 'xs' : 'xs'} />
      </Link>

      <div className="min-w-0 flex-1">
        <div className="rounded-xl rounded-tl-sm bg-canvas/80 px-3.5 py-2.5">
          <div className="flex flex-wrap items-baseline gap-x-2">
            <Link
              to={creator._id ? `/user/${creator._id}` : '/profile'}
              className="text-sm font-semibold text-ink hover:text-brand hover:underline"
            >
              {creator.name || 'Unknown'}
            </Link>
            <span className="text-[11px] text-muted">
              @{creator.username || 'unknown'} · {timeAgo(comment.createdAt)}
            </span>
          </div>

          {editing ? (
            <div className="mt-2">
              <textarea
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                rows={3}
                autoFocus
                className="field resize-none"
              />
              <div className="mt-2 flex gap-2">
                <button type="button" className="btn-primary px-3 py-1.5 text-xs" onClick={save} disabled={busy}>
                  {busy ? 'Saving…' : 'Save'}
                </button>
                <button
                  type="button"
                  className="btn-ghost px-3 py-1.5 text-xs"
                  onClick={() => {
                    setDraft(comment.content)
                    setEditing(false)
                  }}
                  disabled={busy}
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-relaxed text-ink">
              {comment.content}
            </p>
          )}

          {comment.image && (
            <img
              src={comment.image}
              alt="Comment attachment"
              className="mt-2 max-h-56 w-full rounded-lg object-cover"
            />
          )}
        </div>

        {!editing && (
          <div className="mt-1 flex flex-wrap items-center gap-1">
            <button
              type="button"
              onClick={toggleLike}
              aria-pressed={liked}
              className={`inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-semibold transition hover:bg-black/5 ${
                liked ? 'text-red-600' : 'text-muted hover:text-brand'
              }`}
            >
              <HeartIcon className={`h-3.5 w-3.5 ${liked ? 'fill-red-500 text-red-500' : ''}`} />
              {likeCount > 0 ? likeCount : 'Like'}
            </button>

            {isAuthor && (
              <button
                type="button"
                onClick={() => {
                  setDraft(comment.content)
                  setEditing(true)
                }}
                className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-semibold text-muted transition hover:bg-black/5 hover:text-brand"
              >
                <EditIcon className="h-3.5 w-3.5" /> Edit
              </button>
            )}

            {canDelete && (
              <button
                type="button"
                onClick={() => setConfirmOpen(true)}
                className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-semibold text-muted transition hover:bg-red-50 hover:text-red-600"
              >
                <TrashIcon className="h-3.5 w-3.5" /> Delete
              </button>
            )}
          </div>
        )}

        {/* Replies are only rendered for top-level comments. */}
        {!isReply && (
          <Replies
            postId={postId}
            comment={comment}
            currentUser={currentUser}
            postOwnerId={postOwnerId}
          />
        )}
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title={isReply ? 'Delete this reply?' : 'Delete this comment?'}
        message="This action cannot be undone."
        busy={deleting}
        onConfirm={remove}
        onCancel={() => setConfirmOpen(false)}
      />
    </li>
  )
}
