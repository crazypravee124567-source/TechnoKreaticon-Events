import { createRoot } from 'react-dom/client'
import { useEffect, useState } from 'react'
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { Header, Footer } from '../components/layout/Chrome'
import { Cursor } from '../components/layout/Controls'
import SmoothScroll from '../components/layout/SmoothScroll'
import Scene from '../components/canvas/Scene'
import HackathonAgenda from '../components/hero/HackathonAgenda'
import CountdownTimer from '../components/ui/CountdownTimer'
import EventGallery from '../components/ui/EventGallery'
import { Registration } from '../components/ui/Forms'
import { useReducedMotion } from '../lib/motion'
import { eventName } from '../lib/summit'
import Landing from './page'
import About from './about/page'
import Contact, { Venue } from './contact/page'
import FAQs from './faqs/page'
import Events from './events/page'
import './style.css'

const titles = { '/': 'Home', '/about': 'About', '/events': 'Events & workshops', '/contact': 'Contact', '/venue': 'Venue', '/agenda': 'Agenda', '/home': 'Home', '/faqs': 'FAQs' }
function App() {
  const { pathname, hash } = useLocation()
  const route = pathname.replace(/\/$/, '') || '/'
  const reduced = useReducedMotion()
  const [chapter, change] = useState(0)
  const [selection, register] = useState(null)
  useEffect(() => {
    const section = route === '/' && hash ? titles['/' + hash.slice(1)] : null
    document.title = (section || titles[route] || 'Page not found') + ' | ' + eventName
  }, [route, hash])
  useEffect(() => {
    if (route !== '/') change(0)
    register(null)
  }, [route])
  return <SmoothScroll reduced={reduced} locked={!!selection}>
    <a href="#main" className="skip-link">Skip to content</a>
    <Header register={register} />
    <main id="main">
      <Routes>
        <Route path="/" element={<>
          <div id="home" tabIndex={-1} data-section>
            <Scene {...{ route, chapter, reduced }} />
            <Landing {...{ chapter, change, register, reduced }} />
          </div>
          <CountdownTimer reduced={reduced} />
          <About />
          <EventGallery />
          <HackathonAgenda reduced={reduced} register={register} />
          <Venue />
          <FAQs reduced={reduced} />
          <Contact reduced={reduced} />
        </>} />
        <Route path="/events" element={<Events {...{ register, reduced }} />} />
        {['about', 'agenda', 'venue', 'faqs', 'contact', 'home'].map(id =>
          <Route key={id} path={'/' + id} element={<Navigate replace to={'/#' + (hash === '#campus' ? 'venue' : id)} />} />)}
        <Route path="*" element={<div className="wrap page"><h1 className="display">Page not found</h1>
          <Link to="/" className="btn">Back to home</Link></div>} />
      </Routes>
    </main>
    <Footer />
    <Cursor reduced={reduced} />
    {selection && <Registration event={selection} close={() => register(null)} />}
  </SmoothScroll>
}

createRoot(document.getElementById('root')).render(<BrowserRouter><App /></BrowserRouter>)
