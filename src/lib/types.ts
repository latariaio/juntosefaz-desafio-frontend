export interface Product {
  id: string
  slug: string
  name: string
  description: string
  price_cents: number
  category: string
}

export type OrderItem = Pick<Product, 'slug' | 'name' | 'price_cents'>

export interface Order {
  id: string
  status: 'PENDING' | 'PAID' | 'FAILED' | 'CANCELLED'
  total_cents: number
  created_at: string
  items: OrderItem[]
}

export interface Payment {
  id: string
  order_id: string
  status: 'PENDING' | 'APPROVED' | 'DECLINED' | 'FAILED' | 'CANCELLED'
  amount_cents: number
  pix_code: string
  created_at: string
}

export type SimulatorAction = 'approve' | 'decline' | 'cancel'

export type CardBrand = 'visa' | 'mastercard' | 'amex' | 'elo' | 'hipercard' | 'other'
