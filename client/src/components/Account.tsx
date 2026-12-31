import { useEffect, useState, type ReactNode } from 'react'
import { getSession, signOut, TALK_SENT, type Session } from '../api/client'
import './Account.css'

/** Who is using Talket on this browser, and the way out. */
function Account({
  isBrief = false,
  visitor = null,
  onAsk,
}: {
  /** Shows only the way out. */
  isBrief?: boolean
  /** What people who aren't logged in see instead. */
  visitor?: ReactNode
  /** Called when a guest is asked to confirm. */
  onAsk?: () => void
}) {
  const [session, setSession] = useState<Session | null>(null)
  const [isAsking, setIsAsking] = useState(false)
  const [hasFailed, setHasFailed] = useState(false)

  useEffect(() => {
    const request = new AbortController()
    // The page works without this, so a failure only hides the buttons.
    getSession(request.signal).then(setSession, () => {})
    return () => request.abort()
  }, [])

  const isSignedIn = session?.signedIn ?? false

  useEffect(() => {
    if (isSignedIn) return
    const check = () => {
      getSession().then(setSession, () => {})
    }
    window.addEventListener(TALK_SENT, check)
    return () => window.removeEventListener(TALK_SENT, check)
  }, [isSignedIn])

  if (!session?.signedIn) return visitor

  const logOut = async () => {
    setHasFailed(false)
    try {
      await signOut()
      // A full load, so nothing from the conversation stays on the page.
      window.location.assign('/')
    } catch {
      setHasFailed(true)
    }
  }

  const ask = () => {
    setIsAsking(!isAsking)
    onAsk?.()
  }

  return (
    <div className="account">
      <div className="account__links">
        {!isBrief &&
          (session.isGuest ? (
            <a href="/api/session/google">Sign in with Google</a>
          ) : (
            <span>{session.email}</span>
          ))}
        <button
          type="button"
          aria-expanded={session.isGuest ? isAsking : undefined}
          onClick={session.isGuest ? ask : logOut}
        >
          Log out
        </button>
      </div>

      {isAsking && (
        <div className="account__warning" role="alert">
          <p>
            You’re using Talket as a guest, so you can’t log back in. Your conversations and tickets
            will be deleted.
          </p>
          <button type="button" onClick={logOut}>
            Delete and log out
          </button>
          <button type="button" onClick={() => setIsAsking(false)}>
            Stay
          </button>
        </div>
      )}
      {hasFailed && (
        <p className="account__warning" role="alert">
          You’re still logged in. Check your connection, then try again.
        </p>
      )}
    </div>
  )
}

export default Account
