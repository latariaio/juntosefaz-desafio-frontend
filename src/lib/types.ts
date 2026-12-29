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
  method: PaymentMethod
  // só o Pix tem código
  pix_code: string | null
  card_brand: CardBrand | null
  card_last4: string | null
  created_at: string
}

export type PaymentMethod = 'PIX' | 'CREDIT_CARD' | 'DEBIT_CARD'
export type CardBrand = 'visa' | 'mastercard' | 'amex' | 'elo' | 'hipercard' | 'other'

export interface PaymentChoice {
  method: PaymentMethod
  card?: { brand: CardBrand; last4: string }
}

export type SimulatorAction = 'approve' | 'decline' | 'cancel'
