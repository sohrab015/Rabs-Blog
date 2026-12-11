import { ArrowUpRight, BookOpen } from 'lucide-react'
import { Link } from 'react-router-dom'

const currentYear = new Date().getFullYear()

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div>
          <Link className="brand footer-brand" to="/"><span className="brand-mark"><BookOpen size={18} /></span>fieldnotes<span className="brand-period">.</span></Link>
          <p>A little room for big ideas.</p>
        </div>
        <div className="footer-right"><span>Independent writing for curious minds.</span><Link to="/register">Add your voice <ArrowUpRight size={14} /></Link></div>
      </div>
      <div className="footer-bottom"><span>© {currentYear} Fieldnotes Journal</span><span>Made for the curious.</span></div>
    </footer>
  )
}
