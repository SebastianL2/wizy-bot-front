import type { ChatResponse } from '../types/chat'

export function getAssistantMessage(response: ChatResponse): string {
  if (!response.products || response.products.length === 0) {
    return response.message
  }

  const [headline] = response.message.split(':')
  return headline.trim() || response.message
}
