import { useEffect, useRef, useState } from 'react'
import { Check, ChevronDown, X, Ticket, Mail } from 'lucide-react'
import { events, feeLabel, eventName, eventDate, dateLabel, formatLabel } from '../../lib/summit'
import { RegistrationFlow } from './RegistrationFlow'

export function SummitForm({ event, close }) {
  const signup = Boolean(event)
  const [selected, setSelected] = useState(event)
  const [kind, setKind] = useState('general')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  const request = useRef(null)
  const result = useRef(null)
  useEffect(() => () => request.current?.abort(), [])
  useEffect(() => { if (done) result.current?.focus() }, [done])

  async function submit(e) {
    e.preventDefault()
    if (loading) return
    const data = Object.fromEntries(new FormData(e.currentTarget))
    if (!signup) data.kind = kind
    setLoading(true)
    setError('')
    request.current = new AbortController()
    const timer = setTimeout(() => request.current.abort(), 15000)
    try {
      const response = await fetch(signup ? '/api/register' : '/api/contact', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data), signal: request.current.signal,
      })
      const body = await response.json()
      if (!response.ok) setError(body.message || 'Please review your submission.')
      else setDone(true)
    } catch {
      setError('Unable to reach the summit team. Check your connection and try again.')
    } finally {
      clearTimeout(timer)
      setLoading(false)
    }
  }
  if (done) return <div className="result" role="status" tabIndex={-1} ref={result}>
    <Check size={42} className="text-crimson" />
    <h2 id={signup ? 'register-title' : undefined}>{signup ? 'Interest registered' : 'Message received'}</h2>
    <p>{signup ? `Your selection has been saved. Registration costs ${feeLabel} per person. No payment has been taken.` :
      'The organising team can now review your ' + (kind === 'sponsorship' ? 'sponsorship inquiry.' : 'message.')}</p>
    <button className="btn" type="button" onClick={signup ? close : () => setDone(false)}>{signup ? 'Done' : 'Send another message'}</button>
  </div>

  return <form onSubmit={submit} className="summit-form">
    {signup ? <>
      <span className="eyebrow">{eventName}</span>
      <h2 id="register-title">Register interest</h2>
      <div className="fee-summary">
        <span>Registration fee</span>
        <span><strong>{feeLabel}</strong> per person</span>
      </div>
      <p>This form saves your interest. No payment is collected here.</p>
      <label>Interested in
        <span className="select-field"><select name="event" value={selected} onChange={e => setSelected(e.target.value)}>
          <option value="summit">Full summit</option>
          {events.map(item => <option value={item.id} key={item.id}>{item.id === 'campus-ai' ? formatLabel : item.title}</option>)}
        </select><ChevronDown size={18} /></span>
      </label>
      {selected === 'campus-ai' && <p className="registration-date">One round · <time dateTime={eventDate}>{dateLabel}</time></p>}
    </> : <div role="group" className="segmented" aria-label="Inquiry type">
      {['general', 'sponsorship'].map(key => <button type="button" key={key}
        onClick={() => setKind(key)} aria-pressed={kind === key}>
        {key === 'general' ? 'General inquiry' : 'Sponsorship'}</button>)}
    </div>}
    <label>Full name<input name="name" required minLength={2} maxLength={80} autoComplete="name" /></label>
    <label>Email address<input name="email" type="email" pattern=".+@.+[.].+" required maxLength={254} autoComplete="email" /></label>
    <input tabIndex={-1} aria-hidden="true" className="bot-field" name="website" autoComplete="off" />
    {!signup && <label>{kind === 'general' ? 'Message' : 'Tell us about your organisation and proposal'}
      <textarea name="message" minLength={10} maxLength={2000} rows={4} required />
    </label>}
    {error && <div role="alert" className="form-error">{error}</div>}
    <small>We’ll use these details only for your {signup ? 'summit registration' : 'inquiry'}.</small>
    <button className="btn btn-red" type="submit" disabled={loading}>
      {signup ? <Ticket size={19} /> : <Mail size={18} />}
      {loading ? 'Saving…' : signup ? 'Register interest' : 'Send message'}
    </button>
  </form>
}

export function Registration({ event, close }) {
  const dialog = useRef(null)
  useEffect(() => {
    const el = dialog.current
    const trigger = document.activeElement
    el.showModal()
    return () => { el.close(); trigger?.focus({ preventScroll: true }) }
  }, [])
  return <dialog className="registration-dialog" aria-labelledby="register-title" ref={dialog} data-lenis-prevent=""
    onCancel={close} onClick={e => { if (e.target === dialog.current) close() }}>
    <div className="dialog-body">
      <button className="close" aria-label="Close registration" onClick={close}><X size={21} /></button>
      <RegistrationFlow event={event} close={close} />
    </div>
  </dialog>
}
