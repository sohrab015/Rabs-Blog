import { useState } from 'react'
import { ArrowRight, BookOpen, LoaderCircle, LockKeyhole, Mail, UserRound } from 'lucide-react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { register } from '../api/auth'
import { getApiError } from '../api/axios'
import ErrorMessage from '../components/ErrorMessage'
import useAuth from '../hooks/useAuth'

export default function Register() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ username: '', email: '', password: '', confirmation: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  if (user) return <Navigate to="/dashboard" replace />

  function change(field) { return (event) => setForm((current) => ({ ...current, [field]: event.target.value })) }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    if (form.password !== form.confirmation) { setError('Your passwords do not match.'); return }
    if (form.password.length < 8) { setError('Use a password with at least 8 characters.'); return }
    setBusy(true)
    try {
      await register({ username: form.username.trim(), email: form.email.trim(), password: form.password })
      navigate('/login', { replace: true, state: { registered: true } })
    } catch (requestError) {
      setError(getApiError(requestError))
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="auth-page register-page"><aside className="auth-aside"><img src="https://images.unsplash.com/photo-1455390582262-044c52a2d6b4?auto=format&fit=crop&w=1200&q=85" alt="A notebook open beside a cup of coffee" /><div className="auth-aside-quote"><span>A PLACE TO BEGIN</span><blockquote>“There is no such thing as an ordinary thought, once you give it words.”</blockquote></div></aside><section className="auth-card"><Link className="auth-mark" to="/"><BookOpen size={21} /></Link><span className="section-kicker">Make yourself at home</span><h1>Every voice<br /><em>adds a page.</em></h1><p className="auth-intro">Create an account to save your place and share a story of your own.</p>
      <form className="auth-form" onSubmit={handleSubmit}>{error && <ErrorMessage message={error} />}<label className="field-label" htmlFor="register-username">Username</label><div className="input-icon-wrap"><UserRound size={17} /><input id="register-username" className="text-input" autoComplete="username" value={form.username} onChange={change('username')} required /></div><label className="field-label" htmlFor="register-email">Email address</label><div className="input-icon-wrap"><Mail size={17} /><input id="register-email" className="text-input" type="email" autoComplete="email" value={form.email} onChange={change('email')} required /></div><label className="field-label" htmlFor="register-password">Password</label><div className="input-icon-wrap"><LockKeyhole size={17} /><input id="register-password" className="text-input" type="password" autoComplete="new-password" minLength={8} value={form.password} onChange={change('password')} required /></div><label className="field-label" htmlFor="register-confirmation">Confirm password</label><div className="input-icon-wrap"><LockKeyhole size={17} /><input id="register-confirmation" className="text-input" type="password" autoComplete="new-password" minLength={8} value={form.confirmation} onChange={change('confirmation')} required /></div><button className="button button-primary auth-submit" disabled={busy}>{busy ? <LoaderCircle className="spin" size={17} /> : null}{busy ? 'Creating account…' : 'Create account'} {!busy && <ArrowRight size={16} />}</button></form>
      <p className="auth-switch">Already have a place here? <Link to="/login">Sign in <ArrowRight size={14} /></Link></p>
    </section></main>
  )
}
