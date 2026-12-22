import { events } from '../lib/summit.js'

const selections = new Set(['summit', ...events.map(item => item.id)])
const reply = (status, message, extra) => Response.json({ message, ...extra }, { status, headers: { 'Cache-Control': 'no-store' } })
const clean = value => typeof value === 'string' ? value.trim() : ''
const normalizeMobile = value => clean(value).replace(/[\s\-()]/g, '')
const isValidEmail = email => email.length <= 254 && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)
const isValidMobile = mobile => /^\+?\d{10,15}$/.test(mobile)
const isValidText = (value, min, max) => value.length >= min && value.length <= max && !/[\r\n]/.test(value)
const sameSite = request => {
  const site = request.headers.get('Sec-Fetch-Site')
  return !site || site === 'same-origin' || site === 'none'
}

function validateRegistration(fields) {
  if (!selections.has(fields.event)) return { error: 'Select a valid session.' }
  const name = clean(fields.name)
  const email = clean(fields.email).toLowerCase()
  if (!isValidText(name, 2, 80)) return { error: 'Enter your name (2–80 characters).' }
  if (!isValidEmail(email)) return { error: 'Enter a valid email address.' }

  if (!fields.registrationType) {
    return { data: { event: fields.event, registrationType: 'individual', name, email } }
  }

  if (!['individual', 'team'].includes(fields.registrationType)) {
    return { error: 'Select a valid registration type.' }
  }

  const mobile = normalizeMobile(fields.mobile)
  const college = clean(fields.college)
  const department = clean(fields.department)
  const yearOfStudy = clean(fields.yearOfStudy)

  if (!isValidMobile(mobile)) return { error: 'Enter a valid mobile number (10–15 digits).' }
  if (!isValidText(college, 2, 120)) return { error: 'Enter a valid college name (2–120 characters).' }
  if (!isValidText(department, 2, 80)) return { error: 'Enter a valid department (2–80 characters).' }
  if (!isValidText(yearOfStudy, 2, 40)) return { error: 'Select a valid year of study.' }

  if (fields.registrationType === 'individual') {
    const skills = clean(fields.skills)
    const projectIdea = clean(fields.projectIdea)
    if (skills.length < 2 || skills.length > 300) return { error: 'Enter your technical skills (2–300 characters).' }
    if (projectIdea.length > 1000) return { error: 'Project idea must be 1,000 characters or fewer.' }
    return {
      data: {
        event: fields.event,
        registrationType: 'individual',
        name,
        email,
        mobile,
        college,
        department,
        yearOfStudy,
        skills,
        projectIdea: projectIdea || null,
      },
    }
  }

  const teamName = clean(fields.teamName)
  const teamSize = Number(fields.teamSize)
  if (!isValidText(teamName, 2, 80)) return { error: 'Enter a valid team name (2–80 characters).' }
  if (!Number.isInteger(teamSize) || teamSize < 2 || teamSize > 4) {
    return { error: 'Team size must be between 2 and 4 members.' }
  }
  if (!Array.isArray(fields.members) || fields.members.length !== teamSize - 1) {
    return { error: `Provide details for all ${teamSize - 1} additional team member(s).` }
  }

  const seenEmails = new Set([email])
  const cleanedMembers = []
  for (let i = 0; i < fields.members.length; i++) {
    const rawMember = fields.members[i] || {}
    const memberLabel = `Member ${i + 2}`
    const mName = clean(rawMember.name)
    const mEmail = clean(rawMember.email).toLowerCase()
    const mMobile = normalizeMobile(rawMember.mobile)
    const mDept = clean(rawMember.department)
    const mYear = clean(rawMember.yearOfStudy)

    if (!isValidText(mName, 2, 80)) return { error: `Enter a valid full name for ${memberLabel}.` }
    if (!isValidEmail(mEmail)) return { error: `Enter a valid email address for ${memberLabel}.` }
    if (seenEmails.has(mEmail)) return { error: `Duplicate email address found for ${memberLabel}. Each team member must have a unique email.` }
    seenEmails.add(mEmail)
    if (!isValidMobile(mMobile)) return { error: `Enter a valid mobile number for ${memberLabel}.` }
    if (!isValidText(mDept, 2, 80)) return { error: `Enter a valid department for ${memberLabel}.` }
    if (!isValidText(mYear, 2, 40)) return { error: `Select a valid year of study for ${memberLabel}.` }

    cleanedMembers.push({ name: mName, email: mEmail, mobile: mMobile, department: mDept, yearOfStudy: mYear })
  }

  return {
    data: {
      event: fields.event,
      registrationType: 'team',
      name,
      email,
      mobile,
      college,
      department,
      yearOfStudy,
      teamName,
      teamSize,
      membersJson: JSON.stringify(cleanedMembers),
    },
  }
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
  const now = Date.now()
  try {
    if (path === '/api/register') {
      const validated = validateRegistration(fields)
      if (validated.error) return reply(422, validated.error)
      const d = validated.data
      const id = crypto.randomUUID()
      await db.prepare(`INSERT INTO registrations(
        id, event, registration_type, name, email, mobile, college, department, year_of_study,
        skills, project_idea, team_name, team_size, members_json, created_at
      ) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(event,email) DO NOTHING`)
        .bind(
          id, d.event, d.registrationType, d.name, d.email,
          d.mobile ?? null, d.college ?? null, d.department ?? null, d.yearOfStudy ?? null,
          d.skills ?? null, d.projectIdea ?? null, d.teamName ?? null, d.teamSize ?? null,
          d.membersJson ?? null, now,
        ).run()
      return reply(200, 'Your registration is confirmed.', { registrationId: id, registrationType: d.registrationType })
    }
    const name = clean(fields.name)
    const email = clean(fields.email).toLowerCase()
    if (!isValidText(name, 2, 80)) return reply(422, 'Enter your name (2–80 characters).')
    if (!isValidEmail(email)) return reply(422, 'Enter a valid email address.')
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
