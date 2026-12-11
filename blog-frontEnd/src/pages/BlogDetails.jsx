import { useEffect, useState } from 'react'
import { ArrowLeft, CalendarDays, Pencil, Trash2 } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { deletePost, getPost, getPosts } from '../api/posts'
import { getApiError } from '../api/axios'
import BlogCard from '../components/BlogCard'
import ConfirmDialog from '../components/ConfirmDialog'
import ErrorMessage from '../components/ErrorMessage'
import Loading from '../components/Loading'
import useAuth from '../hooks/useAuth'
import useToast from '../hooks/useToast'
import { coverFor, formatDate } from '../utils/presentation'

export default function BlogDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { notify } = useToast()
  const [resource, setResource] = useState({ id: null, post: null, related: [], loading: true, error: '' })
  const [confirming, setConfirming] = useState(false)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    let active = true
    Promise.all([getPost(id), getPosts().catch(() => ({ data: [] }))])
      .then(([postResponse, postsResponse]) => {
        if (!active) return
        setResource({
          id,
          post: postResponse.data,
          related: (Array.isArray(postsResponse.data) ? postsResponse.data : []).filter((item) => item.id !== Number(id) && item.is_published).slice(0, 2),
          loading: false,
          error: '',
        })
      })
      .catch((requestError) => { if (active) setResource({ id, post: null, related: [], loading: false, error: getApiError(requestError) }) })
    return () => { active = false }
  }, [id])

  const current = resource.id === id ? resource : { post: null, related: [], loading: true, error: '' }
  const { post, related, loading, error } = current

  const canManage = Boolean(user && post && post.author === user.username)

  async function handleDelete() {
    setDeleting(true)
    try {
      await deletePost(id)
      notify('Your story has been removed.')
      navigate('/dashboard')
    } catch (requestError) {
      notify(getApiError(requestError), 'error')
      setDeleting(false)
      setConfirming(false)
    }
  }

  if (loading) return <main className="page-shell narrow-shell"><Loading label="Opening the story" /></main>
  if (error) return <main className="page-shell narrow-shell"><ErrorMessage message={error} /><Link className="inline-link back-link" to="/"><ArrowLeft size={15} /> Back to the journal</Link></main>
  if (!post) return null

  return (
    <main className="article-page">
      <div className="article-topline"><Link className="back-link" to="/"><ArrowLeft size={15} /> Back to the journal</Link>{canManage && <div className="article-actions"><Link className="button button-outline" to={`/posts/${post.id}/edit`}><Pencil size={15} /> Edit</Link><button className="button button-outline button-delete-outline" onClick={() => setConfirming(true)}><Trash2 size={15} /> Delete</button></div>}</div>
      <article className="article-layout">
        <header className="article-header"><span className="section-kicker"><i className="tiny-leaf" /> A story from the journal</span><h1>{post.title}</h1><div className="article-byline"><span className="avatar avatar-large">{(post.author || 'F').slice(0, 1).toUpperCase()}</span><span className="byline-name">{post.author || 'Fieldnotes reader'}<small>Contributor</small></span><span className="byline-divider" /><span className="byline-date"><CalendarDays size={15} /> {formatDate(post.created_at)}</span>{post.updated_at !== post.created_at && <span className="updated-note">Updated {formatDate(post.updated_at)}</span>}</div></header>
        <div className="article-cover"><img src={coverFor(post.id)} alt="" /><span>A visual note for this story</span></div>
        <div className="article-content-layout"><aside className="article-side-note"><span>FIELDNOTES</span><span>TAKE YOUR TIME</span></aside><div className="article-content">{post.content.split('\n').map((paragraph, index) => paragraph.trim() ? <p key={`${index}-${paragraph.slice(0, 10)}`}>{paragraph}</p> : <br key={`break-${index}`} />)}</div></div>
      </article>
      {related.length > 0 && <section className="related-section"><div className="section-title-row"><div><span className="section-kicker">Stay a little longer</span><h2>More to sit with</h2></div></div><div className="story-grid">{related.map((item) => <BlogCard key={item.id} post={item} />)}</div></section>}
      {confirming && <ConfirmDialog title="Remove this story?" message="This will permanently delete the story from the journal." busy={deleting} onCancel={() => setConfirming(false)} onConfirm={handleDelete} />}
    </main>
  )
}
