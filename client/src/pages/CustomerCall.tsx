import { useEffect, useRef } from 'react'
import { Link } from 'react-router'
import ErrorBoundary from '../components/ErrorBoundary'
import Counter from '../components/reactbits/Counter/Counter'
import Magnet from '../components/reactbits/Magnet/Magnet'
import SpotlightCard from '../components/reactbits/SpotlightCard/SpotlightCard'
import SparkRim from '../components/SparkRim'
import TicketCard from '../components/TicketCard'
import { useRecorder, type RecorderStatus } from '../hooks/useRecorder'
import { useTalk } from '../hooks/useTalk'
import './CustomerCall.css'

// Sarvam's transcription endpoint rejects longer audio.
const MAX_SECONDS = 30

const STATUS_TEXT: Record<RecorderStatus, string> = {
  idle: 'Ready to record',
  requesting: 'Waiting for microphone access',
  recording: 'Recording',
  paused: 'Paused',
  stopping: 'Finishing up',
  recorded: 'Recorded',
}

const ICONS = {
  mic: 'M12 15a4 4 0 0 0 4-4V6a4 4 0 0 0-8 0v5a4 4 0 0 0 4 4Zm7-4a1 1 0 1 0-2 0 5 5 0 0 1-10 0 1 1 0 1 0-2 0 7 7 0 0 0 6 6.9V20H9a1 1 0 1 0 0 2h6a1 1 0 1 0 0-2h-2v-2.1a7 7 0 0 0 6-6.9Z',
  stop: 'M8 6h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Z',
  play: 'M8 5.6v12.8a1 1 0 0 0 1.5.86l10.6-6.4a1 1 0 0 0 0-1.72L9.5 4.74A1 1 0 0 0 8 5.6Z',
  pause: 'M8 5h1a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm7 0h1a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1h-1a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z',
}

function Icon({ name }: { name: keyof typeof ICONS }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d={ICONS[name]} />
    </svg>
  )
}

const formatTime = (total: number) =>
  `${Math.floor(total / 60)}:${String(Math.floor(total % 60)).padStart(2, '0')}`

