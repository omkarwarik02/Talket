import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { ApiError, getTickets, resolveTicket } from '../api/client'
import PageShell from '../components/PageShell'
import type { Ticket } from '../components/TicketCard'
import './AdminDashboard.css'

/** Shown until this visitor has a ticket of their own. */
const SAMPLES: Ticket[] = [
  { id: 'TKT-1042', customerId: 'CUS-2087', name: 'Asha', problem: 'Fridge not cooling', priority: 'High', team: 'Repairs', startedAt: '2 days ago', language: 'Hindi', status: 'Open' },
  { id: 'TKT-1041', customerId: 'CUS-1960', name: 'Sameer', problem: 'Order not delivered', priority: 'Medium', team: 'Delivery', startedAt: 'Monday', language: 'Marathi', status: 'Reopened' },
  { id: 'TKT-1040', customerId: 'CUS-1874', name: 'Neha', problem: 'Washing machine stops', priority: 'High', team: 'Repairs', startedAt: 'yesterday', language: 'English', status: 'Waiting for customer' },
  { id: 'TKT-1039', customerId: 'CUS-1702', name: 'Ravi', problem: 'AC making noise', priority: 'Low', team: 'Repairs', startedAt: 'last week', language: 'Hindi', status: 'Closed' },
]

/** The paper shows whose turn it is: white for the team, black for the customer, torn when closed. */
const PAPER: Record<Ticket['status'], string> = {
  Open: 'is-team',
  Reopened: 'is-team',
  'Waiting for customer': 'is-customer',
  Closed: 'is-closed',
}

function AdminDashboard() {
  const [tickets, setTickets] = useState<Ticket[] | null>(null)
  const [isSample, setIsSample] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const request = new AbortController()
    getTickets(request.signal)
      .then((own) => {
        setIsSample(own.length === 0)
        setTickets(own.length === 0 ? SAMPLES : own)
      })
      .catch(() => {
        if (!request.signal.aborted) {
          setError('The tickets couldn’t be loaded. Check your connection, then refresh the page.')
        }
      })
    return () => request.abort()
  }, [])

  const markResolved = async (ticket: Ticket) => {
    setError(null)
    try {
      const updated: Ticket = isSample
        ? { ...ticket, status: 'Waiting for customer' }
        : await resolveTicket(ticket.id)
      setTickets((current) => current && current.map((t) => (t.id === updated.id ? updated : t)))
    } catch (cause) {
      setError(
        cause instanceof ApiError
          ? cause.message
          : 'The ticket wasn’t updated. Check your connection, then try again.',
      )
    }
  }

  return (
    <PageShell
      title="Tickets"
      intro={
        isSample
          ? 'These are sample tickets. Tell Talket about a problem and your own ticket appears here.'
          : 'Tickets Talket has made from your conversations.'
      }
    >
      <Link className="tickets__record" to="/call">
        Record a message
      </Link>
      {error && (
        <p className="tickets__error" role="alert">
          {error}
        </p>
      )}
      {!tickets && !error && <p role="status">Loading tickets…</p>}
      <ul className="tickets">
        {tickets?.map((ticket) => {
          const { id, customerId, name, problem, priority, team, startedAt, language, status } = ticket
          const canResolve = status === 'Open' || status === 'Reopened'
          return (
            <li key={id} className={PAPER[status]}>
              <div className="tickets__main">
                <h2>{problem}</h2>
                <p>
                  {[`${priority} priority`, team, name, language, startedAt && `started ${startedAt}`]
                    .filter(Boolean)
                    .join(', ')}
                </p>
                <p>
                  {id} <span>{customerId}</span>
                </p>
              </div>
              <div className="tickets__state">
                <p role="status">{status}</p>
                {canResolve && (
                  <button type="button" onClick={() => markResolved(ticket)} aria-label={`Mark ${id} resolved`}>
                    Mark resolved
                  </button>
                )}
              </div>
            </li>
          )
        })}
      </ul>
    </PageShell>
  )
}

export default AdminDashboard
