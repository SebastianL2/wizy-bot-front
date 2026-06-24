import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { useMutation } from '@tanstack/react-query'
import { clearChatSession, sendChatMessage } from './api/chatApi'
import { getAssistantMessage } from './utils/chatMessage'
import type { ChatMessage } from './types/chat'
import './App.css'

const SESSION_STORAGE_KEY = 'wizbot-chat-session-id'

function createId() {
  return crypto.randomUUID()
}

function App() {
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [sessionId, setSessionId] = useState<string | null>(
    localStorage.getItem(SESSION_STORAGE_KEY),
  )

  const chatMutation = useMutation({
    mutationFn: sendChatMessage,
    onSuccess: (response) => {
      const assistantText = getAssistantMessage(response)
      const nextSessionId = response.metadata?.sessionId

      if (nextSessionId) {
        setSessionId(nextSessionId)
        localStorage.setItem(SESSION_STORAGE_KEY, nextSessionId)
      }

      setMessages((previous) => [
        ...previous,
        {
          id: createId(),
          role: 'assistant',
          text: assistantText,
          products: response.products,
        },
      ])
    },
  })

  const clearMutation = useMutation({
    mutationFn: clearChatSession,
    onSettled: () => {
      setSessionId(null)
      localStorage.removeItem(SESSION_STORAGE_KEY)
      setMessages([])
    },
  })

  const isSending = chatMutation.isPending
  const canSend = input.trim().length > 0 && !isSending

  const placeholder = useMemo(
    () =>
      'Preguntas ejemplo: "I am looking for a phone", "What is the price of the watch in Euros"',
    [],
  )

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmed = input.trim()
    if (!trimmed) return

    setMessages((previous) => [
      ...previous,
      {
        id: createId(),
        role: 'user',
        text: trimmed,
      },
    ])

    setInput('')
    chatMutation.mutate({
      message: trimmed,
      sessionId: sessionId ?? undefined,
    })
  }

  const handleNewChat = () => {
    if (!sessionId) {
      setMessages([])
      return
    }

    clearMutation.mutate(sessionId)
  }

  return (
    <main className="chat-page">
      <section className="chat-shell">
        <header className="chat-header">
          <h1>WizBot Chat</h1>
          <button
            type="button"
            className="new-chat-button"
            onClick={handleNewChat}
            disabled={clearMutation.isPending}
          >
            Nuevo chat
          </button>
        </header>

        <section className="messages" aria-live="polite">
          {messages.length === 0 ? (
            <article className="empty-state">
              <h2>Empieza una conversacion</h2>
              <p>
                Puedes pedir productos, precios o conversiones de moneda. Ejemplo: How many
                Canadian Dollars are 350 Euros
              </p>
            </article>
          ) : null}

          {messages.map((message) => (
            <article
              className={`message-bubble ${message.role === 'user' ? 'is-user' : 'is-assistant'}`}
              key={message.id}
            >
              <p>{message.text}</p>

              {message.products && message.products.length > 0 ? (
                <div className="products-grid">
                  {message.products.map((product) => (
                    <article className="product-card" key={`${product.url}-${product.variants}`}>
                      <div className="product-image-wrapper">
                        <img src={product.imageUrl} alt={product.title} className="product-image" />
                        {product.discount === '1' ? (
                          <span className="discount-pill">Descuento</span>
                        ) : null}
                      </div>

                      <div className="product-content">
                        <h3>{product.title}</h3>
                        <p className="product-price">
                          {product.price} {product.currency}
                        </p>
                        <p>
                          <strong>Tipo:</strong> {product.productType}
                        </p>
                        <p>
                          <strong>Variantes:</strong> {product.variants || 'No especificado'}
                        </p>
                        <p>
                          <strong>Descripcion:</strong> {product.embeddingText}
                        </p>
                        <a href={product.url} target="_blank" rel="noreferrer">
                          Ver producto
                        </a>
                      </div>
                    </article>
                  ))}
                </div>
              ) : null}
            </article>
          ))}

          {isSending ? <article className="message-bubble is-assistant">Escribiendo...</article> : null}
        </section>

        {chatMutation.isError ? (
          <p className="status-message error">{(chatMutation.error as Error).message}</p>
        ) : null}

        {clearMutation.isError ? (
          <p className="status-message error">{(clearMutation.error as Error).message}</p>
        ) : null}

        <form className="composer" onSubmit={handleSubmit}>
          <label htmlFor="chat-input" className="sr-only">
            Mensaje
          </label>
          <textarea
            id="chat-input"
            rows={2}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder={placeholder}
          />
          <button type="submit" disabled={!canSend}>
            Enviar
          </button>
        </form>
      </section>
    </main>
  )
}

export default App
