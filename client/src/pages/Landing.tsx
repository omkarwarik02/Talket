import { lazy, Suspense, useRef, useState } from 'react'
import ContactForm from '../components/ContactForm'
import ErrorBoundary from '../components/ErrorBoundary'
import FlowDiagram from '../components/FlowDiagram'
import RecordButton from '../components/RecordButton'
import SiteFooter from '../components/SiteFooter'
import SiteHeader from '../components/SiteHeader'
import StillBall from '../components/StillBall'
import TicketCard, { type TicketStatus } from '../components/TicketCard'
import CrystalizedBall from '../components/reactbits/CrystalizedBall'
import ScrollReveal from '../components/reactbits/ScrollReveal'
import { LANGUAGES } from '../languages'
import './Landing.css'

// Brings the audio recorder with it, so the page can appear first.
const CustomerCall = lazy(() => import('./CustomerCall'))

const QUESTIONS = [
  {
    question: 'How long can my message be?',
    answer: 'Up to 30 seconds. You can listen back and start over before you send it.',
  },
  {
    question: 'Can I mix languages?',
    answer: 'Yes. Use English words in Hindi, Tamil or any other language, just as you normally would.',
  },
  {
    question: 'Am I talking to a person?',
    answer: 'No. Talket is an automated assistant, and its voice is computer-generated.',
  },
  {
    question: 'Where does my recording go?',
    answer:
      'It stays in your browser until you send it. Talket then passes it to Sarvam AI, which writes and speaks the reply. Talket doesn’t save the recording, but it does save the conversation as text so it remembers what you said.',
  },
]

/** What happens at each status, and where each button leads. */
const FLOW: Record<
  TicketStatus,
  { text: string; lang?: string; actions: { label: string; next: TicketStatus; lang?: string }[] }
> = {
  Open: {
    text: 'The team has repaired the fridge.',
    actions: [{ label: 'Mark resolved', next: 'Waiting for customer' }],
  },
  'Waiting for customer': {
    text: 'क्या आपका fridge ठीक हो गया?',
    lang: 'hi',
    actions: [
      { label: 'नहीं, अभी भी नहीं।', next: 'Reopened', lang: 'hi' },
      { label: 'हाँ, अब ठीक है।', next: 'Closed', lang: 'hi' },
    ],
  },
  Reopened: {
    text: 'The customer said no, so the ticket opens again.',
    actions: [{ label: 'Mark resolved', next: 'Waiting for customer' }],
  },
  Closed: {
    text: 'The customer said yes. Now it’s closed.',
    actions: [{ label: 'Start again', next: 'Open' }],
  },
}

function TicketStory() {
  const [status, setStatus] = useState<TicketStatus>('Open')
  const firstButtonRef = useRef<HTMLButtonElement>(null)
  const { text, lang, actions } = FLOW[status]

  return (
    <section className="story" id="ticket">
      <div className="wrap story__grid">
        <div>
          <h2>Closed only when you say so</h2>
          <div className="story__now" aria-live="polite">
            {lang && <p>Talket contacts you by voice and asks</p>}
            <p className="story__text" lang={lang}>
              {text}
            </p>
          </div>
          <div className="story__actions">
            {actions.map((action, index) => (
              <button
                key={index}
                ref={index === 0 ? firstButtonRef : undefined}
                type="button"
                className="button"
                lang={action.lang}
                onClick={() => {
                  setStatus(action.next)
                  // The button just pressed may be gone in the next step.
                  firstButtonRef.current?.focus({ preventScroll: true })
                }}
              >
                {action.label}
              </button>
            ))}
          </div>
        </div>
        <div>
          <TicketCard
            ticket={{
              id: 'TKT-1042',
              customerId: 'CUS-2087',
              name: 'Asha',
              problem: 'Fridge not cooling',
              priority: 'High',
              team: 'Repairs',
              startedAt: '2 days ago',
              language: 'Hindi',
              status,
            }}
            onClose={() => setStatus('Closed')}
          />
          <p className="story__note">
            {status === 'Waiting for customer'
              ? 'Tear off the stub to say it’s fixed.'
              : 'An example. The voice follow-up is coming soon.'}
          </p>
        </div>
      </div>
    </section>
  )
}

const HOW_IT_WORKS =
  'You tell Talket what’s wrong. It creates a ticket and sets the priority. The team fixes it. Then Talket contacts you by voice to ask if it’s really fixed.'

const BALL_SIZE = 0.8

function Landing() {
  const [example, setExample] = useState(LANGUAGES[0])

  return (
    <div className="landing" id="top">
      <SiteHeader />

      <main>
        <section className="wrap hero">
          <div className="hero__intro">
            <h1>Customer care that answers in your language</h1>
            <p>Speak any of 10 Indian languages or English. Talket replies out loud.</p>
            <RecordButton>Record a message</RecordButton>
          </div>
          <div className="hero__picker" role="group" aria-label="Example language">
            {LANGUAGES.map((option) => (
              <button
                key={option.lang}
                type="button"
                lang={option.lang}
                aria-pressed={option === example}
                onClick={() => setExample(option)}
              >
                {option.name}
              </button>
            ))}
          </div>
          <div className="hero__stage">
            <p className="bubble bubble--customer" lang={example.lang}>
              {example.customer}
            </p>
            <ErrorBoundary
              fallback={
                <div className="hero__ball crystalized-ball">
                  <StillBall size={BALL_SIZE} />
                </div>
              }
            >
              <CrystalizedBall className="hero__ball" preset="eclipse" size={BALL_SIZE} />
            </ErrorBoundary>
            <p className="bubble bubble--agent" lang={example.lang} aria-live="polite">
              {example.agent}
            </p>
          </div>
        </section>

        <section className="wrap try" id="try">
          <div className="try__intro">
            <h2>Try it now</h2>
            <p>
              Record a problem in your language and hear Talket answer in it. Keep it under 30
              seconds. Nothing is sent until you press “Send message”.
            </p>
          </div>
          <div className="try__recorder">
            <Suspense fallback={<p role="status">Opening the recorder…</p>}>
              <CustomerCall />
            </Suspense>
          </div>
        </section>

        <section className="wrap how" id="how">
          <ErrorBoundary
            fallback={
              <h2 className="scroll-reveal">
                <span className="scroll-reveal-text">{HOW_IT_WORKS}</span>
              </h2>
            }
          >
            <ScrollReveal
              enableBlur={false}
              baseRotation={0}
              baseOpacity={0.25}
              wordAnimationEnd="center center"
            >
              {HOW_IT_WORKS}
            </ScrollReveal>
          </ErrorBoundary>
          <FlowDiagram />
        </section>

        <TicketStory />

        <section className="wrap questions" id="questions">
          <h2>Questions</h2>
          <dl>
            {QUESTIONS.map(({ question, answer }) => (
              <div key={question}>
                <dt>{question}</dt>
                <dd>{answer}</dd>
              </div>
            ))}
          </dl>
        </section>

        <ContactForm />
      </main>

      <SiteFooter />
    </div>
  )
}

export default Landing
