import { useState } from 'react'
import { ArrowUpRight, BookOpen, Menu, PenLine, UserRound, X } from 'lucide-react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import useAuth from '../hooks/useAuth'
import useToast from '../hooks/useToast'

export default function Navbar() {
  const { user, signOut } = useAuth()
  const { notify } = useToast()
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()

  async function handleSignOut() {
    try {
      await signOut()
      notify('You are signed out.')
      navigate('/')
    } catch {
      notify('Your session was cleared, but the server could not confirm logout.', 'error')
      navigate('/')
    }
    setOpen(false)
  }

  const closeMenu = () => setOpen(false)

  return (
    <header className="site-header">
      <div className="nav-wrap">
        <Link className="brand" to="/" onClick={closeMenu} aria-label="Fieldnotes home">
          <span className="brand-mark"><BookOpen size={19} strokeWidth={1.8} /></span>
          <span>fieldnotes<span className="brand-period">.</span></span>
        </Link>
        <button className="mobile-menu" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? <X /> : <Menu />}
        </button>
        <nav className={`nav-links ${open ? 'is-open' : ''}`} aria-label="Main navigation">
          <NavLink to="/" onClick={closeMenu} end>Journal</NavLink>
          {user ? (
            <>
              <NavLink to="/dashboard" onClick={closeMenu}>My library</NavLink>
              <Link className="nav-cta" to="/posts/new" onClick={closeMenu}><PenLine size={15} /> Write a story</Link>
              <button className="nav-user" onClick={handleSignOut} title={`Sign out ${user.username}`}>
                <span className="avatar">{user.username?.slice(0, 1).toUpperCase()}</span><span>Sign out</span>
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" onClick={closeMenu}><UserRound size={15} /> Sign in</NavLink>
              <Link className="nav-cta" to="/register" onClick={closeMenu}>Join the journal <ArrowUpRight size={15} /></Link>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}
