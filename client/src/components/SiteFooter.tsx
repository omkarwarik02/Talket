import { Link, useLocation } from 'react-router'
import Logo from './Logo'
import './SiteFooter.css'

const SECTIONS = [
  { id: 'how', text: 'How it works' },
  { id: 'ticket', text: 'Your ticket' },
  { id: 'questions', text: 'Questions' },
]

function SiteFooter() {
  const { pathname } = useLocation()

  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <div className="site-footer__top">
          <p className="site-footer__line">
            <span lang="hi">बोलिए।</span> <span lang="mr">बोला.</span> <span>Speak.</span>
          </p>
          <nav aria-label="Footer">
            <div>
              <h2>Learn</h2>
              <ul>
                {SECTIONS.map(({ id, text }) => (
                  <li key={id}>
                    {pathname === '/' ? (
                      <a href={`#${id}`}>{text}</a>
                    ) : (
                      <Link to={`/#${id}`}>{text}</Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2>Use Talket</h2>
              <ul>
                <li>
                  {pathname === '/' ? (
                    <a href="#try">Record a message</a>
                  ) : (
                    <Link to="/call">Record a message</Link>
                  )}
                </li>
                <li>
                  <Link to="/admin">Team dashboard</Link>
                </li>
              </ul>
            </div>
            <div>
              <h2>Languages</h2>
              <ul>
                <li lang="hi">हिन्दी</li>
                <li lang="mr">मराठी</li>
                <li>English</li>
              </ul>
            </div>
          </nav>
        </div>
        <Logo />
        <p className="site-footer__note">
          Talket is an automated assistant, built with Sarvam AI.
        </p>
      </div>
    </footer>
  )
}

export default SiteFooter
