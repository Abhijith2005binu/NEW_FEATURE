import React from 'react'
import { Monitor } from 'lucide-react'

// The teacher sends a still every SCREEN_SHARE_INTERVAL_MS (1.5s), so a frame older than four ticks
// means the feed stalled — worth telling the student rather than leaving a frozen slide looking live.
const STALE_AFTER_SECONDS = 6

export default function SharedScreenPanel({ image, updatedAt, isMobile = false }) {
  if (!image) return null

  // No ticker needed: every incoming snapshot re-renders this component, which keeps the age honest
  // for as long as the feed is actually flowing.
  const ageSeconds = Number.isFinite(updatedAt) ? Math.max(0, Math.round((Date.now() - updatedAt) / 1000)) : null
  const isStale = ageSeconds !== null && ageSeconds > STALE_AFTER_SECONDS

  return (
    <div
      data-testid="shared-screen-panel"
      style={{
        background: 'var(--bg-secondary, rgba(0,0,0,0.02))',
        borderRadius: '12px',
        border: `1px solid ${isStale ? '#f59e0b' : 'var(--border-color)'}`,
        overflow: 'hidden',
        marginBottom: '16px'
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
          flexWrap: 'wrap',
          padding: isMobile ? '10px 12px' : '10px 14px',
          borderBottom: '1px solid var(--border-color)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Monitor size={16} style={{ color: 'var(--accent, #2563eb)' }} aria-hidden="true" />
          <span style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text-primary)' }}>
            Teacher&rsquo;s Screen
          </span>
          <span
            style={{
              background: isStale ? '#f59e0b' : '#ef4444',
              color: 'white',
              fontSize: '10px',
              fontWeight: 800,
              letterSpacing: '0.05em',
              padding: '2px 6px',
              borderRadius: '4px'
            }}
          >
            {isStale ? 'STALLED' : 'LIVE SLIDES'}
          </span>
        </div>
        {ageSeconds !== null && (
          <span data-testid="shared-screen-age" style={{ fontSize: '11px', fontWeight: '600', color: 'var(--text-secondary)' }}>
            Updated {ageSeconds}s ago
          </span>
        )}
      </div>

      <img
        data-testid="shared-screen-image"
        src={image}
        alt="Latest slide or screen content shared by the teacher"
        style={{ display: 'block', width: '100%', height: 'auto', background: '#0b1020' }}
      />
    </div>
  )
}
