import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import Account from './Account'
import Logo from './Logo'
import './SiteHeader.css'

const LINKS = [
  { id: 'how', text: 'How it works' },
  { id: 'ticket', text: 'Your ticket' },
  { id: 'questions', text: 'Questions' },
]

/** The id of the section being read, or an empty string if it has none. */
const readCurrentSection = () => {
  const line = window.innerHeight * 0.4
  let current = ''
  for (const section of document.querySelectorAll('main > section')) {
    if (section.getBoundingClientRect().top > line) break
    current = section.id
  }
  return current
}

/** True while a white part of the page is behind the header. */
const isOverWhite = () => {
  const middle = 36
  return [...document.querySelectorAll('.story, .site-footer')].some((part) => {
    const { top, bottom } = part.getBoundingClientRect()
    return top <= middle && bottom > middle
  })
}

function SiteHeader() {
  const headerRef = useRef<HTMLElement>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const [isOpen, setIsOpen] = useState(false)
  const [section, setSection] = useState('')
  const [isLight, setIsLight] = useState(false)

  useEffect(() => {
    const onScroll = () => {
      setSection(readCurrentSection())
      setIsLight(isOverWhite())
      setIsOpen(false)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!isOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setIsOpen(false)
      menuButtonRef.current?.focus({ preventScroll: true })
    }
    const onPointerDown = (event: PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) setIsOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('pointerdown', onPointerDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('pointerdown', onPointerDown)
    }
  }, [isOpen])

  return (
    <header
      className={`site-header${isOpen ? ' is-open' : ''}${isLight ? ' is-light' : ''}`}
      ref={headerRef}
    >
      <div className="wrap site-header__row">
        <a className="site-header__brand" href="#top">
          <Logo />
        </a>
        <button
          ref={menuButtonRef}
          type="button"
          className="site-header__menu"
          aria-expanded={isOpen}
          aria-controls="site-menu"
          onClick={() => setIsOpen((open) => !open)}
        >
          {isOpen ? 'Close' : 'Menu'}
        </button>
        <nav id="site-menu" aria-label="Main">
          {LINKS.map(({ id, text }) => (
            <a
              key={id}
              href={`#${id}`}
              aria-current={id === section ? 'location' : undefined}
              onClick={() => setIsOpen(false)}
            >
              {text}
            </a>
          ))}
        </nav>
        <Account
          isBrief
          onAsk={() => setIsOpen(false)}
          visitor={
            <Link className="site-header__start" to="/start">
              Get started
            </Link>
          }
        />
      </div>
    </header>
  )
}

export default SiteHeader
