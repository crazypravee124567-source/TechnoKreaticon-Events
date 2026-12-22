import { useEffect, useLayoutEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import Lenis from '@studio-freight/lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { Flip } from 'gsap/Flip'

gsap.registerPlugin(ScrollTrigger, SplitText, Flip)

export default function SmoothScroll({ children, locked, reduced }) {
  const instance = useRef(null)
  const { pathname, hash, key } = useLocation()
  const previous = useRef(null)
  useLayoutEffect(() => {
    const mode = window.history.scrollRestoration
    window.history.scrollRestoration = 'manual'
    return () => { window.history.scrollRestoration = mode }
  }, [])

  useLayoutEffect(() => {
    if (reduced) return
    const lenis = new Lenis({ lerp: 0.105, smoothWheel: true, syncTouch: false })
    instance.current = lenis
    const tick = time => lenis.raf(time * 1000)
    lenis.on('scroll', ScrollTrigger.update)
    gsap.ticker.add(tick)
    return () => {
      gsap.ticker.remove(tick)
      lenis.destroy()
      instance.current = null
    }
  }, [reduced])

  useLayoutEffect(() => {
    const samePage = previous.current === pathname
    previous.current = pathname
    if (samePage && pathname !== '/') return
    const anchor = hash === '#highlights' ? 'agenda' : hash === '#campus' ? 'venue' : hash.slice(1)
    const target = document.getElementById(anchor || 'home')
    const scroll = () => {
      const header = document.querySelector('.topbar').offsetHeight
      const top = target ? Math.max(0, target.getBoundingClientRect().top + window.scrollY - header) : 0
      instance.current?.resize()
      if (instance.current) instance.current.scrollTo(top, { immediate: !samePage, force: true,
        duration: 0.95, easing: t => 1 - Math.pow(1 - t, 4) })
      else window.scrollTo(0, top)
      if (hash) target?.focus({ preventScroll: true })
    }
    let cancelled = false
    const id = requestAnimationFrame(() => {
      ScrollTrigger.refresh()
      scroll()
      if (!samePage && hash && document.fonts.status === 'loading') {
        document.fonts.ready.then(() => { if (!cancelled) scroll() })
      }
    })
    return () => { cancelled = true; cancelAnimationFrame(id) }
  }, [pathname, hash, key, reduced])

  useEffect(() => {
    document.documentElement.classList.toggle('locked', locked)
    if (locked) instance.current?.stop()
    else instance.current?.start()
    return () => document.documentElement.classList.remove('locked')
  }, [locked, reduced])

  return children
}
