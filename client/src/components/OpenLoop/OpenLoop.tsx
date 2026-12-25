import { lazy, Suspense } from 'react'
import type { RingState } from './ringState'
import './OpenLoop.css'

// Three.js is large, so the words and buttons don't wait for it.
const RingCanvas = lazy(() => import('./RingCanvas'))

function OpenLoop({ state }: { state: RingState }) {
  return (
    <div className="open-loop" aria-hidden="true">
      <Suspense fallback={null}>
        <RingCanvas state={state} />
      </Suspense>
    </div>
  )
}

export default OpenLoop
