import { ArrowLeft, Compass } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function NotFound() {
  return <main className="not-found"><span className="not-found-mark"><Compass size={28} /></span><span className="section-kicker">A little off the page</span><h1>That story<br /><em>isn’t here.</em></h1><p>The link may have wandered. Let’s find our way back to the journal.</p><Link className="button button-primary" to="/"><ArrowLeft size={16} /> Return to the journal</Link></main>
}
