import { useEffect, useRef, useState } from 'react'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  Ticket,
  User,
  Users,
} from 'lucide-react'
import {
  dateLabel,
  eventDate,
  eventName,
  events,
  feeLabel,
  formatLabel,
  registrationFee,
} from '../../lib/summit'

const YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year', 'Postgraduate', 'Other']
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/
const normalizeMobile = value => (value || '').trim().replace(/[\s\-()]/g, '')
const isValidMobile = value => /^\+?\d{10,15}$/.test(normalizeMobile(value))
const isValidEmail = value => {
  const email = (value || '').trim()
  return email.length <= 254 && EMAIL_RE.test(email)
}
const formatCurrency = amount =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount)

const createEmptyMember = () => ({
  name: '',
  email: '',
  mobile: '',
  department: '',
  yearOfStudy: '',
})

function FieldError({ id, message }) {
  if (!message) return null
  return (
    <span id={id} className="field-error">
      <AlertCircle size={14} aria-hidden="true" />
      <span>{message}</span>
    </span>
  )
}

function TextField({
  id,
  label,
  value,
  onChange,
  onBlur,
  error,
  required = true,
  type = 'text',
  placeholder = '',
  autoComplete,
  inputMode,
  maxLength = 120,
}) {
  const errorId = `${id}-error`
  return (
    <div className={`reg-field${error ? ' has-error' : ''}`}>
      <label htmlFor={id}>
        {label} {required && <span className="req-mark" aria-hidden="true">*</span>}
      </label>
      <input
        id={id}
        name={id}
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        onBlur={onBlur}
        placeholder={placeholder}
        autoComplete={autoComplete}
        inputMode={inputMode}
        maxLength={maxLength}
        required={required}
        aria-required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
      />
      <FieldError id={errorId} message={error} />
    </div>
  )
}

