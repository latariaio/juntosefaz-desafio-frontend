// @vitest-environment jsdom
import { beforeEach, expect, test } from 'vitest'
import { discardAttempt, newAttempt, savedAttempt, validateCheckout } from './checkout'

beforeEach(() => sessionStorage.clear())

test('aponta nome curto e e-mail inválido', () => {
  expect(Object.keys(validateCheckout(' a ', 'sem-arroba'))).toEqual(['customer_name', 'customer_email'])
})

test('aceita dados válidos', () => {
  expect(validateCheckout('Maria Teste', 'maria@example.com')).toEqual({})
})

test('guarda a chave junto com a forma escolhida, para repetir a mesma chamada', () => {
  const attempt = newAttempt('pedido-1', { method: 'CREDIT_CARD', card: { brand: 'visa', last4: '1111' } })

  expect(savedAttempt('pedido-1')).toEqual(attempt)
  expect(newAttempt('pedido-1', { method: 'PIX' }).key).not.toBe(attempt.key)
  discardAttempt('pedido-1')
  expect(savedAttempt('pedido-1')).toBeUndefined()
})
