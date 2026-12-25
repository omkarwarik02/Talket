import { useState } from 'react'
import PageShell from '../components/PageShell'
import type { Ticket } from '../components/TicketCard'
import './AdminDashboard.css'

const SAMPLES: Omit<Ticket, 'priority' | 'team'>[] = [
  { id: 'TKT-1042', customerId: 'CUS-2087', name: 'Asha', problem: 'Fridge not cooling', startedAt: '2 days ago', language: 'Hindi', status: 'Open' },
  { id: 'TKT-1041', customerId: 'CUS-1960', name: 'Sameer', problem: 'Order not delivered', startedAt: 'Monday', language: 'Marathi', status: 'Reopened' },
  { id: 'TKT-1040', customerId: 'CUS-1874', name: 'Neha', problem: 'Washing machine stops', startedAt: 'Yesterday', language: 'English', status: 'Waiting for customer' },
  { id: 'TKT-1039', customerId: 'CUS-1702', name: 'Ravi', problem: 'AC making noise', startedAt: 'Last week', language: 'Hindi', status: 'Closed' },
]

function AdminDashboard() {
  const [tickets, setTickets] = useState(SAMPLES)

  const markResolved = (id: string) =>
    setTickets((current) =>
      current.map((ticket) =>
        ticket.id === id ? { ...ticket, status: 'Waiting for customer' } : ticket,
      ),
    )

  return (
    <PageShell
      title="Tickets"
      intro="These are sample tickets. Real ones will appear here once Talket can save them."
    >
      <ul className="tickets">
        {tickets.map(({ id, customerId, name, problem, startedAt, language, status }) => {
          const canResolve = status === 'Open' || status === 'Reopened'
          return (
            <li key={id} className={status === 'Closed' ? 'is-closed' : undefined}>
              <div>
                <h2>{problem}</h2>
                <p>
                  {name}, {language}, since {startedAt.toLowerCase().replace('monday', 'Monday')}
                </p>
                <p>
                  {id} <span>{customerId}</span>
                </p>
              </div>
              <div className="tickets__state">
                <p role="status">{status}</p>
                {canResolve && (
                  <button type="button" onClick={() => markResolved(id)} aria-label={`Mark ${id} resolved`}>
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
