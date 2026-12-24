import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import Poster from '../hero/Poster'

const World = lazy(() => import('./World'))

function canRender() {
  try {
    const gl = document.createElement('canvas').getContext('webgl2')
    if (!gl) return false
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    return true
  } catch { return false }
}

class SceneBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch() { this.props.onFailure() }
  render() { return this.state.failed ? null : this.props.children }
}

export default function Scene({ route, chapter, reduced, rotation }) {
  const host = useRef(null)
  const input = useRef({ x: 0, y: 0 })
  const [ready, setReady] = useState(false)
  const [inView, setInView] = useState(true)
  const [failed, setFailed] = useState(false)
  const [supported, setSupported] = useState(null)
  const onReady = useCallback(() => setReady(true), [])
  const onFailure = useCallback(() => setFailed(true), [])
  const home = route === '/'
  const active = home || route === '/contact'
  useEffect(() => {
    if (!active || reduced) return
    if (supported === null) setSupported(canRender())
    const pointer = e => {
      input.current.x = e.clientX / window.innerWidth * 2 - 1
      input.current.y = e.clientY / window.innerHeight * 2 - 1
    }
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting))
    observer.observe(host.current)
    window.addEventListener('pointermove', pointer, { passive: true })
    return () => {
      observer.disconnect()
      window.removeEventListener('pointermove', pointer)
    }
  }, [active, reduced, supported])
  const withCanvas = !failed && !reduced && supported
  return <div ref={host} aria-hidden="true" className={'scene-host ' + (home ? 'scene-home' : 'scene-contact')} hidden={!active}>
    {home && <img className="scene-home-bg" src="/media/ppg-college.avif" alt="" fetchPriority="high" />}
    {(!withCanvas || !ready) && home && <Poster chapter={chapter} reduced={reduced} />}
    {(!withCanvas || !ready) && !home && active && <div className="globe-backup" style={{ transform: 'rotate(' + rotation + 'deg)' }} />}
    {withCanvas && <SceneBoundary onFailure={onFailure}>
      <Suspense fallback={null}>
        <World {...{ home, chapter, input, onReady, onFailure, rotation }} active={active && inView} />
      </Suspense>
    </SceneBoundary>}
  </div>
}
