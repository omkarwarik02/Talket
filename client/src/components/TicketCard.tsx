import TearTicket from './reactbits/TearTicket'
import Wave from './Wave'
import './TicketCard.css'

export type TicketStatus = 'Open' | 'Waiting for customer' | 'Reopened' | 'Closed'

export interface Ticket {
  id: string
  customerId: string
  /** Null until the customer has said it. */
  name: string | null
  problem: string
  priority: 'High' | 'Medium' | 'Low'
  team: string | null
  startedAt: string | null
  language: string | null
  status: TicketStatus
}

const NOT_SAID = 'Not said yet'

/**
 * While the ticket waits for the customer, tearing off its stub closes it, if `onClose` is given.
 * The paper is black, or white for black pages.
 */
function TicketCard({
  ticket,
  onClose,
  paper = 'black',
}: {
  ticket: Ticket
  onClose?: () => void
  paper?: 'black' | 'white'
}) {
  const { id, customerId, name, problem, priority, team, startedAt, language, status } = ticket

  return (
    <article className={`ticket ticket--${paper}`} aria-label={`Ticket ${id}`}>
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
        background={paper === 'black' ? '#000' : '#fff'}
        color={paper === 'black' ? '#fff' : '#000'}
        torn={status === 'Closed'}
        disabled={!onClose || status !== 'Waiting for customer'}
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
              <dd>{team ?? 'Support'}</dd>
            </div>
            <div>
              <dt>Customer</dt>
              <dd>{name ?? NOT_SAID}</dd>
            </div>
            <div>
              <dt>Customer ID</dt>
              <dd>{customerId}</dd>
            </div>
            <div>
              <dt>Started</dt>
              <dd>{startedAt ?? NOT_SAID}</dd>
            </div>
            <div>
              <dt>Language</dt>
              <dd>{language ?? NOT_SAID}</dd>
            </div>
          </dl>
        </div>
      </TearTicket>
    </article>
  )
}

export default TicketCard
