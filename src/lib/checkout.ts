import { reactive } from 'vue'

// fica fora da tela para o que foi digitado não se perder ao voltar à vitrine
export const customer = reactive({ customer_name: '', customer_email: '' })

// mesmas regras do backend, para avisar antes de enviar (quem decide continua sendo a API)
export function validateCheckout(name: string, email: string) {
  const errors: { customer_name?: string; customer_email?: string } = {}

  if (name.trim().length < 3) errors.customer_name = 'Informe o nome completo.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errors.customer_email = 'E-mail inválido.'

  return errors
}

// a mesma chave é reaproveitada ao recarregar a página, evitando cobrança duplicada
export function paymentKey(orderId: string) {
  const storageKey = `payment-key:${orderId}`
  const key = sessionStorage.getItem(storageKey) ?? crypto.randomUUID()
  sessionStorage.setItem(storageKey, key)

  return key
}

// usada quando o cliente tenta pagar de novo depois de uma recusa
export const discardPaymentKey = (orderId: string) => sessionStorage.removeItem(`payment-key:${orderId}`)
