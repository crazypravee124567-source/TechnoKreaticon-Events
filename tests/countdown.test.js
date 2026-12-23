import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  EVENT_COUNTDOWN_CONFIG,
  calculateTimeRemaining,
  getEventTargetDate,
} from '../lib/countdown.js'

test('event target date is configured for February 19, 2027 in IST', () => {
  assert.equal(EVENT_COUNTDOWN_CONFIG.date, '2027-02-19')
  assert.equal(EVENT_COUNTDOWN_CONFIG.timeZoneOffset, '+05:30')
  const target = getEventTargetDate()
  assert.ok(target instanceof Date)
  assert.equal(
    target.toISOString(),
    new Date(`2027-02-19T${EVENT_COUNTDOWN_CONFIG.timeIST}+05:30`).toISOString()
  )
})

test('calculateTimeRemaining computes exact days, hours, minutes, seconds', () => {
  const target = getEventTargetDate({ date: '2027-02-19', timeIST: '00:00:00', timeZoneOffset: '+05:30' })
  const now = new Date('2027-02-17T12:30:15+05:30')
  const result = calculateTimeRemaining(target, now)

  assert.equal(result.completed, false)
  assert.equal(result.days, 1)
  assert.equal(result.hours, 11)
  assert.equal(result.minutes, 29)
  assert.equal(result.seconds, 45)
})

test('calculateTimeRemaining reaches zero and marks completed at and after event time', () => {
  const target = getEventTargetDate({ date: '2027-02-19', timeIST: '00:00:00', timeZoneOffset: '+05:30' })

  const exact = calculateTimeRemaining(target, new Date('2027-02-19T00:00:00+05:30'))
  assert.deepEqual(exact, { totalMs: 0, days: 0, hours: 0, minutes: 0, seconds: 0, completed: true })

  const after = calculateTimeRemaining(target, new Date('2027-02-19T01:00:00+05:30'))
  assert.deepEqual(after, { totalMs: 0, days: 0, hours: 0, minutes: 0, seconds: 0, completed: true })
})
