import type { CSSProperties } from 'react'
import './FlowDiagram.css'

/** The three calls Talket's server makes to Sarvam AI for every message. */
const SERVICES = [
  { title: '2. Listen', model: 'Saaras v4', sends: 'Recording', returns: 'Text, language' },
  { title: '3. Write a reply', model: 'Sarvam 105B', sends: 'Your words', returns: 'Short reply' },
  { title: '4. Speak it', model: 'Bulbul v4 Flash', sends: 'Reply', returns: 'Voice' },
]

/** One arrow. The spark crosses it on its turn: `turn` counts from 0 to 7. */
function Arrow({ label, turn, isReturn = false }: { label: string; turn: number; isReturn?: boolean }) {
  return (
    <div
      className={`flow-arrow${isReturn ? ' flow-arrow--return' : ''}`}
      style={{ '--turn': turn } as CSSProperties}
    >
      <span>{label}</span>
      <i />
    </div>
  )
}

function FlowDiagram() {
  return (
    <figure className="flow">
      <figcaption>
        <h3>What happens after you press send</h3>
        <ol className="flow__steps">
          <li>Your browser sends the recording to Talket’s server.</li>
          <li>Sarvam AI turns the recording into text and works out the language.</li>
          <li>Sarvam AI writes a short reply.</li>
          <li>Sarvam AI turns the reply into speech.</li>
          <li>Talket’s server sends the written and spoken reply back to your browser.</li>
          <li>Talket’s server makes a ticket with its priority and team.</li>
          <li>Coming soon: Talket contacts you by voice once it’s fixed.</li>
        </ol>
      </figcaption>

      {/* The same steps as the list above, drawn. */}
      <div className="flow__drawing" aria-hidden="true">
        <div className="flow__node flow__browser">
          <strong>Your browser</strong>
          <span>Records you and plays the reply</span>
        </div>

        <div className="flow__link">
          <Arrow label="1. Recording" turn={0} />
          <Arrow label="5. Text and voice" turn={7} isReturn />
        </div>

        <div className="flow__node flow__server">
          <strong>Talket’s server</strong>
          <span>Saves the conversation as text and makes your ticket, but doesn’t save your recording</span>
        </div>

        <div className="flow__services">
          {SERVICES.map(({ title, model, sends, returns }, index) => (
            <div className="flow__service" key={title}>
              <div>
                <Arrow label={sends} turn={index * 2 + 1} />
                <Arrow label={returns} turn={index * 2 + 2} isReturn />
              </div>
              <div className="flow__node">
                <strong>{title}</strong>
                <span>Sarvam AI, {model}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="flow__node flow__next">
          <strong>Coming soon</strong>
          <span>Talket contacts you by voice once it’s fixed</span>
        </div>
      </div>
    </figure>
  )
}

export default FlowDiagram
