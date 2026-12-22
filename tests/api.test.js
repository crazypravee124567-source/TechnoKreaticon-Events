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

test('individual registration validates fields and persists full profile', async t => {
  const db = await localDatabase()
  t.after(() => db.db.close())
  const payload = {
    event: 'campus-ai',
    registrationType: 'individual',
    name: 'Aarav Sharma',
    email: 'aarav@example.edu',
    mobile: '+91 98765 43210',
    college: 'PPG Institute of Technology',
    department: 'Computer Science',
    yearOfStudy: '3rd Year',
    skills: 'React, Node.js, Python',
    projectIdea: 'AI study planner',
  }
  const res = await submit(db, 'register', payload)
  assert.equal(res.status, 200)
  const body = await res.json()
  assert.equal(body.registrationType, 'individual')
  assert.ok(body.registrationId)
  const row = db.db.prepare('SELECT * FROM registrations WHERE email = ?').get('aarav@example.edu')
  assert.equal(row.college, 'PPG Institute of Technology')
  assert.equal(row.skills, 'React, Node.js, Python')

  assert.equal((await submit(db, 'register', { ...payload, mobile: '123' })).status, 422)
  assert.equal((await submit(db, 'register', { ...payload, skills: '' })).status, 422)
})

test('team registration validates team size, members, and prevents duplicate emails', async t => {
  const db = await localDatabase()
  t.after(() => db.db.close())
  const teamPayload = {
    event: 'campus-ai',
    registrationType: 'team',
    teamName: 'CyberBuilders',
    teamSize: 3,
    college: 'PPG Institute of Technology',
    department: 'AI & DS',
    name: 'Priya Nair',
    email: 'priya@example.edu',
    mobile: '9876543210',
    yearOfStudy: '4th Year',
    members: [
      { name: 'Karan Mehta', email: 'karan@example.edu', mobile: '9876543211', department: 'CSE', yearOfStudy: '3rd Year' },
      { name: 'Divya Raj', email: 'divya@example.edu', mobile: '9876543212', department: 'IT', yearOfStudy: '3rd Year' },
    ],
  }
  const res = await submit(db, 'register', teamPayload)
  assert.equal(res.status, 200)
  const row = db.db.prepare('SELECT * FROM registrations WHERE team_name = ?').get('CyberBuilders')
  assert.equal(row.team_size, 3)
  assert.equal(JSON.parse(row.members_json).length, 2)

  // Reject invalid team sizes
  assert.equal((await submit(db, 'register', { ...teamPayload, teamSize: 1, members: [] })).status, 422)
  assert.equal((await submit(db, 'register', { ...teamPayload, teamSize: 5 })).status, 422)

  // Reject duplicate email (leader vs member)
  assert.equal((await submit(db, 'register', {
    ...teamPayload,
    members: [
      { ...teamPayload.members[0], email: 'PRIYA@EXAMPLE.EDU' },
      teamPayload.members[1],
    ],
  })).status, 422)

  // Reject duplicate email (member vs member)
  assert.equal((await submit(db, 'register', {
    ...teamPayload,
    members: [
      teamPayload.members[0],
      { ...teamPayload.members[1], email: 'karan@example.edu' },
    ],
  })).status, 422)
})
