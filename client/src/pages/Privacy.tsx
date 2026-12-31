import PageShell from '../components/PageShell'
import './Privacy.css'

const CONTACT = 'omkarwarik1204@gmail.com'

/** Describes what the code does. Change it whenever Talket saves or sends something new. */
function Privacy() {
  return (
    <PageShell title="Privacy" intro="What Talket saves, what it sends to others, and how to have it deleted.">
      <div className="privacy">
        <h2>Your voice</h2>
        <p>
          A recording stays in your browser until you press “Send message”. Our server then passes it
          to Sarvam AI, which turns it into text. We don’t store the recording on our server.
        </p>
        <p>
          We also send Sarvam AI the text of your conversation, so it can write a reply, speak it and
          fill in your ticket. Sarvam AI may keep what it receives. Its{' '}
          <a href="https://www.sarvam.ai/privacy-policy">privacy policy</a> explains more.
        </p>

        <h2>What we save</h2>
        <p>Our database keeps:</p>
        <ul>
          <li>the text of what you said and what Talket replied, with the time</li>
          <li>
            your ticket: the problem, its priority, team and status, the language you spoke, and your
            name and when the problem started if you said them
          </li>
          <li>a random ID for you, and when you first used Talket</li>
          <li>a scrambled copy of your login code, and when it runs out</li>
          <li>if you sign in with Google, your Google account ID and email address</li>
        </ul>
        <p>
          To limit how many messages one person can send, the server remembers your IP address for up to
          a day. It isn’t saved in the database. If something breaks, the server’s error log can include
          text from your conversation.
        </p>

        <h2>Messages you write to us</h2>
        <p>
          When you use the form on the home page, our server passes your email address and message to
          Resend, which emails them to us. We don’t save them in our database, but they stay in our
          inbox and Resend may keep a copy. Its{' '}
          <a href="https://resend.com/legal/privacy-policy">privacy policy</a> explains more.
        </p>

        <h2>Google sign-in</h2>
        <p>
          Google gives us your account ID and email address. We don’t ask for your name, photo, contacts
          or anything else, and we never see your password.
        </p>

        <h2>Cookies</h2>
        <p>
          One cookie keeps you logged in, as a guest or with Google. It holds a random code and lasts up
          to 180 days. While you sign in with Google, a second cookie protects the sign-in for up to 10
          minutes. Talket has no ads and no tracking.
        </p>

        <h2>Deleting your data</h2>
        <p>
          <strong>Guests:</strong> press “Log out” and your conversations and tickets are deleted from our
          database straight away. Closing the browser or clearing your cookies doesn’t delete them.
        </p>
        <p>
          <strong>Google accounts:</strong> logging out keeps your data, so it’s there when you come back.
          To have it deleted, email us from the same address.
        </p>
        <p>
          We don’t delete anything automatically after a set time. For any deletion request, write to{' '}
          <a href={`mailto:${CONTACT}`}>{CONTACT}</a>. If you were a guest, include your ticket number,
          such as TKT-1042.
        </p>
        <p>
          <strong>Messages from the form:</strong> to have one deleted, email us from the address you
          entered in the form.
        </p>

        <p className="privacy__date">Last updated 30 December 2026</p>
      </div>
    </PageShell>
  )
}

export default Privacy
