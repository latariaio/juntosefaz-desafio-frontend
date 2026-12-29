import { expect, test } from 'vitest'
import { cardBrand, cardSummary, maskExpiry, maskNumber, testCard, validateCard } from './card'

const now = new Date(2026, 11, 29)

test('aplica as máscaras enquanto o cliente digita', () => {
  expect(maskNumber('4111111111111111')).toBe('4111 1111 1111 1111')
  expect(maskNumber('378282246310005')).toBe('3782 822463 10005')
  expect(maskExpiry('1234')).toBe('12/34')
})

test('reconhece a bandeira', () => {
  expect(cardBrand('5555 5555 5555 4444')).toBe('mastercard')
  expect(cardBrand('378282246310005')).toBe('amex')
  expect(cardBrand('6011111111111117')).toBe('other')
})

test('aceita o cartão fictício e um que vence neste mês', () => {
  expect(validateCard(testCard, now)).toEqual({})
  expect(validateCard({ ...testCard, expiry: '12/26' }, now)).toEqual({})
})

test('aponta número, nome, validade e CVV errados', () => {
  const errors = validateCard({ number: '4111 1111 1111 1112', name: 'A', expiry: '11/26', cvv: '12' }, now)

  expect(Object.keys(errors)).toEqual(['number', 'name', 'expiry', 'cvv'])
  expect(errors.expiry).toBe('Cartão vencido.')
})

test('só a bandeira e os 4 últimos dígitos saem do navegador', () => {
  expect(cardSummary(testCard.number)).toEqual({ brand: 'visa', last4: '1111' })
})
