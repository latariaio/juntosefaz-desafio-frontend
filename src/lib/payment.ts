import type { Payment, PaymentMethod } from './types'

export const methodNames: Record<PaymentMethod, string> = {
  PIX: 'Pix',
  CREDIT_CARD: 'Cartão de crédito',
  DEBIT_CARD: 'Cartão de débito',
}

const brandNames = { visa: 'Visa', mastercard: 'Mastercard', amex: 'American Express', elo: 'Elo', hipercard: 'Hipercard', other: 'Cartão' }

export const cardLabel = (payment: Payment) => `${brandNames[payment.card_brand ?? 'other']} final ${payment.card_last4}`
