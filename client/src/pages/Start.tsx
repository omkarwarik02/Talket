import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { ApiError, continueAsGuest, getSession } from '../api/client'
import PageShell from '../components/PageShell'
import './Start.css'

/** The way in for new people. Anyone who has been here before goes straight through. */
function Start() {
  const navigate = useNavigate()
  const [status, setStatus] = useState<'checking' | 'ready' | 'starting'>('checking')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const request = new AbortController()
    getSession(request.signal)
      .then(({ signedIn }) => {
        if (signedIn) navigate('/call', { replace: true })
        else setStatus('ready')
      })
      .catch(() => {
        if (!request.signal.aborted) setStatus('ready')
      })
    return () => request.abort()
  }, [navigate])

  const startAsGuest = async () => {
    if (status !== 'ready') return
    setStatus('starting')
    setError(null)
    try {
      await continueAsGuest()
      navigate('/call', { replace: true })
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
    <PageShell title="Get started" intro="No forms to fill in. Talket asks for what it needs by voice.">
      <div className="start">
        <button
          type="button"
          className="start__guest"
          onClick={startAsGuest}
          aria-disabled={status !== 'ready'}
        >
          {status === 'starting' ? 'Opening…' : 'Try without an account'}
        </button>
        <p>Your conversations open only on this device.</p>

        <button type="button" className="start__google" disabled>
          Continue with Google
        </button>
        <p>Coming soon, so you can use Talket on all your devices.</p>

        {error && (
          <p className="start__error" role="alert">
            {error}
          </p>
        )}
      </div>
    </PageShell>
  )
}

export default Start
