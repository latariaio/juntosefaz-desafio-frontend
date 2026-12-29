import type { Order, Payment, PaymentChoice, Product, SimulatorAction } from './types'

export class ApiError extends Error {
  status: number
  fields: Record<string, string>

  constructor(status: number, message: string, fields: Record<string, string> = {}) {
    super(message)
    this.status = status
    this.fields = fields
  }
}

// vazio: a API responde no mesmo endereço da loja (Vite e nginx repassam /api)
const API_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '')

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response
  try {
    response = await fetch(`${API_URL}/api${path}`, {
      ...init,
      headers: { 'Content-Type': 'application/json', ...init?.headers },
    })
  } catch {
    throw new ApiError(0, 'Sem conexão. Verifique a internet e tente novamente.')
  }

  const body = await response.json().catch(() => null)
  if (!response.ok || !body) {
    const errors: { field: string; message: string }[] = body?.errors ?? []
    throw new ApiError(
      response.status,
      body?.message ?? 'Não foi possível falar com o servidor.',
      Object.fromEntries(errors.map((e) => [e.field, e.message])),
    )
  }

  return body.data as T
}

const post = <T>(path: string, data: object, headers?: Record<string, string>) =>
  request<T>(path, { method: 'POST', body: JSON.stringify(data), headers })

export const api = {
  listProducts: (filters: { search?: string; category?: string } = {}) => {
    const query = new URLSearchParams(Object.entries(filters).filter(([, value]) => value)).toString()
    return request<Product[]>(`/products${query ? `?${query}` : ''}`)
  },
  getProduct: (slug: string) => request<Product>(`/products/${encodeURIComponent(slug)}`),
  createOrder: (data: { product_slugs: string[]; customer_name: string; customer_email: string }) =>
    post<Order>('/orders', data),
  getOrder: (id: string) => request<Order>(`/orders/${encodeURIComponent(id)}`),
  createPayment: (orderId: string, idempotencyKey: string, choice: PaymentChoice) =>
    post<Payment>('/payments', { order_id: orderId, ...choice }, { 'Idempotency-Key': idempotencyKey }),
  getPayment: (id: string) => request<Payment>(`/payments/${encodeURIComponent(id)}`),
  simulate: (paymentId: string, action: SimulatorAction) =>
    post<Payment>(`/simulator/payments/${encodeURIComponent(paymentId)}`, { action }),
}
