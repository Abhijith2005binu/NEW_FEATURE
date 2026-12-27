import {
  captureFrameToJpeg,
  SCREEN_SHARE_MAX_WIDTH,
  SCREEN_SHARE_JPEG_QUALITY
} from '../lib/screenShareCapture'

// jsdom has no 2D canvas backend, so the element and context are stubbed — the unit under test is the
// guard + downscale + encode decision, not the rasteriser.
const fakeCanvas = () => {
  const ctx = { drawImage: jest.fn() }
  return {
    width: 0,
    height: 0,
    ctx,
    getContext: jest.fn(() => ctx),
    toDataURL: jest.fn(() => 'data:image/jpeg;base64,/9j/stub')
  }
}
const frame = (videoWidth, videoHeight, readyState = 4) => ({ readyState, videoWidth, videoHeight })

describe('screenShareCapture', () => {
  it('returns null until the capture element has decoded a real frame', () => {
    expect(captureFrameToJpeg(null, fakeCanvas())).toBeNull()
    expect(captureFrameToJpeg(frame(0, 0, 0), fakeCanvas())).toBeNull()
    // play() can resolve before the first frame lands: readyState is high but the size is still 0.
    expect(captureFrameToJpeg(frame(0, 0, 4), fakeCanvas())).toBeNull()

    const canvas = fakeCanvas()
    expect(captureFrameToJpeg(frame(0, 0, 0), canvas)).toBeNull()
    expect(canvas.getContext).not.toHaveBeenCalled()
  })

  it('downscales an oversized frame to the bandwidth budget, preserving aspect ratio', () => {
    const canvas = fakeCanvas()
    captureFrameToJpeg(frame(3840, 2160), canvas)

    const scale = SCREEN_SHARE_MAX_WIDTH / 3840
    expect(canvas.width).toBe(SCREEN_SHARE_MAX_WIDTH)
    expect(canvas.height).toBe(Math.round(2160 * scale))
    const [, dx, dy, dw, dh] = canvas.ctx.drawImage.mock.calls[0]
    expect([dx, dy, dw, dh]).toEqual([0, 0, canvas.width, canvas.height])
  })

  it('never upscales a frame smaller than the budget', () => {
    const canvas = fakeCanvas()
    captureFrameToJpeg(frame(800, 600), canvas)
    expect(canvas.width).toBe(800)
    expect(canvas.height).toBe(600)
  })

  it('encodes as JPEG at the configured quality', () => {
    const canvas = fakeCanvas()
    const result = captureFrameToJpeg(frame(1920, 1080), canvas)
    expect(canvas.toDataURL).toHaveBeenCalledWith('image/jpeg', SCREEN_SHARE_JPEG_QUALITY)
    expect(result).toBe('data:image/jpeg;base64,/9j/stub')
  })

  it('returns null when no 2D context is available', () => {
    const canvas = fakeCanvas()
    canvas.getContext = jest.fn(() => null)
    expect(captureFrameToJpeg(frame(1920, 1080), canvas)).toBeNull()
    expect(canvas.toDataURL).not.toHaveBeenCalled()
  })
})
