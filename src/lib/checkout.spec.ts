// @vitest-environment jsdom
import { beforeEach, expect, test } from 'vitest'
import { discardPaymentKey, paymentKey, validateCheckout } from './checkout'

beforeEach(() => sessionStorage.clear())

test('aponta nome curto e e-mail inválido', () => {
  expect(Object.keys(validateCheckout(' a ', 'sem-arroba'))).toEqual(['customer_name', 'customer_email'])
})

test('aceita dados válidos', () => {
  expect(validateCheckout('Maria Teste', 'maria@example.com')).toEqual({})
})

test('reaproveita a chave de pagamento até ela ser descartada', () => {
  const key = paymentKey('pedido-1')

  expect(paymentKey('pedido-1')).toBe(key)
  discardPaymentKey('pedido-1')
  expect(paymentKey('pedido-1')).not.toBe(key)
})
