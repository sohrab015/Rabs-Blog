import { ArrowLeft } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { createPost } from '../api/posts'
import { getApiError } from '../api/axios'
import BlogForm from '../components/BlogForm'
import useToast from '../hooks/useToast'

export default function CreatePost() {
  const navigate = useNavigate()
  const { notify } = useToast()

  async function savePost(values) {
    try {
      const { data } = await createPost(values)
      notify(values.is_published ? 'Your story is now in the journal.' : 'Your draft is saved to your library.')
      navigate(`/post/${data.id}`)
    } catch (error) {
      throw getApiError(error)
    }
  }

  return <main className="editor-page"><Link className="back-link" to="/dashboard"><ArrowLeft size={15} /> Back to your library</Link><header className="editor-heading"><span className="section-kicker">Your writing desk</span><h1>Put a thought<br /><em>into words.</em></h1><p>Write something true. The rest can find its own way.</p></header><BlogForm submitLabel="Save story" onSubmit={savePost} /></main>
}
