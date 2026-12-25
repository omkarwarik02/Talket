import { useEffect, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import Ring, { FIELD_OF_VIEW } from './Ring'
import type { RingState } from './ringState'

const matches = (query: string) => window.matchMedia(query).matches

function RingCanvas({ state }: { state: RingState }) {
  const frameRef = useRef<HTMLDivElement>(null)
  const [isOnScreen, setIsOnScreen] = useState(true)
  const [isTabVisible, setIsTabVisible] = useState(!document.hidden)
  const [simple] = useState(() => matches('(max-width: 699px), (pointer: coarse)'))
  const [still] = useState(() => matches('(prefers-reduced-motion: reduce)'))

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setIsOnScreen(entry.isIntersecting))
    if (frameRef.current) observer.observe(frameRef.current)
    const onVisibility = () => setIsTabVisible(!document.hidden)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  const frameloop = still ? 'demand' : isOnScreen && isTabVisible ? 'always' : 'never'

  return (
    <div className="open-loop__canvas" ref={frameRef}>
      <Canvas
        flat
        dpr={[1, 2]}
        frameloop={frameloop}
        camera={{ fov: FIELD_OF_VIEW, position: [0, 0, 9.2] }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <directionalLight position={[-5, 4, 4]} intensity={4.2} color="#f1efe7" />
        {/* A soft rim from behind and below, so the lower left stands out from the page. */}
        <directionalLight position={[-6, -5, -1.5]} intensity={6.5} color="#b9cbc2" />
        <hemisphereLight args={['#000000', '#b9cbc2', 0.5]} />
        <Ring state={state} simple={simple} still={still} />
      </Canvas>
    </div>
  )
}

export default RingCanvas
