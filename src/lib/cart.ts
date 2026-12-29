import { computed, ref, watch } from 'vue'
import type { Product } from './types'

// produtos digitais: um de cada, sem quantidade
const STORAGE_KEY = 'cart'

function load(): Product[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
}

export const cartItems = ref<Product[]>(load())
export const cartOpen = ref(false)
export const cartTotal = computed(() => cartItems.value.reduce((sum, p) => sum + p.price_cents, 0))

watch(cartItems, (items) => localStorage.setItem(STORAGE_KEY, JSON.stringify(items)), { deep: true })

export const inCart = (slug: string) => cartItems.value.some((p) => p.slug === slug)

export function addToCart(product: Product) {
  if (!inCart(product.slug)) cartItems.value.push(product)
}

export function removeFromCart(slug: string) {
  cartItems.value = cartItems.value.filter((p) => p.slug !== slug)
}

export const clearCart = () => (cartItems.value = [])

// atualiza preços e tira o que saiu da loja (o valor cobrado continua sendo o do servidor)
export function syncCart(products: Product[]) {
  cartItems.value = cartItems.value.flatMap((item) => products.find((p) => p.slug === item.slug) ?? [])
}
