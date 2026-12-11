import { ArrowUpRight, CalendarDays, UserRound } from 'lucide-react'
import { Link } from 'react-router-dom'
import { coverFor, formatDate } from '../utils/presentation'

export default function BlogCard({ post, featured = false }) {
  const summary = post.content?.replace(/\s+/g, ' ').trim() || 'A fresh note from the Fieldnotes community.'
  return (
    <article className={`story-card ${featured ? 'story-featured' : ''}`}>
      <Link className="story-image-link" to={`/post/${post.id}`} aria-label={`Read ${post.title}`}>
        <img className="story-image" src={coverFor(post.id)} alt="" loading="lazy" />
        <span className="image-arrow"><ArrowUpRight size={18} /></span>
      </Link>
      <div className="story-body">
        <div className="story-meta"><span><CalendarDays size={13} /> {formatDate(post.created_at)}</span><span className="meta-dot" /></div>
        <h3><Link to={`/post/${post.id}`}>{post.title}</Link></h3>
        <p className="story-excerpt">{summary.length > 148 ? `${summary.slice(0, 148).trimEnd()}…` : summary}</p>
        <div className="story-author"><span className="author-icon"><UserRound size={13} /></span><span>{post.author || 'Fieldnotes reader'}</span></div>
      </div>
    </article>
  )
}
