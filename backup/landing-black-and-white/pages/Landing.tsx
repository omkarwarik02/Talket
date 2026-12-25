import { useState } from 'react'
import SiteHeader from '../components/SiteHeader'
import TicketCard from '../components/TicketCard'
import VoiceGel from '../components/VoiceGel'
import VoiceRibbon from '../components/VoiceRibbon'
import Wave from '../components/Wave'
import CustomerCall from './CustomerCall'
import './Landing.css'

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
    customer: 'माझी order अजून आली नाही.',
    agent: 'मी तुमची मदत करते. तुम्ही काय order केलं होतं?',
  },
  {
    lang: 'en',
    name: 'English',
    customer: 'My washing machine stops halfway through a wash.',
    agent: 'That sounds frustrating. When did this start?',
  },
]

type Example = (typeof EXAMPLES)[number]

const STEPS = [
  {
    title: 'Your speech becomes text',
    body: 'Talket works out which language you spoke and writes down what you said.',
  },
  {
    title: 'Talket writes a reply',
    body: 'It keeps to one or two short sentences, with one question at a time.',
  },
  {
    title: 'You hear the answer',
    body: 'The reply plays out loud. You can also read it on screen.',
  },
]

const RECORDER_FEATURES = [
  { icon: 'pause', text: 'Pause and pick up where you left off' },
  { icon: 'listen', text: 'Listen back before you send' },
  { icon: 'restart', text: 'Start over as often as you like' },
  { icon: 'download', text: 'Download a copy of your recording' },
  { icon: 'mic', text: 'Choose which microphone to use' },
] as const

const ICONS = {
  pause: 'M9 5v14M15 5v14',
  listen: 'M4 14v-2a8 8 0 0 1 16 0v2M4 14h3v6H5a1 1 0 0 1-1-1v-5Zm16 0h-3v6h2a1 1 0 0 0 1-1v-5Z',
  restart: 'M5 12a7 7 0 1 0 2.3-5.2L5 9M5 4v5h5',
  download: 'M12 4v11m0 0 4.5-4.5M12 15l-4.5-4.5M5 20h14',
  mic: 'M12 15a3.5 3.5 0 0 0 3.5-3.5v-5a3.5 3.5 0 0 0-7 0v5A3.5 3.5 0 0 0 12 15Zm-6.5-3.5a6.5 6.5 0 0 0 13 0M12 18v3',
}

const PROMISES = [
  { topic: 'A visit', ask: 'When will someone come?' },
  { topic: 'A timeline', ask: 'Will it be fixed today?' },
  { topic: 'A price', ask: 'How much will it cost?' },
  { topic: 'A refund', ask: 'Can I get my money back?' },
]

const MESSAGE_PARTS = [
  { detail: 'Your name', say: 'I’m Asha.' },
  { detail: 'The product', say: 'I’m calling about my fridge.' },
  { detail: 'What went wrong', say: 'It has stopped cooling.' },
  { detail: 'When it began', say: 'It started on Monday.' },
]

const QUESTIONS = [
  {
    question: 'How long can my message be?',
    answer:
      'Keep it under 30 seconds. The timer shows how long you’ve been recording, and you can start over if you run past it.',
  },
  {
    question: 'Which languages can I use?',
    answer:
      'Hindi, Marathi and English have their own voices. You can mix English words into Hindi or Marathi.',
  },
  {
    question: 'Does Talket remember my last message?',
    answer:
      'No. It answers each recording separately, so put everything it needs into one message.',
  },
  {
    question: 'Am I talking to a person?',
    answer: 'No. Talket is an automated assistant, and its voice is computer-generated.',
  },
]

function LanguagePicker({
  example,
  onChange,
}: {
  example: Example
  onChange: (example: Example) => void
}) {
  return (
    <div className="languages" role="group" aria-label="Example language">
      {EXAMPLES.map((option) => (
        <button
          key={option.lang}
          type="button"
          lang={option.lang}
          aria-pressed={option === example}
          onClick={() => onChange(option)}
        >
          {option.name}
        </button>
      ))}
    </div>
  )
}

