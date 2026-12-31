import { useRef, useState, type FormEvent } from 'react'
import { ApiError, sendContact } from '../api/client'
import './ContactForm.css'

const EMAIL = /^[\w.!#$%&'*+/=?^`{|}~-]+@[a-z\d-]+(\.[a-z\d-]+)+$/i
const MAX_EMAIL = 254
const MAX_MESSAGE = 1000
/** How many characters are left when the counter appears. */
const COUNTER_FROM = 100

function checkEmail(email: string) {
  if (!email) return 'Enter your email address.'
  if (email.length > MAX_EMAIL || !EMAIL.test(email))
    return 'Enter a full email address, such as name@example.com.'
  return null
}

function checkMessage(message: string) {
  if (!message) return 'Write a message.'
  if (message.length > MAX_MESSAGE) return 'Shorten your message to 1,000 characters.'
  return null
}

/** The server checks both fields again and sends the email. */
function ContactForm() {
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [emailError, setEmailError] = useState<string | null>(null)
  const [messageError, setMessageError] = useState<string | null>(null)
  const [status, setStatus] = useState<'ready' | 'sending' | 'sent'>('ready')
  const [error, setError] = useState<string | null>(null)
  const emailRef = useRef<HTMLInputElement>(null)
  const messageRef = useRef<HTMLTextAreaElement>(null)

  const isSending = status === 'sending'
  const charactersLeft = MAX_MESSAGE - message.trim().length

  const clearResult = () => {
    setStatus('ready')
    setError(null)
  }

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isSending) return

    const subject = String(new FormData(event.currentTarget).get('subject') ?? '')
    const contact = { email: email.trim(), message: message.trim(), subject }
    const wrongEmail = checkEmail(contact.email)
    const wrongMessage = checkMessage(contact.message)
    setEmailError(wrongEmail)
    setMessageError(wrongMessage)
    clearResult()
    if (wrongEmail || wrongMessage) {
      const firstWrong = wrongEmail ? emailRef : messageRef
      firstWrong.current?.focus()
      return
    }

    setStatus('sending')
    try {
      await sendContact(contact)
      setEmail('')
      setMessage('')
      setStatus('sent')
    } catch (cause) {
      setError(
        cause instanceof ApiError
          ? cause.message
          : 'Talket couldn’t be reached. Check your connection, then try again.',
      )
      setStatus('ready')
    }
  }

  return (
    <section className="wrap contact">
      <div>
        <h2>Still have a question?</h2>
        <p className="contact__intro">Write to us and we’ll reply by email.</p>
      </div>
      <form className="contact__form" onSubmit={submit} noValidate>
        <div>
          <label htmlFor="contact-email">Email</label>
          <input
            ref={emailRef}
            id="contact-email"
            type="email"
            autoComplete="email"
            required
            readOnly={isSending}
            value={email}
            aria-invalid={emailError !== null}
            aria-describedby={emailError ? 'contact-email-error' : undefined}
            onChange={(event) => {
              setEmail(event.target.value)
              setEmailError(null)
              clearResult()
            }}
          />
          {emailError && (
            <p className="contact__error" id="contact-email-error">
              {emailError}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="contact-message">Message</label>
          <textarea
            ref={messageRef}
            id="contact-message"
            rows={6}
            required
            readOnly={isSending}
            value={message}
            aria-invalid={messageError !== null}
            aria-describedby="contact-message-error contact-message-count"
            // Lets the wheel scroll a long message instead of the page.
            data-lenis-prevent
            onChange={(event) => {
              setMessage(event.target.value)
              setMessageError(null)
              clearResult()
            }}
          />
          {messageError && (
            <p className="contact__error" id="contact-message-error">
              {messageError}
            </p>
          )}
          {charactersLeft <= COUNTER_FROM && (
            <p className="contact__count" id="contact-message-count">
              {charactersLeft >= 0
                ? `Characters left: ${charactersLeft}`
                : `Characters over the limit: ${-charactersLeft}`}
            </p>
          )}
        </div>

        {/* A trap for bots. People never see or reach it. */}
        <div className="contact__trap" aria-hidden="true">
          <label htmlFor="contact-subject">Leave this empty</label>
          <input id="contact-subject" name="subject" type="text" tabIndex={-1} autoComplete="off" />
        </div>

        <div>
          <button type="submit" className="button" aria-disabled={isSending}>
            {isSending ? 'Sending…' : 'Send message'}
          </button>
          <p className="contact__result" role="status">
            {status === 'sent' && 'Message sent. We’ll reply by email.'}
          </p>
          {error && (
            <p className="contact__result" role="alert">
              {error}
            </p>
          )}
        </div>
      </form>
    </section>
  )
}

export default ContactForm
