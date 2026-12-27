// Validation and cache semantics for the teacher's screen-share relay.
//
// A share is a low-rate compressed STILL, not a video frame. The gate matters because the relay
// re-broadcasts whatever it accepts to every participant in the room — an oversized or non-image
// payload is multiplied by the room size, and a student can only trust the panel if the frames that
// reach it are the ones the teacher actually sent.

export const SCREEN_SNAPSHOT_MAX_CHARS = 400_000 // ~300KB of JPEG once base64-decoded

const JPEG_DATA_URL_PREFIX = 'data:image/jpeg;base64,'

// Returns the relay-ready snapshot ({ image, seq }) or null when the frame must be dropped.
export function normalizeSnapshot(payload) {
  const image = payload?.image
  if (typeof image !== 'string' || !image.startsWith(JPEG_DATA_URL_PREFIX)) return null
  if (image.length > SCREEN_SNAPSHOT_MAX_CHARS) return null
  const seq = Number(payload?.seq)
  return { image, seq: Number.isFinite(seq) ? seq : 0 }
}

// Next per-room cache entry when the teacher starts or stops presenting. Stopping drops the cached
// still, so a student joining afterwards never sees a slide from a presentation that already ended.
export function nextShareState(previous, active) {
  const updatedAt = Date.now()
  return active
    ? { active: true, image: previous?.image || null, seq: previous?.seq || 0, updatedAt }
    : { active: false, image: null, seq: 0, updatedAt }
}