function Journey({ example }: { example: Example }) {
  const [step, setStep] = useState(0)

  return (
    <div className="journey">
      <ol className="journey__steps">
        {STEPS.map(({ title, body }, index) => (
          <li key={title}>
            <button type="button" aria-pressed={index === step} onClick={() => setStep(index)}>
              <span className="journey__number">{index + 1}</span>
              <span>
                <strong>{title}</strong>
                <span className="journey__body">{body}</span>
              </span>
            </button>
          </li>
        ))}
      </ol>
      <div
        className={`journey__stage journey__stage--${step + 1}`}
        aria-live="polite"
      >
        <div className="journey__scene" key={`${step}-${example.lang}`}>
          {step !== 1 && <Wave seed={step === 0 ? 3 : 11} bars={44} />}
          {step === 1 && <p className="journey__heard" lang={example.lang}>{example.customer}</p>}
          <p className="journey__text" lang={example.lang}>
            {step === 0 ? example.customer : example.agent}
          </p>
        </div>
      </div>
    </div>
  )
}

function MixedWords() {
  const [inEnglish, setInEnglish] = useState({ machine: true, service: true })
  const toggle = (word: keyof typeof inEnglish) =>
    setInEnglish((current) => ({ ...current, [word]: !current[word] }))

  return (
    <article className="tile tile--mix">
      <p className="tile__sentence" lang="hi">
        मेरी{' '}
        <button type="button" onClick={() => toggle('machine')}>
          {inEnglish.machine ? <span lang="en">washing machine</span> : 'कपड़े धोने की मशीन'}
        </button>{' '}
        की{' '}
        <button type="button" onClick={() => toggle('service')}>
          {inEnglish.service ? <span lang="en">service</span> : 'मरम्मत'}
        </button>{' '}
        कब होगी?
      </p>
      <div>
        <h3>Mix in English words</h3>
        <p>
          Say it the way you normally would. Tap a highlighted word to switch it
          between English and Hindi.
        </p>
      </div>
    </article>
  )
}

function Promises() {
  const [promise, setPromise] = useState(PROMISES[0])

  return (
    <article className="tile tile--promises">
      <div>
        <h3>No promises it can’t keep</h3>
        <p>Talket is instructed never to promise these. Pick one to see an example.</p>
      </div>
      <div className="chips" role="group" aria-label="Things Talket won’t promise">
        {PROMISES.map((option) => (
          <button
            key={option.topic}
            type="button"
            aria-pressed={option === promise}
            onClick={() => setPromise(option)}
          >
            {option.topic}
          </button>
        ))}
      </div>
      <div className="chat" aria-live="polite" key={promise.topic}>
        <p className="bubble bubble--customer">{promise.ask}</p>
        <p className="bubble bubble--agent">I can’t confirm that. The team will check it.</p>
      </div>
    </article>
  )
}

