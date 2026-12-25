export interface TalkResponse {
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
  signal?: AbortSignal,
): Promise<TalkResponse> {
  const form = new FormData()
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
