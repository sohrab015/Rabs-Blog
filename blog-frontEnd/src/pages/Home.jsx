import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ArrowDown, ArrowRight, ArrowUpRight, Search, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { getPosts } from '../api/posts'
import { getApiError } from '../api/axios'
import { coverFor, formatDate } from '../utils/presentation'
import BlogGrid from '../components/BlogGrid'
import ErrorMessage from '../components/ErrorMessage'
import Loading from '../components/Loading'
import useAuth from '../hooks/useAuth'

export default function Home() {
  const [posts, setPosts] = useState([])
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const searchInput = useRef(null)
  const { user } = useAuth()

  const fetchPosts = useCallback(async () => {
    const { data } = await getPosts()
    return Array.isArray(data) ? data.filter((post) => post.is_published) : []
  }, [])

  useEffect(() => {
    let active = true
    fetchPosts()
      .then((items) => { if (active) setPosts(items) })
      .catch((requestError) => { if (active) setError(getApiError(requestError)) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [fetchPosts])

  useEffect(() => {
    function focusSearch(event) {
      const target = event.target
      const typing = target instanceof HTMLElement && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))
      if (event.key === '/' && !typing) {
        event.preventDefault()
        searchInput.current?.focus()
      }
      if (event.key === 'Escape' && document.activeElement === searchInput.current) {
        setQuery('')
        searchInput.current.blur()
      }
    }
    window.addEventListener('keydown', focusSearch)
    return () => window.removeEventListener('keydown', focusSearch)
  }, [])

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

  const filteredPosts = useMemo(() => {
    const search = query.trim().toLowerCase()
    if (!search) return posts
    return posts.filter((post) => `${post.title} ${post.content} ${post.author || ''}`.toLowerCase().includes(search))
  }, [posts, query])
  const featured = filteredPosts[0]
  const latest = featured ? filteredPosts.slice(1) : []

  return (
    <>
      <section className="hero-section">
        <div className="hero-art" aria-hidden="true">
          <div className="journal-cover">
            <div className="journal-cover-meta"><span>FIELDNOTES</span><span>VOL. 01</span></div>
            <div className="journal-cover-rule" />
            <p className="journal-cover-title">A little more<br /><em>attention.</em></p>
            <div className="journal-cover-lines"><span /><span /><span /></div>
            <span className="journal-cover-mark">F.</span>
          </div>
        </div>
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-line" /> A journal for curious minds</div>
          <h1>Stories for the<br /><em>in-between</em> moments.</h1>
          <p>Ideas worth sitting with. Notes from people who notice the little things and make something of them.</p>
          <div className="hero-actions"><a className="button button-ink" href="#journal">Explore the journal <ArrowDown size={16} /></a><span className="hero-caption"><Sparkles size={15} /> Thoughtful reads, no noise.</span></div>
        </div>
        <div className="hero-bottom"><span>Take a breath. Find a thought.</span><span>Scroll to explore <ArrowDown size={13} /></span></div>
      </section>

      <main className="page-shell" id="journal">
        <section className="journal-heading">
          <div><div className="eyebrow"><span className="eyebrow-line" /> The journal</div><h2>Good thoughts,<br /><em>well kept.</em></h2></div>
          <div className="journal-aside"><p>A thoughtful corner of the internet for the things we learn, make, and wonder about.</p>{user && <Link className="inline-link" to="/posts/new">Write the next one <ArrowUpRight size={15} /></Link>}</div>
        </section>

        <section className="journal-tools" aria-label="Search stories">
          <div><span className="section-kicker">Notes from our readers</span><span className="result-count">{loading ? '—' : `${filteredPosts.length} ${filteredPosts.length === 1 ? 'story' : 'stories'}`}</span></div>
          <label className="search-box"><Search size={17} /><input ref={searchInput} value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search stories" aria-label="Search stories" /><kbd>/</kbd></label>
        </section>

        {loading ? <Loading /> : error ? <ErrorMessage message={error} onRetry={retryPosts} /> : (
          <>
            {featured && <section className="featured-wrap"><div className="section-label"><span>Editor’s pick</span><span className="section-label-rule" /></div><FeaturedStory post={featured} /></section>}
            <section className="latest-wrap">
              <div className="section-title-row"><div><span className="section-kicker">Freshly written</span><h2>Latest stories</h2></div><span className="section-side-note">Ideas travel better when shared.</span></div>
              <BlogGrid posts={latest} emptyTitle={query ? 'No stories found' : 'A quiet page, for now'} emptyText={query ? 'Try another word or phrase.' : 'Be the first to put a thought into words.'} />
            </section>
          </>
        )}

        <section className="invitation-band">
          <div className="invitation-mark"><Sparkles size={20} /></div>
          <div><span className="section-kicker">An open notebook</span><h2>Have a thought<br /><em>worth sharing?</em></h2><p>This journal grows with every voice. Yours belongs here, too.</p></div>
          <Link className="button button-paper" to={user ? '/posts/new' : '/register'}>{user ? 'Write a story' : 'Find your voice'} <ArrowRight size={16} /></Link>
          <div className="band-flower" aria-hidden="true">✳</div>
        </section>
      </main>
    </>
  )
}

function FeaturedStory({ post }) {
  return (
    <article className="featured-story">
      <Link className="featured-image-wrap" to={`/post/${post.id}`}><img src={coverFor(post.id)} alt="" /><span className="image-overline">FIELDNOTES / {formatDate(post.created_at)}</span></Link>
      <div className="featured-copy"><span className="feature-tag">A reader’s note <i /></span><h3><Link to={`/post/${post.id}`}>{post.title}</Link></h3><p>{post.content?.replace(/\s+/g, ' ').slice(0, 205) || 'A new thought from the journal.'}{post.content?.length > 205 ? '…' : ''}</p><div className="featured-foot"><span>By {post.author || 'Fieldnotes reader'}</span><Link to={`/post/${post.id}`} aria-label={`Read ${post.title}`}><ArrowUpRight size={20} /></Link></div></div>
    </article>
  )
}
