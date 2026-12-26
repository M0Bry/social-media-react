import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { postsApi } from '../api'
import CommentSection from '../components/CommentSection'
import PostCard from '../components/PostCard'
import Spinner from '../components/Spinner'
import { useToast } from '../context/ToastContext'

export default function PostDetails() {
  const { postId } = useParams()
  const navigate = useNavigate()
  const toast = useToast()

  const [post, setPost] = useState(null)
  const [commentsCount, setCommentsCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')

    postsApi
      .byId(postId)
      .then((res) => {
        if (!active) return
        const nextPost = res?.data?.post
        if (!nextPost) throw new Error('Post not found.')
        setPost(nextPost)
        setCommentsCount(nextPost.commentsCount ?? 0)
      })
      .catch((err) => {
        if (active) setError(err.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [postId])

  const handleUpdated = (updatedPost) => setPost((current) => ({ ...current, ...updatedPost }))

  const handleDeleted = () => {
    toast.success('Post deleted.')
    navigate('/', { replace: true })
  }

  return (
    <div className="mx-auto max-w-3xl">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="mb-3 inline-flex items-center gap-1.5 text-sm font-semibold text-muted transition hover:text-brand"
      >
        ← Back
      </button>

      {loading ? (
        <div className="card">
          <Spinner label="Loading post…" />
        </div>
      ) : error ? (
        <div className="card p-8 text-center">
          <p className="text-base font-semibold text-ink">We couldn&apos;t load this post</p>
          <p className="mt-1 text-sm text-muted">{error}</p>
          <Link to="/" className="btn-primary mt-4">
            Back to home
          </Link>
        </div>
      ) : (
        <>
          <PostCard
            post={{ ...post, commentsCount }}
            onUpdated={handleUpdated}
            onDeleted={handleDeleted}
            linkToDetails={false}
          />
          <CommentSection
            postId={post._id}
            postOwnerId={post.user?._id}
            onCountChange={(delta) =>
              setCommentsCount((current) => Math.max(0, (current || 0) + delta))
            }
          />
        </>
      )}
    </div>
  )
}
