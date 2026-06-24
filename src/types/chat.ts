export interface Product {
  title: string
  price: number
  currency: string
  embeddingText: string
  url: string
  imageUrl: string
  productType: string
  discount: string
  variants: string
}

export interface ChatMetadata {
  sessionId?: string
  totalTokens?: number
  functionsExecuted?: string[]
}

export interface ChatResponse {
  message: string
  products?: Product[]
  metadata?: ChatMetadata
}

export interface ChatRequest {
  message: string
  sessionId?: string
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  text: string
  products?: Product[]
}
