import { useEffect, type ReactNode } from 'react'
import { Link } from 'react-router'
import Account from './Account'
import Logo from './Logo'
import './PageShell.css'

/** Frame for the pages behind the landing page: a way home, a title, the tool. */
function PageShell({
  title,
  intro,
  hasAccount = true,
  isWide = false,
  children,
}: {
  title: string
  intro: string
  /** Shows who is logged in, and the way out. */
  hasAccount?: boolean
  isWide?: boolean
  children: ReactNode
}) {
  useEffect(() => {
    const previous = document.title
    document.title = `${title} | Talket`
    return () => {
      document.title = previous
    }
  }, [title])

  return (
    <div className={`shell${isWide ? ' shell--wide' : ''}`}>
      <header>
        <Link className="shell__brand" to="/">
          <Logo />
        </Link>
        {hasAccount && <Account />}
      </header>
      <main>
        <h1>{title}</h1>
        <p className="shell__intro">{intro}</p>
        {children}
      </main>
    </div>
  )
}

export default PageShell
