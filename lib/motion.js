import { useEffect, useState, useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { SplitText } from 'gsap/SplitText'

export const motionQuery = '(prefers-reduced-motion: reduce)'
export function useReducedMotion() {
  const [reduce, setReduce] = useState(() => matchMedia(motionQuery).matches)
  useEffect(() => {
    const mq = matchMedia(motionQuery)
    const change = () => setReduce(mq.matches)
    mq.addEventListener('change', change)
    return () => mq.removeEventListener('change', change)
  }, [])
  return reduce
}

export function useReveal() {
  const root = useRef(null)
  const reduced = useReducedMotion()
  useLayoutEffect(() => {
    if (reduced) return
    const ctx = gsap.context(() => {
      gsap.utils.toArray('[data-reveal]').forEach(el => {
        gsap.from(el, { y: 32, opacity: 0, duration: 0.65, ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 94%', once: true }, clearProps: 'transform,opacity' })
      })
      gsap.utils.toArray('[data-split]').forEach(el => {
        const split = SplitText.create(el, { type: 'words', aria: 'auto' })
        gsap.from(split.words, { yPercent: 30, opacity: 0.18, stagger: 0.045,
          scrollTrigger: { trigger: el, start: 'top 90%', end: 'bottom 60%', scrub: 0.45 } })
      })
    }, root)
    return () => ctx.revert()
  }, [reduced])
  return root
}

export function tilt(event) {
  if (event.pointerType !== 'mouse' || matchMedia(motionQuery).matches) return
  const el = event.currentTarget
  const box = el.getBoundingClientRect()
  const x = (event.clientX - box.left) / box.width - 0.5
  const y = (event.clientY - box.top) / box.height - 0.5
  gsap.to(el, { rotateY: x * 12, rotateX: -y * 12, transformPerspective: 850, duration: 0.3, overwrite: true })
}
export function resetTilt(event) {
  gsap.to(event.currentTarget, { rotateY: 0, rotateX: 0, duration: 0.5, overwrite: true, clearProps: 'transform' })
}
