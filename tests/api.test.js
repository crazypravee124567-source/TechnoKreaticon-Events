import { test } from 'node:test'
import assert from 'node:assert/strict'
import { handleApi } from '../server/api.js'
import { localDatabase } from '../server/development.js'
import worker from '../server/index.js'
import { events } from '../lib/summit.js'

const contact = { name: 'Test Attendee', email: 'test@example.org', kind: 'sponsorship', message: 'Is there space for a booth?' }
const submit = (db, action, data, headers) => handleApi(new Request('http://localhost/api/' + action, {
  method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(data),
}), db)

test('registrations are unique per session and normalised email', async t => {
  const db = await localDatabase()
  t.after(() => db.db.close())
  for (const event of ['summit', ...events.map(e => e.id)]) {
    const response = await submit(db, 'register', { ...contact, event })
    assert.equal(response.status, 200)
    await submit(db, 'register', { ...contact, event, email: 'TEST@EXAMPLE.ORG' })
  }
  assert.equal(db.db.prepare('SELECT count(*) n FROM registrations').get().n, events.length + 1)
})

test('invalid or cross-site submissions never persist', async t => {
  const db = await localDatabase()
  t.after(() => db.db.close())
  for (const field of [{ email: 'no' }, { name: ' ' }, { message: 'short' }, { kind: 'guest' }]) {
    assert.equal((await submit(db, 'contact', { ...contact, ...field })).status, 422)
  }
  assert.equal((await submit(db, 'register', { ...contact, event: 'bad' })).status, 422)
  assert.equal((await submit(db, 'contact', contact, { 'Sec-Fetch-Site': 'cross-site' })).status, 403)
  assert.equal((await submit(db, 'contact', { ...contact, message: 'x'.repeat(17000) })).status, 413)
  assert.equal(db.db.prepare('SELECT count(*) n FROM inquiries').get().n, 0)
})
test('contact stores the correct inquiry type and applies the sending limit', async t => {
  const db = await localDatabase()
  t.after(() => db.db.close())
  for (let i = 0; i < 5; i++) assert.equal((await submit(db, 'contact', contact)).status, 201)
  assert.equal(db.db.prepare('SELECT kind FROM inquiries LIMIT 1').get().kind, 'sponsorship')
  assert.equal((await submit(db, 'contact', contact)).status, 429)
})
test('API refuses reads and returns errors instead of false success', async () => {
  const req = new Request('http://localhost/api/register')
  assert.equal((await worker.fetch(req, {})).status, 405)
  assert.equal((await submit(undefined, 'contact', contact)).status, 503)
})
