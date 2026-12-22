import { useLayoutEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { ArrowDown, Mouse, Ticket, MapPin } from 'lucide-react'
import { gsap } from 'gsap'
import { chapters, dateLabel, edition, eventDate } from '../lib/summit'

function ChapterBar({ chapter, change }) {
  const buttons = useRef([])
  function onKey(e) {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return
    e.preventDefault()
    const next = e.key === 'Home' ? 0 : e.key === 'End' ? chapters.length - 1 :
      (chapter + (e.key === 'ArrowRight' ? 1 : -1) + chapters.length) % chapters.length
    change(next)
    buttons.current[next].focus()
  }
  return <div className="chapter-bar">
    <div className="chapters" role="tablist" aria-label="Summit chapters" onKeyDown={onKey}>
      {chapters.map(({ label }, i) =>
        <button key={label} ref={el => { buttons.current[i] = el }} role="tab"
          id={'tab-' + i} tabIndex={i === chapter ? 0 : -1} aria-selected={i === chapter}
          aria-controls="chapter" onClick={() => change(i)}>
          <span className="chapter-index">0{i + 1}</span><span>{label}</span>
        </button>)}
    </div>
    <Link className="scroll-link" to="/#about"><Mouse size={20} strokeWidth={1.6} />Scroll to explore</Link>
  </div>
}

export default function Landing({ chapter, change, register, reduced }) {
  const copy = useRef(null)
  const data = chapters[chapter]
  useLayoutEffect(() => {
    if (reduced) return
    const ctx = gsap.context(() => {
      gsap.from('.headline-line', { yPercent: 58, opacity: 0.15, duration: 0.65, ease: 'power4.out', stagger: 0.064 })
      gsap.from('.hero-detail', { opacity: 0, y: 12, duration: 0.55, ease: 'power2.out', delay: 0.13 })
      gsap.to(copy.current, { yPercent: -20, ease: 'none', scrollTrigger: {
        trigger: copy.current.parentElement, start: 'top top', end: 'bottom top', scrub: true,
      } })
    }, copy)
    return () => ctx.revert()
  }, [chapter, reduced])
  return <>
    <section className={'hero chapter-' + chapter} id="chapter" role="tabpanel" aria-labelledby={'tab-' + chapter}>
      <div className="hero-copy" ref={copy} aria-live="polite">
        <div className="eyebrow hero-detail">
          <span>{data.eyebrow}</span>
          {data.showDate && <time dateTime={eventDate}>{dateLabel}</time>}
        </div>
        <h1 aria-label={data.lines.join(' ') + (chapter ? '' : ' ' + edition)}>
          {data.lines.map((line, i) => <span className="line-clip" key={line}>
            <span className="headline-line">{line}{!chapter && i === 0 && <sup aria-hidden="true">{edition}</sup>}</span>
          </span>)}
        </h1>
        <div className="hero-detail">
          <p className="hero-description">{data.description}</p>
          <p className="compact-label">{data.compact || data.description}</p>
          {chapter === 0 ? <>
            <Link className="btn" to="/#agenda"><ArrowDown size={18} />View agenda</Link>
            <Link className="agenda-link" to="/events">Explore events</Link>
          </> : chapter === 2 ?
            <Link className="btn" to="/#venue"><MapPin size={18} />View venue</Link> :
            <>
              <button className="btn" onClick={() => register('campus-ai')}><Ticket size={18} />Register interest</button>
              <Link className="agenda-link" to="/#agenda">View agenda</Link>
            </>}
        </div>
      </div>
      <div className="reticle reticle-one" aria-hidden="true" />
      <div className="reticle reticle-two" aria-hidden="true" />
    </section>
    <ChapterBar chapter={chapter} change={change} />
  </>
}
