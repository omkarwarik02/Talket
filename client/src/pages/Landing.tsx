import { lazy, Suspense, useRef, useState } from 'react'
import FlowDiagram from '../components/FlowDiagram'
import RecordButton from '../components/RecordButton'
import SiteFooter from '../components/SiteFooter'
import SiteHeader from '../components/SiteHeader'
import TicketCard, { type TicketStatus } from '../components/TicketCard'
import CrystalizedBall from '../components/reactbits/CrystalizedBall'
import ScrollReveal from '../components/reactbits/ScrollReveal'
import './Landing.css'

// Brings the audio recorder with it, so the page can appear first.
const CustomerCall = lazy(() => import('./CustomerCall'))

const EXAMPLES = [
  {
    lang: 'hi',
    name: 'हिन्दी',
    customer: 'मेरा fridge दो दिन से ठंडा नहीं कर रहा है।',
    agent: 'यह तो परेशानी वाली बात है। क्या मैं आपका नाम जान सकती हूँ?',
  },
  {
    lang: 'mr',
    name: 'मराठी',
    customer: 'माझा fridge दोन दिवसांपासून थंड होत नाहीये.',
    agent: 'हे त्रासदायक आहे. मला तुमचं नाव सांगता का?',
  },
  {
    lang: 'en',
    name: 'English',
    customer: 'My fridge hasn’t been cooling for two days.',
    agent: 'That sounds frustrating. May I have your name?',
  },
]

const QUESTIONS = [
  {
    question: 'How long can my message be?',
    answer: 'Up to 30 seconds. You can listen back and start over before you send it.',
  },
  {
    question: 'Can I mix languages?',
    answer: 'Yes. Use English words in Hindi or Marathi, just as you normally would.',
  },
  {
    question: 'Am I talking to a person?',
    answer: 'No. Talket is an automated assistant, and its voice is computer-generated.',
  },
  {
    question: 'Where does my recording go?',
    answer:
      'It stays in your browser until you send it. Talket then passes it to Sarvam AI, which writes and speaks the reply, and doesn’t save it on its own server.',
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
            {lang && <p>Talket calls and asks</p>}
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
              startedAt: '2 days ago',
              language: 'Hindi',
              status,
            }}
            onClose={() => setStatus('Closed')}
          />
          <p className="story__note">
            {status === 'Waiting for customer'
              ? 'Tear off the stub to say it’s fixed.'
              : 'An example. Tickets and callbacks are coming soon.'}
          </p>
        </div>
      </div>
    </section>
  )
}

function Landing() {
  const [example, setExample] = useState(EXAMPLES[0])

  return (
    <div className="landing" id="top">
      <SiteHeader lang={example.lang === 'mr' ? 'mr' : 'hi'} />

      <main>
        <section className="wrap hero">
          <div className="hero__intro">
            <h1>Customer care that answers in your language</h1>
            <p>Say what’s wrong in Hindi, Marathi or English. Talket replies out loud.</p>
            <RecordButton>Record a message</RecordButton>
          </div>
          <div className="hero__stage">
            <div className="hero__picker" role="group" aria-label="Example language">
              {EXAMPLES.map((option) => (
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
            <p className="bubble bubble--customer" lang={example.lang}>
              {example.customer}
            </p>
            <CrystalizedBall className="hero__ball" preset="eclipse" size={0.8} />
            <p className="bubble bubble--agent" lang={example.lang} aria-live="polite">
              {example.agent}
            </p>
          </div>
        </section>

        <section className="wrap try" id="try">
          <div>
            <h2>Try it now</h2>
            <p>
              Record a problem in Hindi, Marathi or English and hear Talket answer. Keep it under 30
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
          <ScrollReveal
            enableBlur={false}
            baseRotation={0}
            baseOpacity={0.25}
            wordAnimationEnd="center center"
          >
            You tell Talket what’s wrong. The team fixes it. Then Talket calls you back to ask if
            it’s really fixed.
          </ScrollReveal>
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
      </main>

      <SiteFooter />
    </div>
  )
}

export default Landing