function MessageToTicket() {
  const [included, setIncluded] = useState([true, true, true, false])
  const [hasName, hasProduct, hasProblem, hasStart] = included

  return (
    <section className="builder" id="ticket">
      <div className="wrap builder__grid">
        <div>
          <h2>Four details make a clear ticket</h2>
          <p className="builder__intro">
            Tap a detail to add it to the example message or take it out. The
            ticket changes with it.
          </p>
          <div className="chips" role="group" aria-label="Details in the example message">
            {MESSAGE_PARTS.map(({ detail }, index) => (
              <button
                key={detail}
                type="button"
                aria-pressed={included[index]}
                onClick={() =>
                  setIncluded((current) =>
                    current.map((value, i) => (i === index ? !value : value)),
                  )
                }
              >
                {detail}
              </button>
            ))}
          </div>
          <p className="builder__message">
            {MESSAGE_PARTS.map(({ detail, say }, index) => (
              <span key={detail} className={included[index] ? '' : 'is-missing'}>
                {included[index] ? say : '………'}{' '}
              </span>
            ))}
          </p>
        </div>
        <div className="builder__ticket" aria-live="polite">
          <TicketCard
            ticket={{
              id: 'TKT-1042',
              customerId: 'CUS-2087',
              name: hasName ? 'Asha' : null,
              product: hasProduct ? 'Fridge' : null,
              problem: hasProblem ? 'Stopped cooling' : null,
              startedAt: hasStart ? 'Monday' : null,
              language: 'English',
            }}
          />
          <p className="builder__note">
            Example ticket. Talket doesn’t create tickets from recordings yet.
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
        <section className="hero">
          <VoiceRibbon className="hero__ribbon" pulse={example.lang} />
          <div className="wrap hero__inner">
            <div className="hero__intro">
              <h1>Customer care that answers in your language</h1>
              <p>
                Record your problem in Hindi, Marathi or English. Talket replies
                out loud in the same language.
              </p>
              <a className="button" href="#record">
                Record a message
              </a>
            </div>

            <div className="hero__stage">
              <VoiceGel className="hero__gel" pulse={example.lang} />
              <div className="hero__exchange" key={example.lang} aria-live="polite">
                <p className="bubble bubble--customer" lang={example.lang}>
                  {example.customer}
                </p>
                <p className="bubble bubble--agent" lang={example.lang}>
                  {example.agent}
                </p>
              </div>
            </div>

            <div className="hero__picker">
              <p>Example conversation</p>
              <LanguagePicker example={example} onChange={setExample} />
            </div>
          </div>
        </section>

        <section className="record" id="record">
          <div className="wrap record__grid">
            <div>
              <h2>Tell us what happened</h2>
              <p className="record__intro">
                Record up to 30 seconds. Nothing is sent until you choose to send it.
              </p>
              <ul>
                {RECORDER_FEATURES.map(({ icon, text }) => (
                  <li key={icon}>
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d={ICONS[icon]} />
                    </svg>
                    {text}
                  </li>
                ))}
              </ul>
            </div>
            <CustomerCall />
          </div>
        </section>

        <section className="wrap how" id="how">
          <div className="how__top">
            <h2>What happens after you send</h2>
            <LanguagePicker example={example} onChange={setExample} />
          </div>
          <Journey example={example} />
        </section>

        <section className="wrap features" id="features">
          <h2>Made for the way people talk</h2>
          <div className="tiles">
            <MixedWords />
            <article className="tile tile--voices">
              <div>
                <h3>A voice for each language</h3>
                <p>Hindi, Marathi and English replies each use their own voice.</p>
              </div>
              <ul>
                {EXAMPLES.map(({ lang, name }, index) => (
                  <li key={lang}>
                    <span lang={lang}>{name}</span>
                    <Wave seed={5 + index * 17} bars={22} />
                  </li>
                ))}
              </ul>
            </article>
            <Promises />
          </div>
        </section>

        <MessageToTicket />

        <section className="wrap privacy">
          <h2>Where your recording goes</h2>
          <ol>
            <li>
              <h3>Your browser</h3>
              <p>The recording stays here until you send it.</p>
            </li>
            <li>
              <h3>Talket</h3>
              <p>Passes it on without saving it on its server.</p>
            </li>
            <li>
              <h3>Sarvam AI</h3>
              <p>
                Turns it into text and creates the written and spoken reply, under
                its own terms.
              </p>
            </li>
          </ol>
        </section>

        <section className="wrap questions" id="questions">
          <h2>Questions</h2>
          <div>
            {QUESTIONS.map(({ question, answer }) => (
              <details key={question} name="questions">
                <summary>{question}</summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <footer className="closing">
        <VoiceRibbon className="closing__ribbon" />
        <div className="wrap closing__inner">
          <p className="closing__line">
            <span lang="hi">बोलिए।</span> <span lang="mr">बोला.</span> <span>Speak.</span>
          </p>
          <a className="button" href="#record">
            Record a message
          </a>
        </div>
      </footer>
    </div>
  )
}

export default Landing
