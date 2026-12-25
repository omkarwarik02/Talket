import { useRef } from 'react'
import Counter from '../components/reactbits/Counter/Counter'
import Magnet from '../components/reactbits/Magnet/Magnet'
import SpotlightCard from '../components/reactbits/SpotlightCard/SpotlightCard'
import SparkRim from '../components/SparkRim'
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
  const replyAudioRef = useRef<HTMLAudioElement>(null)
  const recorder = useRecorder(waveformRef)
  const talk = useTalk()
  const { status, seconds, duration, isPlaying, recording, error } = recorder

  const isCapturing = status === 'recording' || status === 'paused'
  const isBusy = status === 'requesting' || status === 'stopping'
  const isTooLong = isCapturing ? seconds >= MAX_SECONDS : duration >= MAX_SECONDS

  const main = isCapturing
    ? { label: 'Stop', icon: 'stop' as const, action: recorder.stop }
    : status === 'recorded'
      ? {
          label: isPlaying ? 'Pause' : 'Play',
          icon: isPlaying ? ('pause' as const) : ('play' as const),
          action: recorder.togglePlay,
        }
      : { label: 'Record', icon: 'mic' as const, action: recorder.start }

  const sendMessage = () => {
    if (!recording || talk.status === 'sending') return
    // Don't let the recording play over the reply.
    if (isPlaying) recorder.togglePlay()
    talk.send(recording)
  }

  const recordAgain = () => {
    recorder.reset()
    talk.nextMessage()
    mainButtonRef.current?.focus()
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
    mainButtonRef.current?.focus()
  }

  return (
    <div className="call">
      <SpotlightCard
        className="recorder"
        theme="dark"
        spotlightColor="#ffffff"
        spotlightSize={320}
        intensity={0.12}
        data-status={status}
      >
        <div className="recorder__top">
          <p className="recorder__status" role="status">
            <span className="recorder__dot" aria-hidden="true" />
            {STATUS_TEXT[status]}
          </p>
          <div className="recorder__time">
            <div role="timer" aria-label={formatTime(seconds)}>
              <span className="recorder__digits" aria-hidden="true">
                <Counter value={Math.floor(seconds / 60)} minDigits={2} fontSize="inherit" intro={false} />
                <span>:</span>
                <Counter value={seconds % 60} minDigits={2} fontSize="inherit" intro={false} />
              </span>
            </div>
            {status === 'recorded' && duration > 0 && (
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

        <div aria-live="polite">
          {talk.result && (
            <div className="reply" lang={talk.result.language ?? undefined}>
              <p className="reply__who" lang="en">You said</p>
              <p className="reply__customer">{talk.result.text}</p>
              <p className="reply__who" lang="en">Talket replied</p>
              <p className="reply__agent">{talk.result.reply}</p>
              <audio ref={replyAudioRef} src={talk.result.audioUrl} controls autoPlay aria-label="Talket’s reply" />
            </div>
          )}
        </div>

        {talk.status === 'success' && (
          <button type="button" className="send-button" onClick={answer}>
            Reply to Talket
          </button>
        )}
      </SpotlightCard>
    </div>
  )
}

export default CustomerCall
