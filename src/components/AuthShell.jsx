import { Link } from 'react-router-dom'

/** Shared two-panel wrapper for the login / signup screens. */
export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="min-h-screen bg-canvas">
      <div className="mx-auto grid min-h-screen max-w-6xl items-center gap-8 px-4 py-10 lg:grid-cols-2 lg:gap-16">
        <div className="hidden lg:block">
          <Link to="/" className="mb-8 inline-flex items-center gap-2.5">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand text-lg font-bold text-white">
              R
            </span>
            <span className="text-2xl font-semibold tracking-tight text-ink">Route Posts</span>
          </Link>
          <h1 className="max-w-md text-4xl font-semibold leading-tight tracking-tight text-ink">
            Share your ideas with the Route community.
          </h1>
          <p className="mt-4 max-w-md leading-relaxed text-muted">
            A small social app built on the Route Academy Posts API — sign up, post, comment and
            keep your profile fresh.
          </p>
          <ul className="mt-8 space-y-3 text-sm text-muted">
            {[
              'Create, edit and delete your posts',
              'Comment on posts and manage your comments',
              'Update your password securely at any time',
            ].map((item) => (
              <li key={item} className="flex items-center gap-2.5">
                <span className="grid h-5 w-5 place-items-center rounded-full bg-brand/10 text-[11px] font-bold text-brand">
                  ✓
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="mx-auto w-full max-w-md">
          <div className="mb-6 flex items-center gap-2.5 lg:hidden">
            <span className="grid h-10 w-10 place-items-center rounded-lg bg-brand text-base font-bold text-white">
              R
            </span>
            <span className="text-xl font-semibold tracking-tight text-ink">Route Posts</span>
          </div>

          <div className="card p-6 shadow-sm sm:p-8">
            <h2 className="text-2xl font-semibold tracking-tight text-ink">{title}</h2>
            {subtitle && <p className="mt-1.5 text-sm text-muted">{subtitle}</p>}
            <div className="mt-6">{children}</div>
          </div>

          {footer && <div className="mt-5 text-center text-sm text-muted">{footer}</div>}
        </div>
      </div>
    </div>
  )
}
