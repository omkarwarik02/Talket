import './CrashMessage.css'

/** Shown when the whole app has stopped, so it uses nothing else from it. */
function CrashMessage() {
  return (
    <main className="crash" role="alert">
      <h1>Something went wrong</h1>
      <p>Reload the page to carry on.</p>
      <button type="button" onClick={() => window.location.reload()}>
        Reload
      </button>
    </main>
  )
}

export default CrashMessage
