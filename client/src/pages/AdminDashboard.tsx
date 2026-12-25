import { Link } from 'react-router'
import PageShell from '../components/PageShell'

function AdminDashboard() {
  return (
    <PageShell title="Tickets" intro="Problems your customers have reported by voice.">
      <section className="shell__empty">
        <h2>No tickets yet</h2>
        <p>Talket doesn’t save tickets yet. When it does, each one will appear here.</p>
        <Link to="/call">Try a voice message</Link>
      </section>
    </PageShell>
  )
}

export default AdminDashboard
