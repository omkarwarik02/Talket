import TearTicket from './reactbits/TearTicket'
import Wave from './Wave'
import './TicketCard.css'

export type TicketStatus = 'Open' | 'Waiting for customer' | 'Reopened' | 'Closed'

export interface Ticket {
  id: string
  customerId: string
  name: string
  problem: string
  priority: 'High' | 'Medium' | 'Low'
  team: string
  startedAt: string
  language: string
  status: TicketStatus
}

/** While the ticket waits for the customer, tearing off its stub closes it. */
function TicketCard({ ticket, onClose }: { ticket: Ticket; onClose: () => void }) {
  const { id, customerId, name, problem, priority, team, startedAt, language, status } = ticket

  return (
    <article className="ticket" aria-label={`Ticket ${id}`}>
      <TearTicket
        orientation="vertical"
        width={400}
        height={556}
        stubSize={124}
        radius={6}
        holes={20}
        holeSize={7}
        notch={10}
        tearAngle={16}
        stretch={22}
        resistance={0.25}
        rotate={0}
        tilt={false}
        border={false}
        background="#000"
        color="#fff"
        torn={status === 'Closed'}
        disabled={status !== 'Waiting for customer'}
        onTear={onClose}
        ariaLabel="Tear off the stub to close the ticket"
        stub={
          // The customer's voice takes the place of a barcode.
          <div className="ticket__stub">
            <div>
              <p className="ticket__label">Ticket ID</p>
              <p className="ticket__id">{id}</p>
            </div>
            <Wave seed={3} bars={28} />
          </div>
        }
      >
        <div className="ticket__main">
          <p className="ticket__status" role="status">
            {status}
          </p>
          <h3>{problem}</h3>
          <dl>
            <div>
              <dt>Priority</dt>
              <dd>{priority}</dd>
            </div>
            <div>
              <dt>Team</dt>
              <dd>{team}</dd>
            </div>
            <div>
              <dt>Customer</dt>
              <dd>{name}</dd>
            </div>
            <div>
              <dt>Customer ID</dt>
              <dd>{customerId}</dd>
            </div>
            <div>
              <dt>Started</dt>
              <dd>{startedAt}</dd>
            </div>
            <div>
              <dt>Language</dt>
              <dd>{language}</dd>
            </div>
          </dl>
        </div>
      </TearTicket>
    </article>
  )
}

export default TicketCard
