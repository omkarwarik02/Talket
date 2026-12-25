import { useRef } from 'react'
import Counter from '../components/reactbits/Counter/Counter'
import Magnet from '../components/reactbits/Magnet/Magnet'
import SpotlightCard from '../components/reactbits/SpotlightCard/SpotlightCard'
import { useRecorder, type RecorderStatus } from '../hooks/useRecorder'
import './CustomerCall.css'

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
  const recorder = useRecorder(waveformRef)
  const { status, seconds, duration, isPlaying, recording, error } = recorder

  const isCapturing = status === 'recording' || status === 'paused'
  const isBusy = status === 'requesting' || status === 'stopping'

  const main = isCapturing
    ? { label: 'Stop', icon: 'stop' as const, action: recorder.stop }
    : status === 'recorded'
      ? {
          label: isPlaying ? 'Pause' : 'Play',
          icon: isPlaying ? ('pause' as const) : ('play' as const),
          action: recorder.togglePlay,
        }
      : { label: 'Record', icon: 'mic' as const, action: recorder.start }

  const startOver = () => {
    recorder.reset()
    mainButtonRef.current?.focus()
  }

  return (
    <main className="call">
      <p className="call__brand">Talket</p>

      <header className="call__intro">
        <h1>Tell us what happened</h1>
        <p>
          Record a message in your own words. You can pause, listen back and
          start over.
        </p>
      </header>

      <SpotlightCard
        className="recorder"
        theme="light"
        spotlightColor="#1c6b52"
        spotlightSize={320}
        intensity={0.4}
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
            {status === 'recorded' && (
              <button type="button" className="text-button" onClick={startOver}>
                Start over
              </button>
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
      </SpotlightCard>
    </main>
  )
}

export default CustomerCall
