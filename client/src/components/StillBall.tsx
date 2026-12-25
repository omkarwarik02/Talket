import type { CSSProperties } from 'react'
import './StillBall.css'

/** The ball without its animation, for browsers that can't draw it. `size` works as it does there. */
function StillBall({ size, color }: { size: number; color?: string }) {
  return <span className="still-ball" style={{ '--size': size, color } as CSSProperties} aria-hidden="true" />
}

export default StillBall
