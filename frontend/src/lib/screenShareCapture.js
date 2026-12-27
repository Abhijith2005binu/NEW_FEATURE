// Low-bandwidth screen-share capture for the teacher side.
//
// Slides are mostly flat colour and change every few seconds, so a compressed STILL sent on a timer
// reads as well as a video stream to the class at a fraction of the bytes. That is what makes shared
// content reachable for students on Audio Only, where the video player is deliberately hidden.

export const SCREEN_SHARE_INTERVAL_MS = 1500
export const SCREEN_SHARE_MAX_WIDTH = 1280
export const SCREEN_SHARE_JPEG_QUALITY = 0.6

// One frame of `video` as a JPEG data URL, downscaled to at most SCREEN_SHARE_MAX_WIDTH wide.
// Returns null until the element has decoded a real frame — readyState and videoWidth are both 0
// immediately after play() resolves on a fresh capture stream.
export function captureFrameToJpeg(video, canvas) {
  const target = canvas || (typeof document !== 'undefined' ? document.createElement('canvas') : null)
  if (!video || !target) return null
  if (video.readyState < 2 || !video.videoWidth || !video.videoHeight) return null

  const scale = Math.min(1, SCREEN_SHARE_MAX_WIDTH / video.videoWidth)
  target.width = Math.max(1, Math.round(video.videoWidth * scale))
  target.height = Math.max(1, Math.round(video.videoHeight * scale))

  const ctx = target.getContext('2d')
  if (!ctx) return null
  ctx.drawImage(video, 0, 0, target.width, target.height)
  return target.toDataURL('image/jpeg', SCREEN_SHARE_JPEG_QUALITY)
}
