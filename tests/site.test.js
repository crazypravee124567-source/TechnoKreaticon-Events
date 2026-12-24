import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { chapters, events, faqCategories, faqs, tracks, eventName, formatLabel, dateLabel, eventDate, durationHours, roundDescription, registrationFee, feeLabel } from '../lib/summit.js'
import { subjectBox, tileLayout } from '../components/hero/composition.js'
import worker from '../server/index.js'

test('the programme, chapters, imagery and FAQ categories are coherent', () => {
  assert.deepEqual(new Set(events.map(item => item.track)), new Set(tracks))
  assert.equal(new Set(events.map(item => item.id)).size, events.length)
  assert.deepEqual(new Set(faqs.map(item => item[0])), new Set(faqCategories))
  assert.deepEqual(chapters.map(c => c.label), ['Overview', 'Format', 'Venue', 'Entry fee'])
  const images = ['campus', ...events.map(item => item.image), ...chapters.map(item => item.image).filter(Boolean),
    ...[340, 830, 1680].flatMap(width => tileLayout(width).map(tile => tile.name))]
  for (const image of new Set(images)) assert.ok(existsSync('public/media/' + image + '.webp'), image)
})

test('portrait and chapter boxes fit small, tablet and desktop viewports', () => {
  for (const [w, h] of [[320,598], [390,680], [740,1094], [820,550], [1348,743], [1920,864]]) {
    const portrait = subjectBox(w, h, 0)
    assert.equal(portrait.width, portrait.height)
    assert.ok(portrait.y - portrait.height / 2 > 0)
    assert.equal(portrait.y + portrait.height / 2, h + 2)
    for (let i = 1; i < chapters.length; i++) {
      const box = subjectBox(w, h, i)
      assert.ok(box.x - box.width / 2 >= 0 && box.x + box.width / 2 <= w)
      assert.ok(box.y - box.height / 2 >= 0 && box.y + box.height / 2 <= h)
    }
  }
})

test('direct route visits and missing pages receive the expected status', async () => {
  for (const route of ['/', '/about', '/events?track=Robotics', '/contact/', '/venue', '/agenda', '/home', '/faqs', '/unknown']) {
    const response = await worker.fetch(new Request('https://example.org' + route), {})
    assert.equal(response.status, route === '/unknown' ? 404 : 200)
  }
})

test('hackathon agenda and per-person registration fee agree with the FAQs', () => {
  assert.equal(registrationFee, 400)
  assert.equal(feeLabel, '₹400')
  assert.ok(faqs.some(([category, , answer]) => category === 'Tickets' && answer.includes('₹400 per person')))
  assert.equal(durationHours, 8)
  assert.equal(formatLabel, '8-hour coding hackathon')
  assert.match(roundDescription, /one round/)
  assert.ok(faqs.some(([category, , answer]) => category === 'Hackathon Rules' && answer.includes('one 8-hour coding round')))
})

test('the hackathon, hero and FAQs agree on the edition, format and full date', () => {
  assert.equal(eventName, 'TechnoKreaticon 5.0')
  assert.equal(eventDate, '2027-02-19')
  assert.equal(dateLabel, 'February 19, 2027')
  assert.equal(chapters[0].eyebrow, formatLabel)
  assert.ok(chapters[0].showDate)
  assert.equal(chapters[1].description, roundDescription)
  const hackathon = events.find(item => item.id === 'campus-ai')
  assert.equal(hackathon.title, eventName)
  assert.ok(hackathon.description.includes(dateLabel))
  assert.ok(faqs.some(([, question, answer]) => question.includes(eventName) && answer.includes(dateLabel)))
})

test('CyberZen branding is available locally', () => {
  for (const name of ['cyberzen', 'cyberzen-wordmark']) {
    assert.ok(existsSync('public/media/' + name + '.png'), name)
  }
})
