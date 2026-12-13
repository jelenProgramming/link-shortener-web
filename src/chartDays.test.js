import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fill_missing_days } from './chartDays.js'

const now = Date.parse('2026-03-31T12:00:00Z')

test('one point per day, days without clicks are 0', () => {
  const rows = fill_missing_days(
    [
      { day: '2026-03-02', count: 4 },
      { day: '2026-03-31', count: 1 },
    ],
    now,
  )
  assert.equal(rows.length, 31)
  assert.deepEqual(rows[0], { label: '03-01', count: 0 })
  assert.deepEqual(rows[1], { label: '03-02', count: 4 })
  assert.deepEqual(rows[30], { label: '03-31', count: 1 })
})

test('clicks on days far apart are not summed together', () => {
  //the old weekly version added these two into one "week" because they were the first two entries
  const rows = fill_missing_days(
    [
      { day: '2026-03-05', count: 2 },
      { day: '2026-03-25', count: 3 },
    ],
    now,
  )
  let total = 0
  for (const row of rows) total += row.count
  assert.equal(total, 5)
  assert.equal(rows.find((row) => row.label === '03-05').count, 2)
  assert.equal(rows.find((row) => row.label === '03-25').count, 3)
})
