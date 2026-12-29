import { reactive } from 'vue'
import type { PaymentChoice } from './types'

// fica fora da tela para o que foi digitado não se perder ao voltar à vitrine
export const customer = reactive({ customer_name: '', customer_email: '' })

// mesmas regras do backend, para avisar antes de enviar (quem decide continua sendo a API)
export function validateCheckout(name: string, email: string) {
  const errors: { customer_name?: string; customer_email?: string } = {}

  if (name.trim().length < 3) errors.customer_name = 'Informe o nome completo.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errors.customer_email = 'E-mail inválido.'

  return errors
}

interface PaymentAttempt {
  key: string
  choice: PaymentChoice
}

const attemptKey = (orderId: string) => `payment:${orderId}`

// a forma escolhida e a chave ficam juntas: ao recarregar a página a chamada é repetida igual,
// sem cobrar de novo
export function savedAttempt(orderId: string): PaymentAttempt | undefined {
  return JSON.parse(sessionStorage.getItem(attemptKey(orderId)) ?? 'null') ?? undefined
}

// escolher de novo gera uma chave nova (a API recusa a mesma chave com outra forma)
export function newAttempt(orderId: string, choice: PaymentChoice): PaymentAttempt {
  const attempt = { key: crypto.randomUUID(), choice }
  sessionStorage.setItem(attemptKey(orderId), JSON.stringify(attempt))

  return attempt
}

export const discardAttempt = (orderId: string) => sessionStorage.removeItem(attemptKey(orderId))
