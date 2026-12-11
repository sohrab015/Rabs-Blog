import { useCallback, useEffect, useState } from 'react'
import { ArrowRight, FilePlus2, Pencil, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { deletePost, getPosts } from '../api/posts'
import { getApiError } from '../api/axios'
import BlogGrid from '../components/BlogGrid'
import ConfirmDialog from '../components/ConfirmDialog'
import ErrorMessage from '../components/ErrorMessage'
import Loading from '../components/Loading'
import { coverFor, formatDate } from '../utils/presentation'
import useAuth from '../hooks/useAuth'
import useToast from '../hooks/useToast'

export default function Dashboard() {
  const { user } = useAuth()
  const { notify } = useToast()
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [toDelete, setToDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const fetchPosts = useCallback(async () => {
    const { data } = await getPosts()
    const allPosts = Array.isArray(data) ? data : []
    return allPosts.filter((post) => post.author === user?.username)
  }, [user?.username])

  useEffect(() => {
    let active = true
    fetchPosts()
      .then((items) => { if (active) setPosts(items) })
      .catch((requestError) => { if (active) setError(getApiError(requestError)) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [fetchPosts])

  async function retryPosts() {
    setLoading(true)
    setError('')
    try {
      setPosts(await fetchPosts())
    } catch (requestError) {
      setError(getApiError(requestError))
    } finally {
      setLoading(false)
    }
  }

  async function confirmDelete() {
    if (!toDelete) return
    setDeleting(true)
    try {
      await deletePost(toDelete.id)
      setPosts((current) => current.filter((post) => post.id !== toDelete.id))
      notify('Story removed from your library.')
      setToDelete(null)
    } catch (requestError) {
      notify(getApiError(requestError), 'error')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <main className="dashboard-page"><header className="dashboard-heading"><div><span className="section-kicker">Your quiet corner</span><h1>Hello, {user?.username}.<br /><em>What are you thinking?</em></h1></div><Link className="button button-primary" to="/posts/new"><FilePlus2 size={16} /> Write a story</Link></header>
      <section className="profile-strip"><span className="avatar avatar-large">{user?.username?.slice(0, 1).toUpperCase()}</span><div><strong>{user?.username}</strong><span>{user?.email || 'Fieldnotes contributor'}</span></div><span className="profile-count">{posts.length} {posts.length === 1 ? 'story' : 'stories'} in your library</span></section>
      <section className="library-section"><div className="section-title-row"><div><span className="section-kicker">The things you’ve made</span><h2>Your library</h2></div><Link className="inline-link" to="/">Browse the journal <ArrowRight size={15} /></Link></div>
        {loading ? <Loading label="Opening your library" /> : error ? <ErrorMessage message={error} onRetry={retryPosts} /> : posts.length ? <div className="library-list">{posts.map((post) => <article className="library-row" key={post.id}><Link className="library-cover" to={`/post/${post.id}`}><img src={coverFor(post.id)} alt="" /></Link><div className="library-info"><span className={`status-pill ${post.is_published ? 'status-live' : 'status-draft'}`}><i />{post.is_published ? 'Published' : 'Draft'}</span><h3><Link to={`/post/${post.id}`}>{post.title}</Link></h3><span className="library-date">Updated {formatDate(post.updated_at)}</span></div><div className="library-actions"><Link to={`/posts/${post.id}/edit`} aria-label={`Edit ${post.title}`} title="Edit story"><Pencil size={17} /></Link><button type="button" onClick={() => setToDelete(post)} aria-label={`Delete ${post.title}`} title="Delete story"><Trash2 size={17} /></button></div></article>)}</div> : <BlogGrid posts={[]} emptyTitle="Your next story starts here" emptyText="A thought, a moment, a small discovery. Give it a place to live." />}
      </section>
      {toDelete && <ConfirmDialog title="Remove this story?" message={`“${toDelete.title}” will be permanently deleted from the journal.`} busy={deleting} onCancel={() => setToDelete(null)} onConfirm={confirmDelete} />}
    </main>
  )
}
