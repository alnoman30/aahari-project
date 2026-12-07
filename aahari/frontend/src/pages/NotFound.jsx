import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="wrap flex flex-col items-center py-28 text-center">
      <p className="font-display text-8xl text-gold">404</p>
      <h1 className="mt-4 text-3xl font-semibold">This page is not on the menu</h1>
      <p className="mt-3 text-muted">The link may be old or the page may have moved.</p>
      <Link to="/" className="btn btn-primary mt-8">Back to home</Link>
    </div>
  )
}
