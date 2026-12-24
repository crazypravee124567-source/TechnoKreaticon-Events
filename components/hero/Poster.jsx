import { useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { chapters } from '../../lib/summit'
import { tileLayout, subjectBox } from './composition'

export default function Poster({ chapter, reduced }) {
  const stage = useRef(null)
  const subject = useRef(null)
  const [width, setWidth] = useState(window.innerWidth)
  const subjectImage = chapters[chapter].image
  useLayoutEffect(() => {
    const update = () => {
      if (!subject.current) return
      const { width, height } = stage.current.getBoundingClientRect()
      setWidth(width)
      const box = subjectBox(width, height, chapter)
      Object.assign(subject.current.style, { width: box.width + 'px', height: box.height + 'px',
        left: box.x - box.width / 2 + 'px', top: box.y - box.height / 2 + 'px' })
    }
    update()
    const resize = new ResizeObserver(update)
    resize.observe(stage.current)
    return () => resize.disconnect()
  }, [chapter, subjectImage])
  useLayoutEffect(() => {
    if (reduced) return
    const el = stage.current
    const ctx = gsap.context(() => {
      gsap.set('.poster-tile', { x: 0, y: 0, xPercent: -50, yPercent: -50 })
      gsap.to('.poster-tile', { y: 6, duration: 2, stagger: .24, repeat: -1, yoyo: true, ease: 'sine.inOut' })
      gsap.to(el, { scale: 1.42, transformOrigin: '65% 70%', ease: 'none',
        scrollTrigger: { trigger: el.parentElement, start: 'top top', end: 'bottom top', scrub: true } })
    }, el)
    const move = e => {
      const factor = e.clientX / window.innerWidth - 0.5
      if (subject.current) gsap.to(subject.current, { x: factor * 14, rotationY: factor * 5, transformPerspective: 1100, duration: 0.7, overwrite: 'auto' })
      gsap.to(el.querySelectorAll('.poster-tile'), { x: i => factor * (i % 2 ? -16 : 16), duration: 0.8, overwrite: 'auto' })
    }
    window.addEventListener('pointermove', move)
    const portrait = subject.current
    return () => {
      gsap.killTweensOf([portrait, ...el.querySelectorAll('.poster-tile')].filter(Boolean))
      ctx.revert()
      window.removeEventListener('pointermove', move)
    }
  }, [reduced, width])
  return <div ref={stage} className="poster" aria-hidden="true">
    {tileLayout(width).map(tile => <img key={tile.name} alt="" className="poster-tile"
      src={'/media/' + tile.name + '.webp'} style={{ left: tile.x * 100 + '%', top: tile.y * 100 + '%',
        width: tile.w * 100 + '%', opacity: tile.z < -180 ? .53 : 1, transform: 'translate(-50%,-50%) rotate(' + tile.angle + 'deg)' }} />)}
    {subjectImage && <img ref={subject} alt="" className="poster-subject" fetchPriority="high" src={'/media/' + subjectImage + '.webp'} />}
  </div>
}
