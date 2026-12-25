import Wave from './Wave'
import './TicketCard.css'

/** Details are null until the customer has given them. */
export interface Ticket {
  id: string
  customerId: string
  name: string | null
  product: string | null
  problem: string | null
  startedAt: string | null
  language: string
}

function TicketCard({ ticket }: { ticket: Ticket }) {
  const { id, customerId, name, product, problem, startedAt, language } = ticket
  const missing = [name, product, problem, startedAt].filter((detail) => !detail).length

  return (
    <article className="ticket" aria-label={`Ticket ${id}`}>
      <div className="ticket__main">
        <header>
          <p className="ticket__brand">Talket</p>
          <p className={`ticket__status${missing ? '' : ' is-complete'}`}>
            {missing
              ? `${missing} ${missing === 1 ? 'detail' : 'details'} missing`
              : 'Ready for the team'}
          </p>
        </header>

        <div className="ticket__issue">
          <p className={product ? undefined : 'is-empty'}>{product ?? 'Which product?'}</p>
          <h3 className={problem ? undefined : 'is-empty'}>{problem ?? 'What went wrong?'}</h3>
        </div>

        <dl>
          <div>
            <dt>Customer</dt>
            <dd className={name ? undefined : 'is-empty'}>{name ?? 'Not given'}</dd>
          </div>
          <div>
            <dt>Customer ID</dt>
            <dd>{customerId}</dd>
          </div>
          <div>
            <dt>Started</dt>
            <dd className={startedAt ? undefined : 'is-empty'}>{startedAt ?? 'Not given'}</dd>
          </div>
          <div>
            <dt>Language</dt>
            <dd>{language}</dd>
          </div>
        </dl>
      </div>

      {/* The customer's voice takes the place of a barcode. */}
      <footer className="ticket__stub">
        <div>
          <p className="ticket__label">Ticket ID</p>
          <p className="ticket__id">{id}</p>
        </div>
        <Wave seed={3} bars={32} />
      </footer>
    </article>
  )
}

export default TicketCard
