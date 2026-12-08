import assert from 'node:assert/strict'
import {
  creditEffectiveWatch,
  estimateMilestoneCrossing,
  hasEffectiveWatchMeasurement,
  isWatchTimeEnabled,
  parseWatchHeartbeat,
  wallCapSeconds,
} from '../server/legal/watchTime.js'

function test(name, fn) {
  fn()
  console.log(`ok - ${name}`)
}

test('feature flag defaults to off', () => {
  assert.equal(isWatchTimeEnabled({}), false)
  assert.equal(isWatchTimeEnabled({ WATCH_TIME_ENABLED: 'true' }), true)
  assert.equal(isWatchTimeEnabled({ WATCH_TIME_ENABLED: '0' }), false)
})

test('heartbeat parser rejects invalid payloads', () => {
  assert.equal(parseWatchHeartbeat({ courseId: 'flower-cupcake', heartbeatId: 'nope', deltaSeconds: 5 }), null)
  assert.equal(parseWatchHeartbeat({
    courseId: 'flower-cupcake',
    heartbeatId: '11111111-1111-4111-8111-111111111111',
    deltaSeconds: 0,
  }), null)
})

test('heartbeat parser caps delta at 30', () => {
  const parsed = parseWatchHeartbeat({
    courseId: 'flower-cupcake',
    heartbeatId: '11111111-1111-4111-8111-111111111111',
    deltaSeconds: 999,
  })
  assert.equal(parsed.deltaSeconds, 30)
})

test('continuous play credits media progress', () => {
  const result = creditEffectiveWatch({
    playing: true,
    visible: true,
    mediaSeconds: 10,
    lastMediaSeconds: 5,
    lastWallMs: 1_000,
    nowMs: 6_200,
    playbackRate: 1,
  })
  assert.ok(result.credit >= 4.5 && result.credit <= 5.3)
})

test('seek jump credits nothing', () => {
  const result = creditEffectiveWatch({
    playing: true,
    visible: true,
    mediaSeconds: 600,
    lastMediaSeconds: 5,
    lastWallMs: 1_000,
    nowMs: 1_500,
    playbackRate: 1,
  })
  assert.equal(result.credit, 0)
  assert.equal(result.skipped, true)
})

test('pause and hidden tab credit nothing', () => {
  assert.equal(creditEffectiveWatch({
    playing: false,
    visible: true,
    mediaSeconds: 12,
    lastMediaSeconds: 10,
    lastWallMs: 1_000,
    nowMs: 3_000,
  }).credit, 0)
  assert.equal(creditEffectiveWatch({
    playing: true,
    visible: false,
    mediaSeconds: 12,
    lastMediaSeconds: 10,
    lastWallMs: 1_000,
    nowMs: 3_000,
  }).credit, 0)
})

test('seek grace credits nothing', () => {
  assert.equal(creditEffectiveWatch({
    playing: true,
    visible: true,
    mediaSeconds: 20,
    lastMediaSeconds: 18,
    lastWallMs: 1_000,
    nowMs: 3_000,
    seekGrace: true,
  }).credit, 0)
})

test('stalled buffer position credits nothing', () => {
  assert.equal(creditEffectiveWatch({
    playing: true,
    visible: true,
    mediaSeconds: 10,
    lastMediaSeconds: 10,
    lastWallMs: 1_000,
    nowMs: 5_000,
  }).credit, 0)
})

test('wall cap prevents multi-tab inflation', () => {
  const now = new Date('2026-12-08T20:00:20.000Z')
  assert.equal(wallCapSeconds('2026-12-08T20:00:10.000Z', now), 12)
  assert.equal(wallCapSeconds('2026-12-08T20:00:19.000Z', now), 3)
})

test('milestone estimate is inside the heartbeat window', () => {
  const recordedAt = new Date('2026-12-08T20:00:20.000Z')
  const estimated = estimateMilestoneCrossing({
    watchedBefore: 50,
    watchedAfter: 65,
    acceptedSeconds: 15,
    recordedAt,
    threshold: 60,
  })
  assert.equal(estimated.toISOString(), '2026-12-08T20:00:15.000Z')
})

test('legacy rows without watch tracking stay unmarked', () => {
  assert.equal(hasEffectiveWatchMeasurement({
    one_second_at: '2026-12-08T18:48:44.000Z',
    watched_seconds: 0,
    watch_tracking_started_at: null,
  }), false)
  assert.equal(hasEffectiveWatchMeasurement({
    watched_seconds: 12,
    watch_tracking_started_at: '2026-12-08T19:00:00.000Z',
  }), true)
})

console.log('\nAll watch-time unit tests passed.')
