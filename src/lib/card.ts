import type { CardBrand } from './types'

// o número completo e o CVV só existem no navegador: nada daqui é enviado nem guardado

export const testCard = { number: '4111 1111 1111 1111', name: 'MARIA TESTE', expiry: '12/34', cvv: '123' }

export type CardForm = typeof testCard

const digits = (value: string) => value.replace(/\D/g, '')

export function cardBrand(number: string): CardBrand {
  const n = digits(number)
  if (/^(606282|3841)/.test(n)) return 'hipercard'
  if (/^(4011|4312|4389|4514|4576|5041|5066|5067|509|6277|6362|6363|650|651|655)/.test(n)) return 'elo'
  if (/^4/.test(n)) return 'visa'
  if (/^(5[1-5]|2[2-7])/.test(n)) return 'mastercard'
  if (/^3[47]/.test(n)) return 'amex'

  return 'other'
}

export function maskNumber(value: string) {
  const n = digits(value).slice(0, 19)
  // o American Express agrupa em 4, 6 e 5
  if (cardBrand(n) === 'amex') return [n.slice(0, 4), n.slice(4, 10), n.slice(10, 15)].filter(Boolean).join(' ')

  return n.replace(/(\d{4})(?=\d)/g, '$1 ')
}

export function maskExpiry(value: string) {
  const n = digits(value).slice(0, 4)

  return n.length > 2 ? `${n.slice(0, 2)}/${n.slice(2)}` : n
}

export const maskCvv = (value: string) => digits(value).slice(0, 4)

// dígito verificador dos cartões (algoritmo de Luhn)
function luhn(number: string) {
  const sum = [...number].reverse().reduce((total, char, i) => {
    const value = Number(char) * (i % 2 ? 2 : 1)

    return total + (value > 9 ? value - 9 : value)
  }, 0)

  return sum % 10 === 0
}

export function validateCard(card: CardForm, now = new Date()) {
  const errors: Partial<CardForm> = {}
  const number = digits(card.number)

  if (number.length < 13 || !luhn(number)) errors.number = 'Número de cartão inválido.'
  if (card.name.trim().length < 3) errors.name = 'Informe o nome como está no cartão.'

  const [, month, year] = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(card.expiry) ?? []
  if (!month) errors.expiry = 'Use o formato MM/AA.'
  // o cartão vale até o último dia do mês
  else if (new Date(2000 + Number(year), Number(month)) <= now) errors.expiry = 'Cartão vencido.'

  const cvvLength = cardBrand(number) === 'amex' ? 4 : 3
  if (card.cvv.length !== cvvLength) errors.cvv = `O CVV tem ${cvvLength} dígitos.`

  return errors
}

// a única parte do cartão que sai do navegador
export const cardSummary = (number: string) => ({ brand: cardBrand(number), last4: digits(number).slice(-4) })
