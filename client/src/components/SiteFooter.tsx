import { Link } from 'react-router'
import { LANGUAGES } from '../languages'
import Logo from './Logo'
import './SiteFooter.css'

const SECTIONS = [
  { id: 'how', text: 'How it works' },
  { id: 'ticket', text: 'Your ticket' },
  { id: 'questions', text: 'Questions' },
]

function SiteFooter() {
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
                    <a href={`#${id}`}>{text}</a>
                  </li>
                ))}
                <li>
                  <Link to="/privacy">Privacy</Link>
                </li>
              </ul>
            </div>
            <div>
              <h2>Use Talket</h2>
              <ul>
                <li>
                  <a href="#try">Record a message</a>
                </li>
                <li>
                  <Link to="/admin">Team dashboard</Link>
                </li>
              </ul>
            </div>
            <div>
              <h2>Languages</h2>
              <ul className="site-footer__languages">
                {LANGUAGES.map(({ lang, name }) => (
                  <li key={lang} lang={lang}>
                    {name}
                  </li>
                ))}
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
