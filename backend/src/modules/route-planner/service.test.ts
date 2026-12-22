import { test } from 'node:test'
import assert from 'node:assert/strict'
import { planRoute } from './service.js'
import { fareFor } from '../../data/fares.js'
import { HttpError } from '../../lib/http-error.js'

const lineNumbers = (from: string, to: string) => planRoute(from, to).legs.map((l) => l.line.number)

test('single line: Helwan → New El-Marg rides all of Line 1', () => {
  const r = planRoute('helwan', 'new-el-marg')
  assert.deepEqual(r.legs.map((l) => l.line.number), [1])
  assert.equal(r.totalStops, 34)
  assert.equal(r.legs[0]!.direction.slug, 'new-el-marg')
  assert.equal(r.transfers.length, 0)
})

test('direction is the terminus in the direction of travel', () => {
  assert.equal(planRoute('sadat', 'maadi').legs[0]!.direction.slug, 'helwan')
  assert.equal(planRoute('dokki', 'sadat').legs[0]!.direction.slug, 'shubra-el-kheima')
})

test('one transfer: Helwan → Giza changes from Line 1 to Line 2 at Sadat', () => {
  const r = planRoute('helwan', 'giza')
  assert.deepEqual(r.legs.map((l) => l.line.number), [1, 2])
  assert.equal(r.transfers[0]!.station.slug, 'sadat')
  assert.equal(r.legs[1]!.direction.slug, 'el-mounib')
})

test('one transfer: Shubra El-Kheima → Adly Mansour changes to Line 3 at Attaba', () => {
  const r = planRoute('shubra-el-kheima', 'adly-mansour')
  assert.deepEqual(r.legs.map((l) => l.line.number), [2, 3])
  assert.equal(r.transfers[0]!.station.slug, 'attaba')
  assert.equal(r.legs[1]!.direction.slug, 'adly-mansour')
})

test('transfer penalty prefers one change over two: Kit Kat → Dokki goes via Attaba', () => {
  const r = planRoute('kit-kat', 'dokki')
  assert.deepEqual(r.legs.map((l) => l.line.number), [3, 2])
  assert.equal(r.transfers[0]!.station.slug, 'attaba')
})

test('changes at the right interchange: Helwan → Adly Mansour, El-Mounib → Helwan', () => {
  // Line 1 to Nasser, then Line 3 east: one transfer
  assert.deepEqual(lineNumbers('helwan', 'adly-mansour'), [1, 3])
  // El-Mounib (Line 2) → Helwan (Line 1): change at Sadat
  assert.deepEqual(lineNumbers('el-mounib', 'helwan'), [2, 1])
})

test('starting at an interchange does not add a transfer', () => {
  const r = planRoute('sadat', 'giza')
  assert.deepEqual(r.legs.map((l) => l.line.number), [2])
  assert.equal(r.legs[0]!.boardAt.slug, 'sadat')
})

test('legs connect and stops are consistent', () => {
  const r = planRoute('new-el-marg', 'kit-kat')
  for (let i = 1; i < r.legs.length; i++) {
    assert.equal(r.legs[i]!.boardAt.slug, r.legs[i - 1]!.alightAt.slug)
  }
  for (const leg of r.legs) assert.equal(leg.stops.length, leg.stopCount + 1)
  assert.equal(r.legs[0]!.boardAt.slug, 'new-el-marg')
  assert.equal(r.legs.at(-1)!.alightAt.slug, 'kit-kat')
})

test('errors: same station, unknown station', () => {
  assert.throws(() => planRoute('sadat', 'sadat'), (e) => e instanceof HttpError && e.status === 400)
  assert.throws(() => planRoute('nowhere', 'sadat'), (e) => e instanceof HttpError && e.status === 404)
})

test('fare bands', () => {
  assert.equal(fareFor(1).priceEgp, 8)
  assert.equal(fareFor(9).priceEgp, 8)
  assert.equal(fareFor(10).priceEgp, 10)
  assert.equal(fareFor(23).priceEgp, 15)
  assert.equal(fareFor(34).priceEgp, 20)
})
