import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'

export function Sound() {
  const sound = useRef(null)
  const [enabled, setEnabled] = useState(false)
  useEffect(() => {
    if (!enabled) return
    const ding = e => {
      if (e && !e.target.closest('button, a')) return
      const context = sound.current
      const node = context.createOscillator()
      const volume = context.createGain()
      node.frequency.value = e?.target.closest('a') ? 740 : 550
      const now = context.currentTime
      volume.gain.setValueAtTime(0.0001, now)
      volume.gain.exponentialRampToValueAtTime(0.045, now + 0.008)
      volume.gain.exponentialRampToValueAtTime(0.0001, now + 0.15)
      node.connect(volume).connect(context.destination)
      node.start(now)
      node.stop(now + 0.16)
    }
    ding()
    document.addEventListener('click', ding, true)
    return () => document.removeEventListener('click', ding, true)
  }, [enabled])
  useEffect(() => () => { sound.current?.close() }, [])
  if (!window.AudioContext) return null
  return <button className="sound" aria-label={enabled ? 'Mute sound effects' : 'Enable sound effects'}
    aria-pressed={enabled} title={enabled ? 'Sound on' : 'Sound off'} onClick={() => {
      sound.current ??= new AudioContext()
      sound.current.resume()
      setEnabled(!enabled)
    }}>
    {[7, 15, 23, 12, 18, 8].map((n, i) => <i style={{ height: n, animationDelay: -0.12 * i + 's' }} key={i} />)}
  </button>
}

export function Cursor({ reduced }) {
  const dot = useRef(null)
  useEffect(() => {
    if (reduced || !matchMedia('(pointer:fine)').matches) return
    const node = dot.current
    const moveX = gsap.quickTo(node, 'x', { duration: 0.22, ease: 'power3' })
    const moveY = gsap.quickTo(node, 'y', { duration: 0.22, ease: 'power3' })
    const move = e => {
      const magnet = e.target.closest('a,button')
      const bounds = magnet?.getBoundingClientRect()
      const dx = bounds ? (bounds.left + bounds.width / 2 - e.clientX) * 0.24 : 0
      const dy = bounds ? (bounds.top + bounds.height / 2 - e.clientY) * 0.24 : 0
      moveX(e.clientX + dx)
      moveY(e.clientY + dy)
      node.classList.toggle('hovering', !!magnet)
      node.style.opacity = e.target.closest('input, textarea, select') ? 0 : 1
    }
    const hide = () => { node.style.opacity = 0 }
    window.addEventListener('pointermove', move)
    document.addEventListener('pointerleave', hide)
    return () => {
      window.removeEventListener('pointermove', move)
      document.removeEventListener('pointerleave', hide)
      hide()
    }
  }, [reduced])
  return <div className="cursor" aria-hidden ref={dot} />
}
