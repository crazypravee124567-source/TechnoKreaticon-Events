import { useState, useRef, useLayoutEffect } from 'react'
import { Link } from 'react-router-dom'
import { Search, Plus, X } from 'lucide-react'
import { gsap } from 'gsap'
import { faqs, faqCategories } from '../../lib/summit'

function Answer({ item, id, reduced }) {
  const [open, setOpen] = useState(false)
  const panel = useRef(null)
  useLayoutEffect(() => {
    const el = panel.current
    if (reduced) { el.style.height = open ? 'auto' : '0px'; return }
    const tween = gsap.to(el, { height: open ? 'auto' : 0, duration: open ? 0.5 : 0.28,
      ease: open ? 'back.out(1.12)' : 'power2.inOut', overwrite: true })
    return () => tween.kill()
  }, [open, reduced])
  return <article className="question">
    <h3><button onClick={() => setOpen(!open)} aria-expanded={open} aria-controls={id}>
      {item[1]}<Plus size={24} /></button></h3>
    <div ref={panel} id={id} aria-hidden={!open}><p>{item[2]}</p></div>
  </article>
}

export default function FAQs({ reduced }) {
  const [category, select] = useState('All')
  const [search, change] = useState('')
  const matches = faqs.filter(item => (category === 'All' || item[0] === category) &&
    search.toLowerCase().trim().split(/\s+/).every(word => item.join(' ').toLowerCase().includes(word)))
  return <div id="faqs" data-section tabIndex={-1} className="wrap page faq">
    <div className="page-heading">
      <span className="eyebrow">Summit guide</span>
      <h2 className="display">FAQs<span>.</span></h2>
    </div>
    <div className="search">
      <Search size={22} /><input type="search" value={search} aria-label="Search frequently asked questions"
        placeholder="Search questions" onChange={e => change(e.target.value)} />
      {search && <button onClick={() => change('')} aria-label="Clear search"><X size={20} /></button>}
    </div>
    <div className="filter-row" role="group" aria-label="FAQ category">
      {['All', ...faqCategories].map(label => <button key={label} onClick={() => select(label)}
        aria-pressed={category === label}>{label}</button>)}
    </div>
    <span className="sr-only" role="status">{matches.length} matching questions</span>
    {matches.map(item => <Answer key={item[1]} id={'answer-' + faqs.indexOf(item)} {...{ item, reduced }} />)}
    {!matches.length && <div className="no-results"><p>No questions match your search.</p>
      <button className="btn btn-outline" onClick={() => { select('All'); change('') }}>Clear filters</button></div>}
    <div className="faq-help"><h3>Still have a question?</h3><Link className="btn" to="/#contact">Contact us</Link></div>
  </div>
}