function SelectField({ id, label, value, onChange, onBlur, error, options, placeholder = 'Select year' }) {
  const errorId = `${id}-error`
  return (
    <div className={`reg-field${error ? ' has-error' : ''}`}>
      <label htmlFor={id}>
        {label} <span className="req-mark" aria-hidden="true">*</span>
      </label>
      <span className="select-field">
        <select
          id={id}
          name={id}
          value={value}
          onChange={e => onChange(e.target.value)}
          onBlur={onBlur}
          required
          aria-required="true"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
        >
          <option value="">{placeholder}</option>
          {options.map(opt => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
        <ChevronDown size={18} aria-hidden="true" />
      </span>
      <FieldError id={errorId} message={error} />
    </div>
  )
}

export function RegistrationFlow({ event, close }) {
  const [selectedEvent, setSelectedEvent] = useState(event || 'campus-ai')
  const [regType, setRegType] = useState('individual')
  const [step, setStep] = useState(1)

  const [individual, setIndividual] = useState({
    name: '',
    email: '',
    mobile: '',
    college: '',
    department: '',
    yearOfStudy: '',
    skills: '',
    projectIdea: '',
  })

  const [team, setTeam] = useState({
    teamName: '',
    teamSize: 2,
    college: '',
    department: '',
    name: '',
    email: '',
    mobile: '',
    yearOfStudy: '',
  })

  const [members, setMembers] = useState([createEmptyMember()])
  const [touched, setTouched] = useState({})
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [confirmation, setConfirmation] = useState(null)

  const requestRef = useRef(null)
  const resultRef = useRef(null)
  const stepHeadingRef = useRef(null)
  const formRef = useRef(null)

  useEffect(() => () => requestRef.current?.abort(), [])
  useEffect(() => {
    if (confirmation) resultRef.current?.focus()
  }, [confirmation])
  useEffect(() => {
    if (step > 1 && stepHeadingRef.current) {
      stepHeadingRef.current.focus()
    }
  }, [step])

  const steps = regType === 'individual'
    ? ['Type', 'Details', 'Review']
    : ['Type', 'Team & Leader', 'Members', 'Review']
  const totalSteps = steps.length

  function handleTeamSizeChange(size) {
    setTeam(prev => ({ ...prev, teamSize: size }))
    setMembers(prev => {
      const needed = size - 1
      if (prev.length === needed) return prev
      if (prev.length < needed) {
        return [...prev, ...Array.from({ length: needed - prev.length }, createEmptyMember)]
      }
      return prev.slice(0, needed)
    })
  }

  function validateField(key, overrides = {}) {
    const ind = overrides.individual || individual
    const tm = overrides.team || team
    const mems = overrides.members || members

    if (key.startsWith('ind.')) {
      const field = key.slice(4)
      const val = (ind[field] || '').trim()
      if (field === 'name') return val.length < 2 ? 'Enter your full name (at least 2 characters).' : ''
      if (field === 'email') return !isValidEmail(val) ? 'Enter a valid email address (e.g. name@college.edu).' : ''
      if (field === 'mobile') return !isValidMobile(val) ? 'Enter a valid 10–15 digit mobile number.' : ''
      if (field === 'college') return val.length < 2 ? 'Enter your college name.' : ''
      if (field === 'department') return val.length < 2 ? 'Enter your department.' : ''
      if (field === 'yearOfStudy') return !val ? 'Select your year of study.' : ''
      if (field === 'skills') return val.length < 2 ? 'List at least one technical skill.' : ''
      if (field === 'projectIdea') return val.length > 1000 ? 'Keep your project idea under 1,000 characters.' : ''
    }

    if (key.startsWith('team.')) {
      const field = key.slice(5)
      const val = (tm[field] || '').toString().trim()
      if (field === 'teamName') return val.length < 2 ? 'Enter a team name (at least 2 characters).' : ''
      if (field === 'teamSize') {
        const n = Number(val)
        return !Number.isInteger(n) || n < 2 || n > 4 ? 'Team size must be between 2 and 4 members.' : ''
      }
      if (field === 'college') return val.length < 2 ? 'Enter your college name.' : ''
      if (field === 'department') return val.length < 2 ? 'Enter your department.' : ''
      if (field === 'name') return val.length < 2 ? 'Enter the team leader’s full name.' : ''
      if (field === 'email') {
        if (!isValidEmail(val)) return 'Enter a valid email address for the team leader.'
        const lower = val.toLowerCase()
        const dupInMembers = mems.some(m => (m.email || '').trim().toLowerCase() === lower)
        if (dupInMembers) return 'Duplicate email: team members must each have a unique email.'
        return ''
      }
      if (field === 'mobile') return !isValidMobile(val) ? 'Enter a valid 10–15 digit mobile number.' : ''
      if (field === 'yearOfStudy') return !val ? 'Select the team leader’s year of study.' : ''
    }

    if (key.startsWith('member.')) {
      const [, idxStr, field] = key.split('.')
      const idx = Number(idxStr)
      const m = mems[idx] || {}
      const val = (m[field] || '').trim()
      if (field === 'name') return val.length < 2 ? `Enter Member ${idx + 2}’s full name.` : ''
      if (field === 'email') {
        if (!isValidEmail(val)) return `Enter a valid email for Member ${idx + 2}.`
        const lower = val.toLowerCase()
        const leaderEmail = (tm.email || '').trim().toLowerCase()
        const dupLeader = leaderEmail && leaderEmail === lower
        const dupOther = mems.some((other, j) => j !== idx && (other.email || '').trim().toLowerCase() === lower)
        if (dupLeader || dupOther) return 'Duplicate email: each team member must use a unique email.'
        return ''
      }
      if (field === 'mobile') return !isValidMobile(val) ? 'Enter a valid 10–15 digit mobile number.' : ''
      if (field === 'department') return val.length < 2 ? 'Enter the member’s department.' : ''
      if (field === 'yearOfStudy') return !val ? 'Select the member’s year of study.' : ''
    }

    return ''
  }

  function handleBlur(key) {
    setTouched(prev => ({ ...prev, [key]: true }))
    const msg = validateField(key)
    setErrors(prev => ({ ...prev, [key]: msg }))
  }

  function updateIndividual(field, value) {
    const next = { ...individual, [field]: value }
    setIndividual(next)
    const key = `ind.${field}`
    if (touched[key] || errors[key]) {
      setErrors(prev => ({ ...prev, [key]: validateField(key, { individual: next }) }))
    }
  }

  function updateTeam(field, value) {
    const next = { ...team, [field]: value }
    setTeam(next)
    const key = `team.${field}`
    if (touched[key] || errors[key]) {
      setErrors(prev => ({ ...prev, [key]: validateField(key, { team: next }) }))
    }
  }

  function updateMember(index, field, value) {
    const nextMembers = members.map((m, i) => (i === index ? { ...m, [field]: value } : m))
    setMembers(nextMembers)
    const key = `member.${index}.${field}`
    if (touched[key] || errors[key]) {
      setErrors(prev => ({ ...prev, [key]: validateField(key, { members: nextMembers }) }))
    }
    if (field === 'email') {
      // Re-validate other email fields if duplicate error was cleared
      setErrors(prev => {
        const updated = { ...prev, [key]: validateField(key, { members: nextMembers }) }
        if (prev['team.email']) {
          updated['team.email'] = validateField('team.email', { members: nextMembers })
        }
        nextMembers.forEach((_, j) => {
          const mk = `member.${j}.email`
          if (j !== index && prev[mk]) {
            updated[mk] = validateField(mk, { members: nextMembers })
          }
        })
        return updated
      })
    }
  }

  function getStepKeys(targetStep) {
    if (targetStep === 2 && regType === 'individual') {
      return [
        'ind.name',
        'ind.email',
        'ind.mobile',
        'ind.college',
        'ind.department',
        'ind.yearOfStudy',
        'ind.skills',
        'ind.projectIdea',
      ]
    }
    if (targetStep === 2 && regType === 'team') {
      return [
        'team.teamName',
        'team.teamSize',
        'team.college',
        'team.department',
        'team.name',
        'team.email',
        'team.mobile',
        'team.yearOfStudy',
      ]
    }
    if (targetStep === 3 && regType === 'team') {
      const keys = []
      for (let i = 0; i < team.teamSize - 1; i++) {
        keys.push(
          `member.${i}.name`,
          `member.${i}.email`,
          `member.${i}.mobile`,
          `member.${i}.department`,
          `member.${i}.yearOfStudy`,
        )
      }
      return keys
    }
    return []
  }

  function validateStep(targetStep) {
    const keys = getStepKeys(targetStep)
    const nextTouched = { ...touched }
    const nextErrors = { ...errors }
    let firstInvalidId = null

    for (const key of keys) {
      nextTouched[key] = true
      const msg = validateField(key)
      nextErrors[key] = msg
      if (msg && !firstInvalidId) {
        firstInvalidId = key.replace(/\./g, '-')
      }
    }

    setTouched(nextTouched)
    setErrors(nextErrors)

    if (firstInvalidId && formRef.current) {
      const el = formRef.current.querySelector(`[id="${firstInvalidId}"]`)
      el?.focus()
      return false
    }
    return true
  }

  function handleContinue() {
    setSubmitError('')
    if (step === 1) {
      setStep(2)
      return
    }
    if (validateStep(step)) {
      setStep(prev => Math.min(prev + 1, totalSteps))
    }
  }

  function handleBack() {
    setSubmitError('')
    setStep(prev => Math.max(prev - 1, 1))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (step < totalSteps) {
      handleContinue()
      return
    }
    if (loading) return

    const website = formRef.current?.querySelector('input[name="website"]')?.value || ''
    const payload = regType === 'individual'
      ? {
          event: selectedEvent,
          registrationType: 'individual',
          name: individual.name.trim(),
          email: individual.email.trim(),
          mobile: normalizeMobile(individual.mobile),
          college: individual.college.trim(),
          department: individual.department.trim(),
          yearOfStudy: individual.yearOfStudy,
          skills: individual.skills.trim(),
          projectIdea: individual.projectIdea.trim(),
          website,
        }
      : {
          event: selectedEvent,
          registrationType: 'team',
          name: team.name.trim(),
          email: team.email.trim(),
          mobile: normalizeMobile(team.mobile),
          college: team.college.trim(),
          department: team.department.trim(),
          yearOfStudy: team.yearOfStudy,
          teamName: team.teamName.trim(),
          teamSize: team.teamSize,
          members: members.slice(0, team.teamSize - 1).map(m => ({
            name: m.name.trim(),
            email: m.email.trim(),
            mobile: normalizeMobile(m.mobile),
            department: m.department.trim(),
            yearOfStudy: m.yearOfStudy,
          })),
          website,
        }

    setLoading(true)
    setSubmitError('')
    requestRef.current = new AbortController()
    const timer = setTimeout(() => requestRef.current.abort(), 15000)

    try {
      const response = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: requestRef.current.signal,
      })
      const body = await response.json()
      if (!response.ok) {
        setSubmitError(body.message || 'Please review your registration details.')
      } else {
        setConfirmation({
          id: body.registrationId,
          type: regType,
          name: regType === 'individual' ? individual.name.trim() : team.teamName.trim(),
          leaderName: team.name.trim(),
          teamSize: team.teamSize,
          email: (regType === 'individual' ? individual.email : team.email).trim(),
          eventTitle: selectedEvent === 'summit'
            ? 'Full summit'
            : (events.find(item => item.id === selectedEvent)?.title || eventName),
        })
      }
    } catch {
      setSubmitError('Unable to reach the registration server. Check your connection and try again.')
    } finally {
      clearTimeout(timer)
      setLoading(false)
    }
  }

  if (confirmation) {
    return (
      <div className="result" role="status" tabIndex={-1} ref={resultRef}>
        <Check size={42} className="text-crimson" aria-hidden="true" />
        <h2 id="register-title">Registration confirmed</h2>
        <p>
          {confirmation.type === 'team'
            ? `Team "${confirmation.name}" (${confirmation.teamSize} members, led by ${confirmation.leaderName}) is registered for ${confirmation.eventTitle}.`
            : `${confirmation.name} is registered for ${confirmation.eventTitle}.`}
        </p>
        <div className="confirm-meta">
          {confirmation.id && (
            <div>
              <span>Reference ID</span>
              <strong>{confirmation.id.slice(0, 8).toUpperCase()}</strong>
            </div>
          )}
          <div>
            <span>Confirmation email</span>
            <strong>{confirmation.email}</strong>
          </div>
          <div>
            <span>Estimated fee</span>
            <strong>
              {confirmation.type === 'team'
                ? `${formatCurrency(registrationFee * confirmation.teamSize)} (${confirmation.teamSize} × ${feeLabel})`
                : feeLabel}
            </strong>
          </div>
        </div>
        <small>No payment has been collected here. Payment and check-in instructions will be sent to your email.</small>
        <button className="btn" type="button" onClick={close}>Done</button>
      </div>
    )
  }

  const eventTitle = selectedEvent === 'summit'
    ? 'Full summit'
    : (events.find(item => item.id === selectedEvent)?.title || eventName)

  const totalFee = regType === 'team' ? registrationFee * team.teamSize : registrationFee

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="summit-form reg-flow" noValidate>
      <span className="eyebrow">{eventName}</span>
      <h2 id="register-title">Event registration</h2>

      <nav aria-label="Registration progress">
        <ol className="reg-progress">
          {steps.map((label, idx) => {
            const num = idx + 1
            const status = num < step ? 'done' : num === step ? 'active' : 'todo'
            return (
              <li
                key={label}
                className={`reg-step reg-step-${status}`}
                aria-current={num === step ? 'step' : undefined}
              >
                <span className="step-num" aria-hidden="true">
                  {num < step ? <Check size={13} /> : num}
                </span>
                <span className="step-label">{label}</span>
              </li>
            )
          })}
        </ol>
      </nav>

      {step === 1 && (
        <div className="reg-panel">
          <div className="fee-summary">
            <span>Registration fee</span>
            <span><strong>{feeLabel}</strong> per person</span>
          </div>

          <div className="reg-field">
            <label htmlFor="reg-event">Interested in</label>
            <span className="select-field">
              <select
                id="reg-event"
                name="event"
                value={selectedEvent}
                onChange={e => setSelectedEvent(e.target.value)}
              >
                <option value="summit">Full summit</option>
                {events.map(item => (
                  <option value={item.id} key={item.id}>
                    {item.id === 'campus-ai' ? formatLabel : item.title}
                  </option>
                ))}
              </select>
              <ChevronDown size={18} aria-hidden="true" />
            </span>
          </div>

          {selectedEvent === 'campus-ai' && (
            <p className="registration-date">
              One round · <time dateTime={eventDate}>{dateLabel}</time>
            </p>
          )}

          <fieldset className="reg-fieldset">
            <legend>Choose registration type</legend>
            <div className="type-cards">
              <label className={`type-card${regType === 'individual' ? ' is-selected' : ''}`}>
                <input
                  type="radio"
                  name="registrationType"
                  value="individual"
                  checked={regType === 'individual'}
                  onChange={() => setRegType('individual')}
                  className="visually-hidden"
                />
                <span className="type-icon" aria-hidden="true">
                  <User size={22} />
                </span>
                <span className="type-copy">
                  <strong>Individual Registration</strong>
                  <span>Participate solo and showcase your skills</span>
                  <small>1 participant · {feeLabel}</small>
                </span>
                <span className="type-check" aria-hidden="true">
                  <Check size={15} />
                </span>
              </label>

              <label className={`type-card${regType === 'team' ? ' is-selected' : ''}`}>
                <input
                  type="radio"
                  name="registrationType"
                  value="team"
                  checked={regType === 'team'}
                  onChange={() => setRegType('team')}
                  className="visually-hidden"
                />
                <span className="type-icon" aria-hidden="true">
                  <Users size={22} />
                </span>
                <span className="type-copy">
                  <strong>Team Registration</strong>
                  <span>Collaborate in a squad of 2 to 4 members</span>
                  <small>2–4 members · {feeLabel} / member</small>
                </span>
                <span className="type-check" aria-hidden="true">
                  <Check size={15} />
                </span>
              </label>
            </div>
          </fieldset>
        </div>
      )}

      {step === 2 && regType === 'individual' && (
        <div className="reg-panel">
          <h3 ref={stepHeadingRef} tabIndex={-1} className="step-heading">
            Participant details
          </h3>
          <div className="reg-grid">
            <TextField
              id="ind-name"
              label="Full Name"
              value={individual.name}
              onChange={v => updateIndividual('name', v)}
              onBlur={() => handleBlur('ind.name')}
              error={errors['ind.name']}
              autoComplete="name"
              maxLength={80}
            />
            <TextField
              id="ind-email"
              label="Email Address"
              type="email"
              value={individual.email}
              onChange={v => updateIndividual('email', v)}
              onBlur={() => handleBlur('ind.email')}
              error={errors['ind.email']}
              autoComplete="email"
              maxLength={254}
            />
            <TextField
              id="ind-mobile"
              label="Mobile Number"
              type="tel"
              inputMode="tel"
              value={individual.mobile}
              onChange={v => updateIndividual('mobile', v)}
              onBlur={() => handleBlur('ind.mobile')}
              error={errors['ind.mobile']}
              autoComplete="tel"
              placeholder="+91 98765 43210"
              maxLength={20}
            />
            <SelectField
              id="ind-yearOfStudy"
              label="Year of Study"
              value={individual.yearOfStudy}
              onChange={v => updateIndividual('yearOfStudy', v)}
              onBlur={() => handleBlur('ind.yearOfStudy')}
              error={errors['ind.yearOfStudy']}
              options={YEARS}
            />
            <TextField
              id="ind-college"
              label="College Name"
              value={individual.college}
              onChange={v => updateIndividual('college', v)}
              onBlur={() => handleBlur('ind.college')}
              error={errors['ind.college']}
              autoComplete="organization"
              maxLength={120}
            />
            <TextField
              id="ind-department"
              label="Department"
              value={individual.department}
              onChange={v => updateIndividual('department', v)}
              onBlur={() => handleBlur('ind.department')}
              error={errors['ind.department']}
              placeholder="e.g. Computer Science"
              maxLength={80}
            />
          </div>
          <TextField
            id="ind-skills"
            label="Technical Skills"
            value={individual.skills}
            onChange={v => updateIndividual('skills', v)}
            onBlur={() => handleBlur('ind.skills')}
            error={errors['ind.skills']}
            placeholder="e.g. React, Python, Machine Learning, UI/UX"
            maxLength={300}
          />
          <div className={`reg-field${errors['ind.projectIdea'] ? ' has-error' : ''}`}>
            <label htmlFor="ind-projectIdea">Project / Idea (Optional)</label>
            <textarea
              id="ind-projectIdea"
              name="ind-projectIdea"
              rows={3}
              value={individual.projectIdea}
              onChange={e => updateIndividual('projectIdea', e.target.value)}
              onBlur={() => handleBlur('ind.projectIdea')}
              placeholder="Briefly describe what you plan to build..."
              maxLength={1000}
              aria-invalid={Boolean(errors['ind.projectIdea'])}
              aria-describedby={errors['ind.projectIdea'] ? 'ind-projectIdea-error' : undefined}
            />
            <FieldError id="ind-projectIdea-error" message={errors['ind.projectIdea']} />
          </div>
        </div>
      )}

      {step === 2 && regType === 'team' && (
        <div className="reg-panel">
          <h3 ref={stepHeadingRef} tabIndex={-1} className="step-heading">
            Team &amp; leader information
          </h3>

          <fieldset className="reg-fieldset">
            <legend>Team Information</legend>
            <div className="reg-grid">
              <TextField
                id="team-teamName"
                label="Team Name"
                value={team.teamName}
                onChange={v => updateTeam('teamName', v)}
                onBlur={() => handleBlur('team.teamName')}
                error={errors['team.teamName']}
                maxLength={80}
              />
              <div className="reg-field">
                <span className="field-label" id="team-size-label">
                  Team Size (2–4 members) <span className="req-mark" aria-hidden="true">*</span>
                </span>
                <div className="size-selector" role="radiogroup" aria-labelledby="team-size-label">
                  {[2, 3, 4].map(size => (
                    <button
                      key={size}
                      type="button"
                      role="radio"
                      aria-checked={team.teamSize === size}
                      className={team.teamSize === size ? 'is-active' : ''}
                      onClick={() => handleTeamSizeChange(size)}
                    >
                      {size} Members
                    </button>
                  ))}
                </div>
              </div>
              <TextField
                id="team-college"
                label="College Name"
                value={team.college}
                onChange={v => updateTeam('college', v)}
                onBlur={() => handleBlur('team.college')}
                error={errors['team.college']}
                autoComplete="organization"
                maxLength={120}
              />
              <TextField
                id="team-department"
                label="Department"
                value={team.department}
                onChange={v => updateTeam('department', v)}
                onBlur={() => handleBlur('team.department')}
                error={errors['team.department']}
                placeholder="e.g. Computer Science"
                maxLength={80}
              />
            </div>
          </fieldset>

          <fieldset className="reg-fieldset">
            <legend>Team Leader (Member 1 of {team.teamSize})</legend>
            <div className="reg-grid">
              <TextField
                id="team-name"
                label="Full Name"
                value={team.name}
                onChange={v => updateTeam('name', v)}
                onBlur={() => handleBlur('team.name')}
                error={errors['team.name']}
                autoComplete="name"
                maxLength={80}
              />
              <TextField
                id="team-email"
                label="Email Address"
                type="email"
                value={team.email}
                onChange={v => updateTeam('email', v)}
                onBlur={() => handleBlur('team.email')}
                error={errors['team.email']}
                autoComplete="email"
                maxLength={254}
              />
              <TextField
                id="team-mobile"
                label="Mobile Number"
                type="tel"
                inputMode="tel"
                value={team.mobile}
                onChange={v => updateTeam('mobile', v)}
                onBlur={() => handleBlur('team.mobile')}
                error={errors['team.mobile']}
                autoComplete="tel"
                placeholder="+91 98765 43210"
                maxLength={20}
              />
              <SelectField
                id="team-yearOfStudy"
                label="Year of Study"
                value={team.yearOfStudy}
                onChange={v => updateTeam('yearOfStudy', v)}
                onBlur={() => handleBlur('team.yearOfStudy')}
                error={errors['team.yearOfStudy']}
                options={YEARS}
              />
            </div>
          </fieldset>
        </div>
      )}

      {step === 3 && regType === 'team' && (
        <div className="reg-panel">
          <h3 ref={stepHeadingRef} tabIndex={-1} className="step-heading">
            Additional team members ({team.teamSize - 1})
          </h3>
          <p className="step-note">
            Leader <strong>{team.name || 'Member 1'}</strong> is counted as Member 1. Enter details for the remaining {team.teamSize - 1} member{team.teamSize - 1 > 1 ? 's' : ''}.
          </p>

          {members.slice(0, team.teamSize - 1).map((member, index) => (
            <fieldset className="reg-fieldset member-box" key={index}>
              <legend>Member {index + 2} Details</legend>
              <div className="reg-grid">
                <TextField
                  id={`member-${index}-name`}
                  label="Full Name"
                  value={member.name}
                  onChange={v => updateMember(index, 'name', v)}
                  onBlur={() => handleBlur(`member.${index}.name`)}
                  error={errors[`member.${index}.name`]}
                  maxLength={80}
                />
                <TextField
                  id={`member-${index}-email`}
                  label="Email Address"
                  type="email"
                  value={member.email}
                  onChange={v => updateMember(index, 'email', v)}
                  onBlur={() => handleBlur(`member.${index}.email`)}
                  error={errors[`member.${index}.email`]}
                  maxLength={254}
                />
                <TextField
                  id={`member-${index}-mobile`}
                  label="Mobile Number"
                  type="tel"
                  inputMode="tel"
                  value={member.mobile}
                  onChange={v => updateMember(index, 'mobile', v)}
                  onBlur={() => handleBlur(`member.${index}.mobile`)}
                  error={errors[`member.${index}.mobile`]}
                  placeholder="+91 98765 43210"
                  maxLength={20}
                />
                <TextField
                  id={`member-${index}-department`}
                  label="Department"
                  value={member.department}
                  onChange={v => updateMember(index, 'department', v)}
                  onBlur={() => handleBlur(`member.${index}.department`)}
                  error={errors[`member.${index}.department`]}
                  maxLength={80}
                />
                <SelectField
                  id={`member-${index}-yearOfStudy`}
                  label="Year of Study"
                  value={member.yearOfStudy}
                  onChange={v => updateMember(index, 'yearOfStudy', v)}
                  onBlur={() => handleBlur(`member.${index}.yearOfStudy`)}
                  error={errors[`member.${index}.yearOfStudy`]}
                  options={YEARS}
                />
              </div>
            </fieldset>
          ))}
        </div>
      )}

      {step === totalSteps && (
        <div className="reg-panel">
          <h3 ref={stepHeadingRef} tabIndex={-1} className="step-heading">
            Review &amp; confirm
          </h3>

          <div className="summary-card">
            <div className="summary-row">
              <span>Event</span>
              <strong>{eventTitle}</strong>
            </div>
            <div className="summary-row">
              <span>Registration Type</span>
              <strong>{regType === 'team' ? `Team (${team.teamSize} members)` : 'Individual'}</strong>
            </div>
            <div className="summary-row summary-fee">
              <span>Total Fee (payable later)</span>
              <strong>{formatCurrency(totalFee)}</strong>
            </div>
          </div>

          {regType === 'individual' ? (
            <dl className="summary-list">
              <div><dt>Full Name</dt><dd>{individual.name}</dd></div>
              <div><dt>Email</dt><dd>{individual.email}</dd></div>
              <div><dt>Mobile</dt><dd>{individual.mobile}</dd></div>
              <div><dt>College</dt><dd>{individual.college}</dd></div>
              <div><dt>Department</dt><dd>{individual.department}</dd></div>
              <div><dt>Year of Study</dt><dd>{individual.yearOfStudy}</dd></div>
              <div className="span-2"><dt>Technical Skills</dt><dd>{individual.skills}</dd></div>
              {individual.projectIdea.trim() && (
                <div className="span-2"><dt>Project / Idea</dt><dd>{individual.projectIdea}</dd></div>
              )}
            </dl>
          ) : (
            <div className="team-summary">
              <dl className="summary-list">
                <div><dt>Team Name</dt><dd>{team.teamName}</dd></div>
                <div><dt>Team Size</dt><dd>{team.teamSize} members</dd></div>
                <div><dt>College</dt><dd>{team.college}</dd></div>
                <div><dt>Department</dt><dd>{team.department}</dd></div>
              </dl>
              <div className="summary-members">
                <div className="summary-member">
                  <strong>1. {team.name} (Leader)</strong>
                  <span>{team.email} · {team.mobile} · {team.yearOfStudy}</span>
                </div>
                {members.slice(0, team.teamSize - 1).map((m, idx) => (
                  <div className="summary-member" key={idx}>
                    <strong>{idx + 2}. {m.name}</strong>
                    <span>{m.email} · {m.mobile} · {m.department} ({m.yearOfStudy})</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <small>We’ll use these details only for your {eventName} registration. No payment is collected here.</small>
        </div>
      )}

      <input tabIndex={-1} aria-hidden="true" className="bot-field" name="website" autoComplete="off" />

      {submitError && <div role="alert" className="form-error">{submitError}</div>}

      <div className="reg-actions">
        {step > 1 && (
          <button type="button" className="btn btn-outline" onClick={handleBack} disabled={loading}>
            <ArrowLeft size={17} aria-hidden="true" />
            Back
          </button>
        )}
        {step < totalSteps ? (
          <button type="button" className="btn btn-red reg-next" onClick={handleContinue}>
            Continue
            <ArrowRight size={17} aria-hidden="true" />
          </button>
        ) : (
          <button type="submit" className="btn btn-red reg-next" disabled={loading}>
            <Ticket size={18} aria-hidden="true" />
            {loading ? 'Submitting…' : 'Confirm & Register'}
          </button>
        )}
      </div>
    </form>
  )
}
