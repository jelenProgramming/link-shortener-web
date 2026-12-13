import { test } from 'node:test'
import assert from 'node:assert/strict'
import { timeAgo } from './timeAgo.js'

const de = { justNow: 'gerade eben', ago: 'vor ', minAgo: ' min', hourAgo: ' h', dayAgo: ' T' }
const sl = { justNow: 'pravkar', ago: 'pred ', minAgo: ' min', hourAgo: ' h', dayAgo: ' d' }

function minutes_ago(n) {
  return new Date(Date.now() - n * 60 * 1000).toISOString()
}

test('slovenian says pred, not the german vor', () => {
  assert.equal(timeAgo(minutes_ago(5), sl, 'sl'), 'pred 5 min')
  assert.equal(timeAgo(minutes_ago(3 * 60), sl, 'sl'), 'pred 3 h')
  assert.equal(timeAgo(minutes_ago(2 * 24 * 60), sl, 'sl'), 'pred 2 d')
})

test('german and english still work', () => {
  assert.equal(timeAgo(minutes_ago(5), de, 'de'), 'vor 5 min')
  assert.equal(timeAgo(minutes_ago(5), { minAgo: 'm ago' }, 'en'), '5m ago')
  assert.equal(timeAgo(minutes_ago(0), sl, 'sl'), 'pravkar')
})
