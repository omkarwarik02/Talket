import './Logo.css'

// The open ring as a speech bubble, with the dot waiting in its gap.
// public/favicon.svg uses the same shape.
const RING =
  'M57.67 28.78A27 27 0 0 1 20.89 58.03L6.50 60.50Q3.50 60.50 3.50 57.50L5.97 43.11A27 27 0 0 1 35.22 6.33L33.03 20.16A13 13 0 1 0 43.84 30.97Z'

/** Reads as “Talket” to screen readers; the mark and the dots are only drawn. */
function Logo() {
  return (
    <span className="logo">
      <svg className="logo__mark" viewBox="3 5 56 56" aria-hidden="true">
        <path d={RING} />
        <circle cx="47.26" cy="16.74" r="8.2" />
      </svg>
      <span>
        Talk<span className="logo__dot" />et
      </span>
    </span>
  )
}

export default Logo
