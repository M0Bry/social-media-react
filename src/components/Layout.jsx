import { Outlet } from 'react-router-dom'
import Navbar from './Navbar'

export default function Layout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-16 pt-5">
        <Outlet />
      </main>
      <footer className="border-t border-line bg-white py-5">
        <p className="text-center text-xs text-muted">
          Route Posts · practice project on the{' '}
          <a
            href="https://route-posts.routemisr.com"
            target="_blank"
            rel="noreferrer"
            className="font-medium text-brand hover:underline"
          >
            Route Academy Posts API
          </a>
        </p>
      </footer>
    </div>
  )
}
