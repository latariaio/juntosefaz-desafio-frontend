// @vitest-environment jsdom
import { beforeEach, expect, test } from 'vitest'
import { addToCart, cartItems, cartTotal, clearCart, removeFromCart, syncCart } from './cart'

const ebook = { id: '1', slug: 'ebook-node', name: 'E-book', description: '', price_cents: 3990, category: 'E-books' }
const curso = { id: '2', slug: 'curso-sql', name: 'Curso', description: '', price_cents: 8990, category: 'E-books' }

beforeEach(() => clearCart())

test('soma os produtos sem repetir o mesmo', () => {
  addToCart(ebook)
  addToCart(ebook)
  addToCart(curso)

  expect(cartItems.value).toHaveLength(2)
  expect(cartTotal.value).toBe(12980)
})

test('remove um produto', () => {
  addToCart(ebook)
  removeFromCart('ebook-node')

  expect(cartItems.value).toEqual([])
})

test('atualiza o preço e tira o que saiu da loja', () => {
  addToCart(ebook)
  addToCart(curso)
  syncCart([{ ...ebook, price_cents: 100 }])

  expect(cartTotal.value).toBe(100)
  expect(cartItems.value).toHaveLength(1)
})
