import { useState } from 'react'
import { ArrowRight, BookOpen, CheckCircle2, LoaderCircle, LockKeyhole, UserRound } from 'lucide-react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { getApiError } from '../api/axios'
import ErrorMessage from '../components/ErrorMessage'
import useAuth from '../hooks/useAuth'

export default function Login() {
  const { user, signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  if (user) return <Navigate to="/dashboard" replace />

  async function handleSubmit(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      await signIn({ username: username.trim(), password })
      navigate(location.state?.from?.pathname || '/dashboard', { replace: true })
    } catch (requestError) {
      setError(getApiError(requestError))
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="auth-page"><section className="auth-card"><Link className="auth-mark" to="/"><BookOpen size={21} /></Link><span className="section-kicker">Welcome back</span><h1>Good to see<br /><em>you again.</em></h1><p className="auth-intro">Your reading list and writing desk are right where you left them.</p>
      {location.state?.registered && <div className="success-note" role="status"><CheckCircle2 size={17} /> Your account is ready. Sign in to continue.</div>}
      <form className="auth-form" onSubmit={handleSubmit}>{error && <ErrorMessage message={error} />}<label className="field-label" htmlFor="username">Username</label><div className="input-icon-wrap"><UserRound size={17} /><input id="username" className="text-input" autoComplete="username" value={username} onChange={(event) => setUsername(event.target.value)} required /></div><label className="field-label" htmlFor="password">Password</label><div className="input-icon-wrap"><LockKeyhole size={17} /><input id="password" className="text-input" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required /></div><button className="button button-primary auth-submit" disabled={busy}>{busy ? <LoaderCircle className="spin" size={17} /> : null}{busy ? 'Signing in…' : 'Sign in'} {!busy && <ArrowRight size={16} />}</button></form>
      <p className="auth-switch">New to Fieldnotes? <Link to="/register">Make yourself at home <ArrowRight size={14} /></Link></p>
    </section><aside className="auth-aside"><img src="https://images.unsplash.com/photo-1455390582262-044c52a2d6b4?auto=format&fit=crop&w=1200&q=85" alt="A notebook open beside a cup of coffee" /><div className="auth-aside-quote"><span>FROM THE NOTEBOOK</span><blockquote>“The best ideas arrive when we make room for them.”</blockquote></div></aside></main>
  )
}
