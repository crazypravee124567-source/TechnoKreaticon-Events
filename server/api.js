import { events } from '../lib/summit.js'

const selections = new Set(['summit', ...events.map(item => item.id)])
const reply = (status, message) => Response.json({ message }, { status, headers: { 'Cache-Control': 'no-store' } })
const clean = value => typeof value === 'string' ? value.trim() : ''
const sameSite = request => {
  const site = request.headers.get('Sec-Fetch-Site')
  return !site || site === 'same-origin' || site === 'none'
}

export async function handleApi(request, db) {
  const path = new URL(request.url).pathname
  if (!['/api/register', '/api/contact'].includes(path)) return reply(404, 'Unknown request.')
  if (request.method !== 'POST') return reply(405, 'Submit this form using POST.')
  if (!sameSite(request)) return reply(403, 'Please submit from the summit website.')
  if (request.headers.get('content-type')?.split(';')[0] !== 'application/json') return reply(415, 'JSON required.')
  if (Number(request.headers.get('content-length')) > 16384) return reply(413, 'Message too long.')
  let fields
  try {
    const reader = request.body.getReader()
    const decoder = new TextDecoder()
    let raw = '', size = 0
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      size += value.length
      if (size > 16384) { await reader.cancel(); return reply(413, 'Message too long.') }
      raw += decoder.decode(value, { stream: true })
    }
    fields = JSON.parse(raw + decoder.decode())
  } catch {
    return reply(400, 'Could not read your submission.')
  }
  if (!fields || typeof fields !== 'object' || fields.website) return reply(400, 'Invalid submission.')
  const name = clean(fields.name)
  const email = clean(fields.email).toLowerCase()
  if (name.length < 2 || name.length > 80 || /[\r\n]/.test(name)) return reply(422, 'Enter your name (2–80 characters).')
  if (email.length > 254 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return reply(422, 'Enter a valid email address.')
  const now = Date.now()
  try {
    if (path === '/api/register') {
      if (!selections.has(fields.event)) return reply(422, 'Select a valid session.')
      await db.prepare('INSERT INTO registrations(id,event,name,email,created_at) VALUES(?,?,?,?,?) ON CONFLICT(event,email) DO NOTHING')
        .bind(crypto.randomUUID(), fields.event, name, email, now).run()
      return reply(200, 'Your interest is registered.')
    }
    const message = clean(fields.message)
    if (!['general', 'sponsorship'].includes(fields.kind)) return reply(422, 'Select an inquiry type.')
    if (message.length < 10 || message.length > 2000) return reply(422, 'Write a message of 10–2,000 characters.')
    const result = await db.prepare(`INSERT INTO inquiries(id,name,email,kind,message,created_at)
      SELECT ?,?,?,?,?,? WHERE (SELECT count(*) FROM inquiries WHERE email = ? AND created_at > ?) < 5`)
      .bind(crypto.randomUUID(), name, email, fields.kind, message, now, email, now - 3600000).run()
    if (result.meta.changes === 0) return reply(429, 'Too many messages. Please try again in an hour.')
    return reply(201, 'Your message has been received.')
  } catch {
    return reply(503, 'We could not save your submission. Please try again.')
  }
}
