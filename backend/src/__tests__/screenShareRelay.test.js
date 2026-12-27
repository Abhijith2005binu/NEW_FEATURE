import {
  normalizeSnapshot,
  nextShareState,
  SCREEN_SNAPSHOT_MAX_CHARS
} from '../services/screenShareRelay.js'

const PREFIX = 'data:image/jpeg;base64,'
// Builds a data URL of an exact total length so the size budget can be probed at its boundary.
const jpeg = (totalLength) => PREFIX + 'A'.repeat(Math.max(0, totalLength - PREFIX.length))

describe('screenShareRelay — screen:snapshot gate', () => {
  it('accepts a JPEG still and normalizes its sequence number', () => {
    expect(normalizeSnapshot({ image: jpeg(100), seq: 7 })).toEqual({ image: jpeg(100), seq: 7 })
  })

  it('falls back to seq 0 when the sequence is absent or not a number', () => {
    expect(normalizeSnapshot({ image: jpeg(10) }).seq).toBe(0)
    expect(normalizeSnapshot({ image: jpeg(10), seq: 'nope' }).seq).toBe(0)
  })

  it('rejects anything that is not a JPEG data URL', () => {
    expect(normalizeSnapshot({ image: jpeg(100).replace('image/jpeg', 'image/png') })).toBeNull()
    expect(normalizeSnapshot({ image: 'http://evil.example/slide.jpg' })).toBeNull()
    expect(normalizeSnapshot({ image: 42 })).toBeNull()
    expect(normalizeSnapshot({})).toBeNull()
    expect(normalizeSnapshot()).toBeNull()
  })

  it('rejects an oversized still rather than multiplying it across the room', () => {
    expect(normalizeSnapshot({ image: jpeg(SCREEN_SNAPSHOT_MAX_CHARS), seq: 1 })).not.toBeNull()
    expect(normalizeSnapshot({ image: jpeg(SCREEN_SNAPSHOT_MAX_CHARS + 1), seq: 1 })).toBeNull()
  })

  it('relays only the frame fields, dropping anything else the client sent', () => {
    const out = normalizeSnapshot({ image: jpeg(10), seq: 3, roomCode: 'ROOM99', injected: 'x' })
    expect(Object.keys(out).sort()).toEqual(['image', 'seq'])
  })
})

describe('screenShareRelay — per-room share state', () => {
  it('keeps the last still while the presentation is still running', () => {
    const next = nextShareState({ active: true, image: jpeg(100), seq: 4, updatedAt: 1 }, true)
    expect(next).toMatchObject({ active: true, image: jpeg(100), seq: 4 })
    expect(next.updatedAt).toBeGreaterThan(1)
  })

  it('drops the cached still when the teacher stops, so a late joiner never sees a stale slide', () => {
    expect(nextShareState({ active: true, image: jpeg(100), seq: 4 }, false))
      .toMatchObject({ active: false, image: null, seq: 0 })
  })

  it('handles starting a share with no previous entry for the room', () => {
    expect(nextShareState(undefined, true)).toMatchObject({ active: true, image: null, seq: 0 })
  })
})
