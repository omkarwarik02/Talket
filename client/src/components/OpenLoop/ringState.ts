export interface RingState {
  /** Size of the gap, in radians. */
  gap: number
  /** How far the ridges move with the voice, 0 to 1. */
  ripple: number
  /** Colour of the light coming out of the gap. */
  color: string
  /** Strength of that light, 0 to 1. */
  glow: number
}

export const OPEN: RingState = { gap: 1.12, ripple: 0.45, color: '#ff6b4a', glow: 1 }
