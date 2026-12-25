import { useEffect, useRef, useState, type CSSProperties } from 'react'
import './SiteHeader.css'

const LINKS = [
  { id: 'how', en: 'How it works', hi: 'कैसे काम करता है', mr: 'कसं काम करतं' },
  { id: 'features', en: 'Features', hi: 'खूबियाँ', mr: 'वैशिष्ट्यं' },
  { id: 'ticket', en: 'Your ticket', hi: 'आपका टिकट', mr: 'तुमचं तिकीट' },
  { id: 'questions', en: 'Questions', hi: 'सवाल', mr: 'प्रश्न' },
]
const BRAND = { en: 'Talket', hi: 'टॉकेट', mr: 'टॉकेट' }
const RECORD = { en: 'Record a message', hi: 'मैसेज रिकॉर्ड करें', mr: 'मेसेज रेकॉर्ड करा' }

type NavLanguage = 'hi' | 'mr'

/** English text that rolls over to the same words in Hindi or Marathi. */
function Roll({
  text,
  lang,
  order,
}: {
  text: Record<'en' | NavLanguage, string>
  lang: NavLanguage
  order: number
}) {
  return (
    // The key replays the roll when the language changes.
    <span className="roll" key={lang} style={{ '--order': order } as CSSProperties}>
      <span>{text.en}</span>
      <span lang={lang} aria-hidden="true">
        {text[lang]}
      </span>
    </span>
  )
}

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

function SiteHeader({ lang }: { lang: NavLanguage }) {
  const headerRef = useRef<HTMLElement>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const [isScrolled, setIsScrolled] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const [section, setSection] = useState('')

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 24)
      setSection(readCurrentSection())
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

  const state = `${isScrolled ? ' is-scrolled' : ''}${isOpen ? ' is-open' : ''}`

  return (
    <header className={`site-header${state}`} ref={headerRef}>
      <div className="wrap site-header__row">
        <a className="site-header__brand" href="#top">
          <Roll text={BRAND} lang={lang} order={0} />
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
          {LINKS.map(({ id, ...text }, index) => (
            <a
              key={id}
              href={`#${id}`}
              aria-current={id === section ? 'location' : undefined}
              onClick={() => setIsOpen(false)}
            >
              <Roll text={text} lang={lang} order={index + 1} />
            </a>
          ))}
        </nav>
        <a className="site-header__record" href="#record">
          <Roll text={RECORD} lang={lang} order={LINKS.length + 1} />
        </a>
      </div>
    </header>
  )
}

export default SiteHeader
