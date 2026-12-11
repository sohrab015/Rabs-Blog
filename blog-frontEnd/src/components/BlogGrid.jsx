import { BookOpenText } from 'lucide-react'
import BlogCard from './BlogCard'

export default function BlogGrid({ posts, emptyTitle = 'The page is still blank', emptyText = 'When there are stories to read, you’ll find them here.' }) {
  if (!posts.length) {
    return <div className="empty-state"><span className="empty-icon"><BookOpenText size={24} /></span><h3>{emptyTitle}</h3><p>{emptyText}</p></div>
  }
  return <div className="story-grid">{posts.map((post) => <BlogCard key={post.id} post={post} />)}</div>
}
