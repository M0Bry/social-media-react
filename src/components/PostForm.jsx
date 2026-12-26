import { useEffect, useRef, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import Avatar from './Avatar'
import { GlobeIcon, ImageIcon, LockIcon, UserIcon, XIcon } from './Icons'

const PRIVACY_OPTIONS = [
  { value: 'public', label: 'Anyone', Icon: GlobeIcon },
  { value: 'following', label: 'People I follow', Icon: UserIcon },
  { value: 'only_me', label: 'Only me', Icon: LockIcon },
]

/**
 * Shared create / edit form. It builds the multipart FormData the API expects
 * (body, privacy, image, removeImage) and hands it to `onSubmit`.
 */
export default function PostForm({
  initialPost = null,
  onSubmit,
  onCancel,
  submitLabel = 'Post',
  placeholder = 'What do you want to talk about?',
}) {
  const { user } = useAuth()
  const isEditing = Boolean(initialPost)

  const [body, setBody] = useState(initialPost?.body || '')
  const [privacy, setPrivacy] = useState(initialPost?.privacy || 'public')
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [removeImage, setRemoveImage] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const fileRef = useRef(null)
  const textRef = useRef(null)

  // Revoke object URLs we created for previews.
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview)
    }
  }, [preview])

  useEffect(() => {
    if (isEditing) textRef.current?.focus()
  }, [isEditing])

  const handleFile = (event) => {
    const picked = event.target.files?.[0]
    if (!picked) return
    if (!picked.type.startsWith('image/')) {
      setError('Please choose an image file.')
      return
    }
    if (picked.size > 5 * 1024 * 1024) {
      setError('Image must be smaller than 5 MB.')
      return
    }
    setError('')
    setFile(picked)
    setRemoveImage(false)
    setPreview(URL.createObjectURL(picked))
  }

  const clearImage = () => {
    setFile(null)
    setPreview(null)
    if (fileRef.current) fileRef.current.value = ''
    if (initialPost?.image) setRemoveImage(true)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const trimmed = body.trim()

    if (!trimmed) {
      setError('Write something before posting.')
      return
    }
    if (trimmed.length > 3000) {
      setError('Post is too long (3000 characters max).')
      return
    }

    const formData = new FormData()
    formData.append('body', trimmed)
    formData.append('privacy', privacy)
    if (file) formData.append('image', file)
    if (removeImage) formData.append('removeImage', 'true')

    setBusy(true)
    setError('')
    try {
      await onSubmit(formData)
      if (!isEditing) {
        setBody('')
        setFile(null)
        setPreview(null)
        if (fileRef.current) fileRef.current.value = ''
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const shownImage = preview || (removeImage ? null : initialPost?.image)

  return (
    <form onSubmit={handleSubmit} className="card p-4">
      <div className="flex gap-3">
        <Avatar user={user} size="sm" />
        <div className="min-w-0 flex-1">
          <textarea
            ref={textRef}
            value={body}
            onChange={(event) => setBody(event.target.value)}
            rows={isEditing ? 4 : 2}
            placeholder={placeholder}
            className="w-full resize-none rounded-lg border border-transparent bg-canvas/70 px-3.5 py-2.5 text-sm leading-relaxed text-ink outline-none transition placeholder:text-muted focus:border-brand focus:bg-white focus:ring-2 focus:ring-brand/15"
          />

          {shownImage && (
            <div className="relative mt-2 overflow-hidden rounded-lg border border-line">
              <img src={shownImage} alt="Post attachment" className="max-h-72 w-full object-cover" />
              <button
                type="button"
                onClick={clearImage}
                aria-label="Remove image"
                className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-black/60 text-white transition hover:bg-black/80"
              >
                <XIcon className="h-4 w-4" />
              </button>
            </div>
          )}

          {error && <p className="err mt-2">{error}</p>}

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="btn-ghost text-brand hover:bg-brand-light"
            >
              <ImageIcon className="h-5 w-5" />
              Photo
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={handleFile}
              className="hidden"
            />

            <label className="sr-only" htmlFor={`privacy-${isEditing ? initialPost._id : 'new'}`}>
              Who can see this post
            </label>
            <select
              id={`privacy-${isEditing ? initialPost._id : 'new'}`}
              value={privacy}
              onChange={(event) => setPrivacy(event.target.value)}
              className="rounded-full border border-line bg-white px-3 py-2 text-xs font-semibold text-muted outline-none transition hover:border-brand/40 focus:border-brand"
            >
              {PRIVACY_OPTIONS.map(({ value, label }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>

            <div className="ml-auto flex items-center gap-2">
              {isEditing && (
                <button type="button" className="btn-ghost" onClick={onCancel} disabled={busy}>
                  Cancel
                </button>
              )}
              <button type="submit" className="btn-primary" disabled={busy || !body.trim()}>
                {busy ? 'Saving…' : submitLabel}
              </button>
            </div>
          </div>
        </div>
      </div>
    </form>
  )
}
