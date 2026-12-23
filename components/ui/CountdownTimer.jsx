import { useEffect, useMemo, useRef, useState } from 'react'
import { CalendarDays, Clock } from 'lucide-react'
import {
  EVENT_COUNTDOWN_CONFIG,
  calculateTimeRemaining,
  getEventTargetDate,
} from '../../lib/countdown'
import { useReveal, tilt, resetTilt } from '../../lib/motion'
import './CountdownTimer.css'

export { EVENT_COUNTDOWN_CONFIG, calculateTimeRemaining, getEventTargetDate }

const EVENT_DISPLAY_NAME = 'TECHNO KREATICON 4.0'

function padUnit(value) {
  return String(value).padStart(2, '0')
}

function CountdownCard({ label, value, reduced }) {
  const formatted = label === 'DAYS' ? String(value).padStart(2, '0') : padUnit(value)
  const prevValue = useRef(formatted)
  const [tickKey, setTickKey] = useState(0)

  useEffect(() => {
    if (prevValue.current !== formatted) {
      prevValue.current = formatted
      if (!reduced) {
        setTickKey((k) => k + 1)
      }
    }
  }, [formatted, reduced])

  return (
    <div
      className="glass tk-countdown-card"
      onPointerMove={tilt}
      onPointerLeave={resetTilt}
    >
      <div className="tk-countdown-value-wrap">
        <span
          key={reduced ? 'static' : tickKey}
          className={reduced ? 'tk-countdown-value' : 'tk-countdown-value tk-digit-animate'}
        >
          {formatted}
        </span>
      </div>
      <span className="tk-countdown-label">{label}</span>
    </div>
  )
}

export default function CountdownTimer({ targetDate, reduced = false }) {
  const section = useReveal()

  const resolvedTarget = useMemo(() => {
    if (targetDate instanceof Date) return targetDate
    if (typeof targetDate === 'string' || typeof targetDate === 'number') return new Date(targetDate)
    return getEventTargetDate()
  }, [targetDate])

  const [remaining, setRemaining] = useState(() => calculateTimeRemaining(resolvedTarget))

  useEffect(() => {
    const sync = () => {
      const next = calculateTimeRemaining(resolvedTarget)
      setRemaining(next)
      return next.completed
    }

    if (sync()) return undefined

    const intervalId = setInterval(() => {
      if (sync()) {
        clearInterval(intervalId)
      }
    }, 1000)

    return () => clearInterval(intervalId)
  }, [resolvedTarget])

  const units = [
    { label: 'DAYS', value: remaining.days },
    { label: 'HOURS', value: remaining.hours },
    { label: 'MINUTES', value: remaining.minutes },
    { label: 'SECONDS', value: remaining.seconds },
  ]

  const istDateLabel = useMemo(() => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
      timeZone: 'Asia/Kolkata',
    }).format(resolvedTarget)
  }, [resolvedTarget])

  return (
    <section
      className="tk-countdown page"
      id="countdown"
      data-section
      tabIndex={-1}
      aria-labelledby="countdown-heading"
      ref={section}
    >
      <div className="wrap tk-countdown-layout">
        <div className="tk-countdown-header">
          <div className="tk-countdown-copy">
            <span className="eyebrow">{EVENT_DISPLAY_NAME}</span>
            <h2 className="display" id="countdown-heading">
              Countdown <span>Live</span>
            </h2>
          </div>
          <div className="tk-countdown-meta">
            <time dateTime={EVENT_COUNTDOWN_CONFIG.date}>
              <CalendarDays size={18} aria-hidden="true" />
              {istDateLabel}
            </time>
            <span>
              <Clock size={18} aria-hidden="true" />
              Asia/Kolkata (IST)
            </span>
          </div>
        </div>

        {remaining.completed ? (
          <div
            className={reduced ? 'glass tk-started-banner' : 'glass tk-started-banner tk-started-animate'}
            role="status"
            aria-live="polite"
            data-reveal
          >
            <span className="tk-started-pill">Event Started</span>
            <p className="display tk-started-text">TECHNO KREATICON 4.0 HAS STARTED!</p>
          </div>
        ) : (
          <div
            className="tk-countdown-grid"
            role="timer"
            aria-label={`${remaining.days} days, ${remaining.hours} hours, ${remaining.minutes} minutes, ${remaining.seconds} seconds remaining until ${EVENT_DISPLAY_NAME}`}
            data-reveal
          >
            {units.map((unit) => (
              <CountdownCard
                key={unit.label}
                label={unit.label}
                value={unit.value}
                reduced={reduced}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
