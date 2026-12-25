import type { CSSProperties } from 'react'
import './Wave.css'

// Uneven like speech, but the same on every render.
const barHeight = (index: number, seed: number) => {
  const phrase = Math.abs(Math.sin((index + seed) * 0.19))
  const syllable = Math.abs(Math.sin((index + seed) * 1.7) * Math.cos(index * 0.63))
  return 8 + 92 * phrase * (0.25 + 0.75 * syllable)
}

function Wave({ seed, bars }: { seed: number; bars: number }) {
  return (
    <div className="wave" aria-hidden="true">
      {Array.from({ length: bars }, (_, index) => (
        <span
          key={index}
          style={{ '--h': `${barHeight(index, seed)}%`, '--i': index } as CSSProperties}
        />
      ))}
    </div>
  )
}

export default Wave
