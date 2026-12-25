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
}

/** An error whose message can be shown to the customer. */
export class ApiError extends Error {}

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

  if (!response.ok) {
    const body = await response.json().catch(() => null)
    throw new ApiError(body?.error ?? 'The server didn’t respond properly. Try again.')
  }

  return response.json()
}

/** Whether this browser already belongs to someone, guests included. */
export async function getSession(signal?: AbortSignal): Promise<{ signedIn: boolean }> {
  const response = await fetch('/api/session', { signal })
  if (!response.ok) throw new ApiError('The server didn’t respond properly. Try again.')
  return response.json()
}

export async function continueAsGuest(): Promise<void> {
  const response = await fetch('/api/session/guest', { method: 'POST' })
  if (!response.ok) throw new ApiError('The server didn’t respond properly. Try again.')
}
