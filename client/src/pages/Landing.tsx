import { Link } from 'react-router'
import Logo from '../components/Logo'
import OpenLoop from '../components/OpenLoop/OpenLoop'
import { OPEN } from '../components/OpenLoop/ringState'
import './Landing.css'

function Landing() {
  return (
    <main className="landing">
      <section className="hero">
        <p className="hero__brand">
          <Logo />
        </p>
        <div className="hero__stage">
          <div className="hero__behind">
            <h1 className="hero__word">
              <span>Still</span> <span>open</span>
            </h1>
          </div>
          <OpenLoop state={OPEN} />
        </div>
        <div className="hero__foot">
          <div className="hero__text">
            <p>Your customer decides when it’s fixed.</p>
            <p>
              Talket is an AI voice support desk. It takes complaints in Hindi, Marathi and English, then calls
              back to check they’re really solved.
            </p>
          </div>
          <div className="hero__actions">
            <Link className="button" to="/call">
              Talk to Talket
            </Link>
            <Link className="button button--quiet" to="/admin">
              See the dashboard
            </Link>
          </div>
        </div>
      </section>
    </main>
  )
}

export default Landing
