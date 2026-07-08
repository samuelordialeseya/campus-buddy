import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { collection, doc, onSnapshot, orderBy, query, setDoc } from 'firebase/firestore'
import { AiNotConfiguredError, AiRequestError, getAssistantReply } from '../lib/ai'
import { getDb } from '../lib/firebase'
import type { ChatMessage } from '../types'
import { useApp } from '../context/useApp'
import { useAuth } from '../context/useAuth'

function newId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 11)}`
}

export function AIChat() {
  const { user } = useAuth()
  const { incrementAiQueries } = useApp()
  const location = useLocation()
  const prefilled = (location.state as { prefilled?: string } | null)?.prefilled
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState(prefilled ?? '')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (prefilled) setInput(prefilled)
  }, [prefilled])

  useEffect(() => {
    if (!user) return
    const db = getDb()
    const q = query(
      collection(db, 'users', user.uid, 'chatMessages'),
      orderBy('createdAt', 'asc'),
    )
    return onSnapshot(q, (snap) => {
      const next: ChatMessage[] = snap.docs.map((x) => {
        const d = x.data()
        return {
          id: x.id,
          role: d.role as ChatMessage['role'],
          content: String(d.content ?? ''),
          createdAt: String(d.createdAt ?? ''),
        }
      })
      setMessages(next)
    })
  }, [user])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const persistMessage = async (msg: ChatMessage) => {
    if (!user) return
    await setDoc(doc(getDb(), 'users', user.uid, 'chatMessages', msg.id), {
      role: msg.role,
      content: msg.content,
      createdAt: msg.createdAt,
    })
  }

  const send = async () => {
    const text = input.trim()
    if (!text || loading || !user) return
    setError(null)
    const userMsg: ChatMessage = {
      id: newId(),
      role: 'user',
      content: text,
      createdAt: new Date().toISOString(),
    }
    setInput('')
    setLoading(true)
    await persistMessage(userMsg)
    incrementAiQueries()
    try {
      const reply = await getAssistantReply(text)
      const assistantMsg: ChatMessage = {
        id: newId(),
        role: 'assistant',
        content: reply,
        createdAt: new Date().toISOString(),
      }
      await persistMessage(assistantMsg)
    } catch (e) {
      if (e instanceof AiNotConfiguredError) {
        setError(e.message)
      } else if (e instanceof AiRequestError) {
        setError(e.message || 'The AI request failed. Try again.')
      } else {
        setError('Something went wrong. Check your connection and API key.')
      }
    } finally {
      setLoading(false)
    }
  }

  const hasKey = Boolean(import.meta.env.VITE_OPENAI_API_KEY?.trim())

  return (
    <div className="cb-page cb-ai-page">
      <header className="cb-page-head">
        <h1>AI Study Assistant</h1>
        <p className="cb-muted">
          Ask questions, request summaries, or get study tips. Conversations sync to your account.
        </p>
        {!hasKey && (
          <p className="cb-ai-warning">
            Configure <code className="cb-code">VITE_OPENAI_API_KEY</code> in <code className="cb-code">.env</code> to
            enable responses.
          </p>
        )}
      </header>

      {error && (
        <div className="cb-banner cb-banner--error" role="alert">
          {error}
        </div>
      )}

      <div className="cb-card cb-chat">
        <div className="cb-chat__messages">
          {messages.length === 0 && (
            <p className="cb-muted cb-chat__empty cb-animate-in">
              Try: &quot;Explain photosynthesis in simple terms&quot; or &quot;Give me study tips for finals.&quot;
            </p>
          )}
          {messages.map((m, i) => (
            <div
              key={m.id}
              className={`cb-bubble cb-bubble--${m.role} cb-animate-in`}
              style={{ animationDelay: `${Math.min(i, 12) * 40}ms` }}
            >
              <div className="cb-bubble__content">{m.content}</div>
            </div>
          ))}
          {loading && <div className="cb-bubble cb-bubble--assistant cb-bubble--typing">Thinking…</div>}
          <div ref={bottomRef} />
        </div>
        <div className="cb-chat__composer">
          <textarea
            className="cb-input cb-chat__input"
            rows={2}
            placeholder="Type your question…"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                void send()
              }
            }}
          />
          <button type="button" className="cb-btn cb-btn--primary" disabled={loading} onClick={() => void send()}>
            Send
          </button>
        </div>
      </div>
    </div>
  )
}
