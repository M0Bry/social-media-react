import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { postsApi } from '../api'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { prettyPrivacy, timeAgo } from '../utils/format'
import Avatar from './Avatar'
import ConfirmDialog from './ConfirmDialog'
import {
  BookmarkIcon,
  CommentIcon,
  DotsIcon,
  EditIcon,
  GlobeIcon,
  HeartIcon,
  LockIcon,
  RepostIcon,
  TrashIcon,
  UserIcon,
} from './Icons'
import LikesDialog from './LikesDialog'
import PostForm from './PostForm'
import ShareDialog from './ShareDialog'

const privacyIcon = {
  public: GlobeIcon,
  following: UserIcon,
  only_me: LockIcon,
}

/** Compact preview of the original post inside a repost. */
function SharedPostPreview({ sharedPost }) {
  if (!sharedPost) return null
  const author = typeof sharedPost.user === 'object' ? sharedPost.user : null
  const PrivacyIcon = privacyIcon[sharedPost.privacy] || GlobeIcon

  return (
    <Link
      to={`/posts/${sharedPost._id}`}
      className="mx-4 mb-3 block rounded-lg border border-line bg-canvas/50 p-3 transition hover:border-brand/40 hover:bg-canvas"
    >
      <div className="flex items-center gap-2">
        <Avatar user={author || { name: 'Unknown' }} size="xs" />
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold text-ink">{author?.name || 'Unknown user'}</p>
          <p className="flex items-center gap-1 truncate text-[11px] text-muted">
            @{author?.username || 'unknown'} · {timeAgo(sharedPost.createdAt)} ·{' '}
            <PrivacyIcon className="h-3 w-3" />
            {prettyPrivacy(sharedPost.privacy)}
          </p>
        </div>
      </div>
      {sharedPost.body && (
        <p className="mt-2 line-clamp-4 whitespace-pre-wrap break-words text-xs leading-relaxed text-ink">
          {sharedPost.body}
        </p>
      )}
      {sharedPost.image && (
        <img
          src={sharedPost.image}
          alt="Original post attachment"
          loading="lazy"
          className="mt-2 max-h-48 w-full rounded object-cover"
        />
      )}
    </Link>
  )
}

