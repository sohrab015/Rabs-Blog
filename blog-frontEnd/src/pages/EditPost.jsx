import { useEffect, useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { getPost, updatePost } from '../api/posts'
import { getApiError } from '../api/axios'
import BlogForm from '../components/BlogForm'
import ErrorMessage from '../components/ErrorMessage'
import Loading from '../components/Loading'
import useAuth from '../hooks/useAuth'
import useToast from '../hooks/useToast'

export default function EditPost() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const { notify } = useToast()
  const [post, setPost] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    getPost(id)
      .then(({ data }) => { if (active) setPost(data) })
      .catch((requestError) => { if (active) setError(getApiError(requestError)) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [id])

  if (loading) return <main className="editor-page"><Loading label="Loading your draft" /></main>
  if (post && user && post.author !== user.username) return <Navigate to={`/post/${id}`} replace />
  if (error) return <main className="editor-page"><ErrorMessage message={error} /><Link className="back-link" to="/dashboard"><ArrowLeft size={15} /> Back to your library</Link></main>

  async function savePost(values) {
    try {
      await updatePost(id, values)
      notify('Your changes are saved.')
      navigate(`/post/${id}`)
    } catch (requestError) {
      throw getApiError(requestError)
    }
  }

  return <main className="editor-page"><Link className="back-link" to={`/post/${id}`}><ArrowLeft size={15} /> Back to story</Link><header className="editor-heading"><span className="section-kicker">Revisit your words</span><h1>A story is<br /><em>always becoming.</em></h1><p>Make the changes that feel right. Your voice is yours to shape.</p></header>{post && <BlogForm key={post.id} initialValues={post} submitLabel="Save changes" onSubmit={savePost} />}</main>
}
