import type { Ticket } from '../components/TicketCard'

export interface TalkResponse {
  /** Send this with the next message, so Talket remembers the conversation. */
  callId: string
  /** What the customer said. */
  text: string
  language: string | null
  /** The agent's answer. */
  reply: string
  /** The spoken answer, as base64 MP3. */
  audio: string
  /** Null until the customer has said what they need. */
  ticket: Ticket | null
}

/** An error whose message can be shown to the customer. */
export class ApiError extends Error {}

/** Uses the server's own explanation when it sent one. */
async function readError(response: Response) {
  const body = await response.json().catch(() => null)
  return new ApiError(body?.error ?? 'The server didn’t respond properly. Try again.')
}

/** Sent to the window after a message, because the first one makes a new visitor a guest. */
export const TALK_SENT = 'talket:talk-sent'

export async function sendTalk(
  audio: Blob,
  extension: string,
  callId: string | null,
  signal?: AbortSignal,
): Promise<TalkResponse> {
  const form = new FormData()
  if (callId) form.append('callId', callId)
  form.append('audio', audio, `recording.${extension}`)

  const response = await fetch('/api/voice/talk', {
    method: 'POST',
    body: form,
    signal,
  })

  if (!response.ok) throw await readError(response)

  window.dispatchEvent(new Event(TALK_SENT))
  return response.json()
}

/** `subject` is the field that only bots fill in. */
export async function sendContact(message: {
  email: string
  message: string
  subject: string
}): Promise<void> {
  const response = await fetch('/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(message),
  })
  if (!response.ok) throw await readError(response)
}

export interface Session {
  /** True for guests too. */
  signedIn: boolean
  isGuest: boolean
  email: string | null
}

export async function getSession(signal?: AbortSignal): Promise<Session> {
  const response = await fetch('/api/session', { signal })
  if (!response.ok) throw await readError(response)
  return response.json()
}

export async function continueAsGuest(): Promise<void> {
  const response = await fetch('/api/session/guest', { method: 'POST' })
  if (!response.ok) throw await readError(response)
}

export async function signOut(): Promise<void> {
  const response = await fetch('/api/session/sign-out', { method: 'POST' })
  if (!response.ok) throw await readError(response)
}

export async function getTickets(signal?: AbortSignal): Promise<Ticket[]> {
  const response = await fetch('/api/tickets', { signal })
  if (!response.ok) throw await readError(response)
  return (await response.json()).tickets
}

/** Returns the ticket as it is now: waiting for the customer to agree. */
export async function resolveTicket(id: string): Promise<Ticket> {
  const response = await fetch(`/api/tickets/${id}/resolve`, { method: 'POST' })
  if (!response.ok) throw await readError(response)
  return (await response.json()).ticket
}
