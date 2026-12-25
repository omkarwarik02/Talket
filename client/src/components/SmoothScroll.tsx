import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'

/** Smooth wheel scrolling, and the right starting point on every page. */
function SmoothScroll() {
  const { pathname } = useLocation()
  const lenisRef = useRef<Lenis | null>(null)
  const isFirstPage = useRef(true)

  useEffect(() => {
    // Visitors who ask for less motion keep the browser's own scrolling.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const lenis = new Lenis({ autoRaf: true, anchors: true, lerp: 0.12 })
    lenisRef.current = lenis
    return () => {
      lenis.destroy()
      lenisRef.current = null
    }
  }, [])

  useEffect(() => {
    const target = window.location.hash && document.querySelector(window.location.hash)
    // On a refresh the browser puts the visitor back where they were.
    if (isFirstPage.current && !target) {
      isFirstPage.current = false
      return
    }
    isFirstPage.current = false
    lenisRef.current?.resize()
    if (target) target.scrollIntoView({ behavior: 'instant' })
    else window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])

  return null
}

export default SmoothScroll
