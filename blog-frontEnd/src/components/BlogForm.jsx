import { useState } from 'react'
import { LoaderCircle, Save } from 'lucide-react'
import ErrorMessage from './ErrorMessage'

export default function BlogForm({ initialValues, submitLabel = 'Publish story', onSubmit }) {
  const [title, setTitle] = useState(initialValues?.title || '')
  const [content, setContent] = useState(initialValues?.content || '')
  const [isPublished, setIsPublished] = useState(initialValues?.is_published ?? true)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    if (!title.trim() || !content.trim()) {
      setError('Add a title and some story text before saving.')
      return
    }
    setBusy(true)
    setError('')
    try {
      await onSubmit({ title: title.trim(), content: content.trim(), is_published: isPublished })
    } catch (submissionError) {
      setError(submissionError)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="editor-form" onSubmit={handleSubmit}>
      {error && <ErrorMessage message={error} />}
      <label className="field-label" htmlFor="post-title">Story title <span>Required</span></label>
      <input id="post-title" className="text-input title-input" value={title} onChange={(event) => setTitle(event.target.value)} maxLength={200} placeholder="A title that stays with you" required />
      <div className="field-hint"><span>Keep it clear and memorable</span><span>{title.length}/200</span></div>

      <label className="field-label content-label" htmlFor="post-content">Your story <span>Required</span></label>
      <textarea id="post-content" className="text-input content-input" value={content} onChange={(event) => setContent(event.target.value)} rows={15} placeholder="Start with the thought you can’t stop thinking about…" required />
      <div className="field-hint"><span>Write freely. Your paragraphs will be kept.</span><span>{content.trim().split(/\s+/).filter(Boolean).length} words</span></div>

      <label className="publish-toggle">
        <input type="checkbox" checked={isPublished} onChange={(event) => setIsPublished(event.target.checked)} />
        <span className="toggle-visual" aria-hidden="true" />
        <span><strong>Publish this story</strong><small>{isPublished ? 'Visible to every reader' : 'Keep it in your private library'}</small></span>
      </label>
      <div className="form-actions">
        <button className="button button-primary" type="submit" disabled={busy}>{busy ? <LoaderCircle className="spin" size={17} /> : <Save size={16} />}{busy ? 'Saving…' : submitLabel}</button>
        <span className="quiet-note">You can edit or unpublish this anytime.</span>
      </div>
    </form>
  )
}
