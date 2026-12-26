import { useEffect, useState } from 'react'
import { postsApi } from '../api'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import Avatar from './Avatar'
import Modal from './Modal'

/** Repost a post with an optional comment (POST /posts/:postId/share). */
export default function ShareDialog({ open, post, onClose, onShared }) {
  const { user } = useAuth()
  const toast = useToast()
  const [body, setBody] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (open) {
      setBody('')
      setError('')
    }
  }, [open])

  const author = post?.user && typeof post.user === 'object' ? post.user : null

  const submit = async (event) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const res = await postsApi.share(post._id, body.trim() ? { body: body.trim() } : {})
      toast.success('Reposted to your feed.')
      onShared?.(res?.data?.post)
      onClose?.()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal open={open} title="Repost" onClose={onClose}>
      <form onSubmit={submit} className="px-4 py-4">
        <div className="flex gap-3">
          <Avatar user={user} size="sm" />
          <textarea
            value={body}
            onChange={(event) => setBody(event.target.value)}
            rows={3}
            placeholder="Add your thoughts (optional)"
            className="field resize-none"
          />
        </div>

        <div className="mt-3 rounded-lg border border-line bg-canvas/60 p-3">
          <div className="flex items-center gap-2">
            <Avatar user={author || { name: 'Unknown' }} size="xs" />
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-ink">{author?.name || 'Unknown'}</p>
              <p className="truncate text-[11px] text-muted">@{author?.username || 'unknown'}</p>
            </div>
          </div>
          {post?.body && (
            <p className="mt-2 line-clamp-4 whitespace-pre-wrap break-words text-xs text-muted">
              {post.body}
            </p>
          )}
          {post?.image && (
            <img src={post.image} alt="" className="mt-2 max-h-32 w-full rounded object-cover" />
          )}
        </div>

        {error && <p className="err mt-2">{error}</p>}

        <div className="mt-4 flex justify-end gap-2">
          <button type="button" className="btn-ghost" onClick={onClose} disabled={busy}>
            Cancel
          </button>
          <button type="submit" className="btn-primary" disabled={busy}>
            {busy ? 'Reposting…' : 'Repost'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