export default function PostCard({ post, onUpdated, onDeleted, onReposted, linkToDetails = true }) {
  const { user } = useAuth()
  const toast = useToast()

  const [editing, setEditing] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [likesOpen, setLikesOpen] = useState(false)
  const [shareOpen, setShareOpen] = useState(false)

  const [liked, setLiked] = useState(false)
  const [likeCount, setLikeCount] = useState(post?.likesCount ?? 0)
  const [bookmarked, setBookmarked] = useState(Boolean(post?.bookmarked))
  const [sharesCount, setSharesCount] = useState(post?.sharesCount ?? 0)
  const [commentsCount, setCommentsCount] = useState(post?.commentsCount ?? 0)
  const [likeBusy, setLikeBusy] = useState(false)
  const [bookmarkBusy, setBookmarkBusy] = useState(false)

  const author = post?.user && typeof post.user === 'object' ? post.user : null
  const isOwner = Boolean(author?._id && user?._id && author._id === user._id)
  const PrivacyIcon = privacyIcon[post?.privacy] || GlobeIcon

  // Keep the local interaction state in sync when the parent replaces the post
  // (refresh, likes array from the API, etc.).
  useEffect(() => {
    setLiked(Boolean(user?._id && post?.likes?.includes(user._id)))
    setLikeCount(post?.likesCount ?? 0)
    setBookmarked(Boolean(post?.bookmarked))
    setSharesCount(post?.sharesCount ?? 0)
    setCommentsCount(post?.commentsCount ?? 0)
  }, [post?._id, post?.likes, post?.likesCount, post?.bookmarked, post?.sharesCount, post?.commentsCount, user?._id])

  const handleUpdate = async (formData) => {
    const res = await postsApi.update(post._id, formData)
    const updated = res?.data?.post || {}
    toast.success('Post updated successfully.')
    setEditing(false)
    // The update response returns the author as an id string — keep the populated one.
    onUpdated?.({ ...post, ...updated, user: post.user })
  }

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await postsApi.remove(post._id)
      toast.success('Post deleted.')
      setConfirmOpen(false)
      onDeleted?.(post._id)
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
      const res = await postsApi.toggleLike(post._id)
      const { liked: serverLiked, likesCount, post: serverPost } = res?.data || {}
      setLiked(Boolean(serverLiked))
      setLikeCount(likesCount ?? 0)
      onUpdated?.({
        ...post,
        likes: serverPost?.likes ?? post.likes ?? [],
        likesCount: likesCount ?? 0,
      })
    } catch (err) {
      setLiked(!nextLiked)
      setLikeCount((current) => Math.max(0, current + (nextLiked ? -1 : 1)))
      toast.error(err.message)
    } finally {
      setLikeBusy(false)
    }
  }

  const toggleBookmark = async () => {
    if (bookmarkBusy) return
    setBookmarkBusy(true)
    try {
      const res = await postsApi.toggleBookmark(post._id)
      const next = Boolean(res?.data?.bookmarked)
      setBookmarked(next)
      onUpdated?.({ ...post, bookmarked: next })
      toast.success(next ? 'Saved to your bookmarks.' : 'Removed from bookmarks.')
    } catch (err) {
      toast.error(err.message)
    } finally {
      setBookmarkBusy(false)
    }
  }

  const handleShared = (sharedPost) => {
    setSharesCount((current) => current + 1)
    onReposted?.(sharedPost)
  }

  if (editing) {
    return (
      <div>
        <PostForm
          initialPost={post}
          onSubmit={handleUpdate}
          onCancel={() => setEditing(false)}
          submitLabel="Save changes"
        />
      </div>
    )
  }

  return (
    <article className="card overflow-hidden">
      <header className="flex items-start gap-3 px-4 pt-4">
        <Link to={author ? `/user/${author._id}` : '/profile'} aria-label={`View ${author?.name}'s profile`}>
          <Avatar user={author || { name: 'Unknown' }} size="sm" />
        </Link>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-2">
            <Link
              to={author ? `/user/${author._id}` : '/profile'}
              className="truncate text-sm font-semibold text-ink hover:text-brand hover:underline"
            >
              {author?.name || 'Unknown user'}
            </Link>
            {post.isShare && (
              <span className="rounded bg-brand-light px-1.5 py-0.5 text-[10px] font-semibold text-brand">
                reposted
              </span>
            )}
          </div>
          <p className="truncate text-xs text-muted">
            @{author?.username || 'unknown'} · {timeAgo(post.createdAt)}
          </p>
          <p className="mt-0.5 flex items-center gap-1 text-[11px] text-muted">
            <PrivacyIcon className="h-3.5 w-3.5" />
            {prettyPrivacy(post.privacy)}
          </p>
        </div>

        {isOwner && (
          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-label="Post options"
              aria-expanded={menuOpen}
              className="grid h-9 w-9 place-items-center rounded-full text-muted transition hover:bg-black/5 hover:text-ink"
            >
              <DotsIcon />
            </button>
            {menuOpen && (
              <>
                <button
                  type="button"
                  aria-label="Close options"
                  className="fixed inset-0 z-10 cursor-default"
                  onClick={() => setMenuOpen(false)}
                />
                <div className="absolute right-0 top-full z-20 mt-1 w-44 overflow-hidden rounded-lg border border-line bg-white shadow-lg">
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false)
                      setEditing(true)
                    }}
                    className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-sm text-ink transition hover:bg-canvas"
                  >
                    <EditIcon className="h-4 w-4 text-muted" /> Edit post
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false)
                      setConfirmOpen(true)
                    }}
                    className="flex w-full items-center gap-2.5 border-t border-line px-3.5 py-2.5 text-left text-sm text-red-600 transition hover:bg-red-50"
                  >
                    <TrashIcon className="h-4 w-4" /> Delete post
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </header>

      {post.body && (
        <div className="px-4 pb-1 pt-3">
          <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-ink">
            {post.body}
          </p>
        </div>
      )}

      {post.image && (
        <div className="mt-3 border-y border-line bg-canvas/40">
          <img
            src={post.image}
            alt="Post attachment"
            loading="lazy"
            className="max-h-[28rem] w-full object-contain"
          />
        </div>
      )}

      {post.sharedPost && <div className="mt-3">
        <SharedPostPreview sharedPost={post.sharedPost} />
      </div>}

      <div className="flex items-center gap-4 px-4 py-2.5 text-xs text-muted">
        <button
          type="button"
          onClick={() => setLikesOpen(true)}
          className="inline-flex items-center gap-1 transition hover:text-brand"
        >
          <HeartIcon className={`h-4 w-4 ${liked ? 'fill-red-500 text-red-500' : ''}`} />
          {likeCount}
        </button>
        <span className="inline-flex items-center gap-1">
          <CommentIcon className="h-4 w-4" />
          {commentsCount}
        </span>
        <span className="inline-flex items-center gap-1">
          <RepostIcon className="h-4 w-4" />
          {sharesCount}
        </span>
      </div>

      <div className="flex items-center gap-1 border-t border-line px-2 py-1.5">
        <button
          type="button"
          onClick={toggleLike}
          aria-pressed={liked}
          className={`btn-ghost flex-1 justify-center gap-1.5 px-2 py-2 text-xs font-semibold ${
            liked ? 'text-red-600 hover:text-red-700' : 'text-muted'
          }`}
        >
          <HeartIcon className={`h-5 w-5 ${liked ? 'fill-red-500 text-red-500' : ''}`} />
          {liked ? 'Liked' : 'Like'}
        </button>

        {linkToDetails ? (
          <Link
            to={`/posts/${post._id}`}
            className="btn-ghost flex-1 justify-center gap-1.5 px-2 py-2 text-xs font-semibold text-muted"
          >
            <CommentIcon className="h-5 w-5" /> Comment
          </Link>
        ) : (
          <span className="flex-1" />
        )}

        <button
          type="button"
          onClick={() => setShareOpen(true)}
          className="btn-ghost flex-1 justify-center gap-1.5 px-2 py-2 text-xs font-semibold text-muted"
        >
          <RepostIcon className="h-5 w-5" /> Repost
        </button>

        <button
          type="button"
          onClick={toggleBookmark}
          aria-pressed={bookmarked}
          aria-label={bookmarked ? 'Remove bookmark' : 'Bookmark post'}
          className={`btn-ghost justify-center gap-1.5 px-2.5 py-2 text-xs font-semibold ${
            bookmarked ? 'text-brand' : 'text-muted'
          }`}
        >
          <BookmarkIcon className={`h-5 w-5 ${bookmarked ? 'fill-brand text-brand' : ''}`} />
        </button>
      </div>

      <LikesDialog open={likesOpen} postId={post._id} onClose={() => setLikesOpen(false)} />
      <ShareDialog
        open={shareOpen}
        post={post}
        onClose={() => setShareOpen(false)}
        onShared={handleShared}
      />

      <ConfirmDialog
        open={confirmOpen}
        title="Delete this post?"
        message="The post and its comments will be removed permanently. This cannot be undone."
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </article>
  )
}