function CustomerCall() {
  const waveformRef = useRef<HTMLDivElement>(null)
  const mainButtonRef = useRef<HTMLButtonElement>(null)
  const chatRef = useRef<HTMLDivElement>(null)
  const replyAudioRef = useRef<HTMLAudioElement>(null)
  const recorder = useRecorder(waveformRef)
  const talk = useTalk()
  const { status, seconds, duration, isPlaying, recording, error } = recorder

  const isCapturing = status === 'recording' || status === 'paused'
  const isBusy = status === 'requesting' || status === 'stopping'
  const isTooLong = isCapturing ? seconds >= MAX_SECONDS : duration >= MAX_SECONDS

  const sendMessage = () => {
    if (!recording || talk.status === 'sending') return
    // Don't let the recording play over the reply.
    if (isPlaying) recorder.togglePlay()
    talk.send(recording)
  }

  const recordAgain = () => {
    recorder.reset()
    talk.nextMessage()
    mainButtonRef.current?.focus({ preventScroll: true })
  }

  const answer = () => {
    // Don't let the microphone pick up Talket's voice.
    replyAudioRef.current?.pause()
    recordAgain()
    recorder.start()
  }

  const startOver = () => {
    recorder.reset()
    talk.reset()
    mainButtonRef.current?.focus({ preventScroll: true })
  }

  const hasReplied = talk.status === 'success'

  // One button in one place: Record, Stop, then Reply.
  const main = isCapturing
    ? { label: 'Stop', icon: 'stop' as const, action: recorder.stop }
    : hasReplied || (status === 'idle' && talk.callId)
      ? { label: 'Reply', icon: 'mic' as const, action: answer }
      : status === 'recorded'
        ? {
            label: isPlaying ? 'Pause' : 'Play',
            icon: isPlaying ? ('pause' as const) : ('play' as const),
            action: recorder.togglePlay,
          }
        : { label: 'Record', icon: 'mic' as const, action: recorder.start }

  const latest = talk.results.at(-1)

  // Brings a new reply into view, with the button still in reach.
  useEffect(() => {
    const chat = chatRef.current
    const card = chat?.closest('.recorder')
    const reply = chat?.lastElementChild
    if (!latest || !chat || !card || !reply) return
    const isStill = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const behavior = isStill ? 'instant' : 'smooth'
    // Beside the controls the chat scrolls by itself. Above them it scrolls with the page.
    const scrollsByItself = getComputedStyle(chat).overflowY === 'auto'
    if (scrollsByItself) chat.scrollTo({ top: chat.scrollHeight, behavior })
    if (scrollsByItself || card.clientHeight < window.innerHeight - 100) {
      card.scrollIntoView({ block: 'nearest', behavior })
    } else {
      reply.scrollIntoView({ block: 'start', behavior })
    }
  }, [latest])

  return (
    <div className="call">
      <SpotlightCard
        className="recorder"
        theme="dark"
        spotlightColor="#ffffff"
        spotlightSize={320}
        intensity={0.12}
        data-status={status}
        data-conversation={latest ? (hasReplied ? 'replied' : 'answering') : undefined}
      >
        {/* Lenis scrolls the page, so it has to leave the wheel alone here. */}
        <div className="chat" ref={chatRef} role="log" aria-label="Conversation" data-lenis-prevent>
          {!latest && (
            <p className="chat__empty">
              <strong>Say what’s wrong, when it started and your name.</strong> Your conversation
              appears here.
            </p>
          )}
          {talk.results.map((result) => (
            <div className="reply" key={result.audioUrl} lang={result.language ?? undefined}>
              <p className="reply__who" lang="en">You said</p>
              <p className="reply__customer">{result.text}</p>
              <p className="reply__who" lang="en">Talket replied</p>
              <p className="reply__agent">{result.reply}</p>
              {result === latest && (
                <audio ref={replyAudioRef} src={result.audioUrl} controls autoPlay aria-label="Talket’s reply" />
              )}
            </div>
          ))}
        </div>

        <div className="recorder__dock">
          <div className="recorder__top">
            <p className="recorder__status" role="status">
              <span className="recorder__dot" aria-hidden="true" />
              {hasReplied ? 'Your turn to reply' : STATUS_TEXT[status]}
            </p>
            <div className="recorder__time">
              <div role="timer" aria-label={formatTime(seconds)}>
                <span className="recorder__digits" aria-hidden="true">
                  <ErrorBoundary fallback={formatTime(seconds)}>
                    <Counter value={Math.floor(seconds / 60)} minDigits={2} fontSize="inherit" intro={false} />
                    <span>:</span>
                    <Counter value={seconds % 60} minDigits={2} fontSize="inherit" intro={false} />
                  </ErrorBoundary>
                </span>
              </div>
              {status === 'recorded' && !hasReplied && duration > 0 && (
                <span className="recorder__duration">of {formatTime(duration)}</span>
              )}
            </div>
          </div>

          <div className="recorder__wave" ref={waveformRef} />

          <div className="recorder__controls">
            <div className="recorder__side">
              {isCapturing && (
                <button
                  type="button"
                  className="text-button"
                  onClick={status === 'paused' ? recorder.resume : recorder.pause}
                >
                  {status === 'paused' ? 'Resume' : 'Pause'}
                </button>
              )}
              {status === 'recorded' && talk.callId && talk.status !== 'success' ? (
                <button type="button" className="text-button" onClick={recordAgain}>
                  Record again
                </button>
              ) : (
                (status === 'recorded' || (status === 'idle' && talk.callId)) && (
                  <button type="button" className="text-button" onClick={startOver}>
                    Start over
                  </button>
                )
              )}
            </div>

            <Magnet padding={48} magnetStrength={5} disabled={isBusy}>
              <button
                ref={mainButtonRef}
                type="button"
                className="main-button"
                onClick={() => {
                  if (!isBusy) main.action()
                }}
                aria-disabled={isBusy}
              >
                <span className="main-button__disc">
                  <SparkRim active={status === 'recording'} />
                  <Icon name={main.icon} />
                </span>
                {main.label}
              </button>
            </Magnet>

            <div className="recorder__side">
              {status === 'recorded' && recording && (
                <a
                  className="text-button"
                  href={recording.url}
                  download={`customer-recording.${recording.extension}`}
                >
                  Download
                </a>
              )}
            </div>
          </div>

          {error && (
            <p className="recorder__error" role="alert">
              {error}
            </p>
          )}

          {isTooLong && (
            <p className="recorder__error" role="alert">
              {isCapturing
                ? 'This message is over 30 seconds, so it can’t be sent. Stop and record a shorter one.'
                : 'This message is too long to send. Start over and keep it under 30 seconds.'}
            </p>
          )}

          {status === 'recorded' && !isTooLong && talk.status !== 'success' && (
            <button
              type="button"
              className="send-button"
              onClick={sendMessage}
              aria-disabled={talk.status === 'sending'}
            >
              {talk.status === 'sending' ? 'Sending message…' : 'Send message'}
            </button>
          )}

          {talk.error && (
            <p className="recorder__error" role="alert">
              {talk.error}
            </p>
          )}
        </div>

        {recorder.microphones.length > 0 && (
          <label className="recorder__mic">
            Microphone
            <select
              value={recorder.microphoneId || recorder.microphones[0].deviceId}
              onChange={(event) => recorder.setMicrophoneId(event.target.value)}
              disabled={isCapturing || isBusy}
            >
              {recorder.microphones.map((mic) => (
                <option key={mic.deviceId} value={mic.deviceId}>
                  {mic.label}
                </option>
              ))}
            </select>
          </label>
        )}
      </SpotlightCard>

      {latest?.ticket && (
        <section className="call__ticket" aria-label="Your ticket">
          <TicketCard ticket={latest.ticket} paper="white" />
          <Link to="/admin">See it on the team dashboard</Link>
        </section>
      )}
    </div>
  )
}

export default CustomerCall
