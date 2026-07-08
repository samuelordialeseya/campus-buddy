export class AiNotConfiguredError extends Error {
  override name = 'AiNotConfiguredError'
  constructor() {
    super('Add VITE_OPENAI_API_KEY to your .env file to use the AI assistant.')
  }
}

export class AiRequestError extends Error {
  override name = 'AiRequestError'
}

async function openAiComplete(userMessage: string): Promise<string> {
  const key = import.meta.env.VITE_OPENAI_API_KEY as string | undefined
  if (!key?.trim()) throw new AiNotConfiguredError()

  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${key.trim()}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content:
            'You are Campus Buddy AI, a friendly academic assistant for college students. ' +
            'Give clear, accurate, concise answers. Use markdown sparingly (bold bullets). ' +
            'If asked something non-academic, gently steer back to learning.',
        },
        { role: 'user', content: userMessage },
      ],
      temperature: 0.6,
      max_tokens: 900,
    }),
  })

  if (!res.ok) {
    const err = await res.text()
    throw new AiRequestError(err || `API error ${res.status}`)
  }

  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>
  }
  const text = data.choices?.[0]?.message?.content?.trim()
  if (!text) throw new AiRequestError('Empty response from AI')
  return text
}

export async function getAssistantReply(userMessage: string): Promise<string> {
  return openAiComplete(userMessage)
}
