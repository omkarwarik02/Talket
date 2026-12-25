import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { getSession, signOut, type Session } from '../api/client'
import './Account.css'

/** Who is using Talket on this browser, and the way out. New visitors see nothing. */
function Account() {
  const navigate = useNavigate()
  const [session, setSession] = useState<Session | null>(null)
  const [isAsking, setIsAsking] = useState(false)
  const [hasFailed, setHasFailed] = useState(false)

  useEffect(() => {
    const request = new AbortController()
    // The page works without this, so a failure only hides the buttons.
    getSession(request.signal).then(setSession, () => {})
    return () => request.abort()
  }, [])

  if (!session?.signedIn) return null

  const logOut = async () => {
    setHasFailed(false)
    try {
      await signOut()
      navigate('/')
    } catch {
      setHasFailed(true)
    }
  }

  return (
    <div className="account">
      <div className="account__links">
        {session.isGuest ? (
          <a href="/api/session/google">Sign in with Google</a>
        ) : (
          <span>{session.email}</span>
        )}
        <button
          type="button"
          aria-expanded={session.isGuest ? isAsking : undefined}
          onClick={() => (session.isGuest ? setIsAsking((asking) => !asking) : logOut())}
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
