import { useEffect, type ReactNode } from 'react'
import { Link } from 'react-router'
import Logo from './Logo'
import SiteFooter from './SiteFooter'
import './PageShell.css'

/** Frame for the pages behind the landing page: a way home, a title, the tool. */
function PageShell({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  useEffect(() => {
    const previous = document.title
    document.title = `${title} | Talket`
    return () => {
      document.title = previous
    }
  }, [title])

  return (
    <>
      <div className="shell">
        <header>
          <Link className="shell__brand" to="/">
            <Logo />
          </Link>
        </header>
        <main>
          <h1>{title}</h1>
          <p className="shell__intro">{intro}</p>
          {children}
        </main>
      </div>
      <SiteFooter />
    </>
  )
}

export default PageShell
