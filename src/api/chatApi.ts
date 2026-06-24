import type { ChatRequest, ChatResponse } from '../types/chat'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3005'

export async function sendChatMessage(payload: ChatRequest): Promise<ChatResponse> {
  const response = await fetch(`${API_BASE_URL}/api/chat`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })

  if (!response.ok) {
    throw new Error('No se pudo enviar el mensaje. Intenta de nuevo.')
  }

  return (await response.json()) as ChatResponse
}

export async function clearChatSession(sessionId: string): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/api/chat/${sessionId}`, {
    method: 'DELETE',
  })

  if (!response.ok) {
    throw new Error('No se pudo limpiar el chat.')
  }
}
