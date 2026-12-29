// @vitest-environment jsdom
import { flushPromises, mount, RouterLinkStub } from '@vue/test-utils'
import { beforeEach, expect, test, vi } from 'vitest'
import CheckoutView from './CheckoutView.vue'
import { api } from '@/lib/api'
import { addToCart, cartItems, clearCart } from '@/lib/cart'
import { customer } from '@/lib/checkout'

const push = vi.fn()
vi.mock('vue-router', async (original) => ({ ...(await original<object>()), useRouter: () => ({ push }) }))
vi.mock('@/lib/api', async (original) => ({
  ...(await original<object>()),
  api: { listProducts: vi.fn(), createOrder: vi.fn() },
}))

const ebook = { id: '1', slug: 'ebook-node', name: 'E-book', description: '', price_cents: 3990, category: 'E-books' }

async function open() {
  const screen = mount(CheckoutView, { attachTo: document.body, global: { stubs: { RouterLink: RouterLinkStub } } })
  await flushPromises()
  return screen
}

beforeEach(() => {
  vi.clearAllMocks()
  document.body.innerHTML = ''
  clearCart()
  addToCart(ebook)
  Object.assign(customer, { customer_name: '', customer_email: '' })
  vi.mocked(api.listProducts).mockResolvedValue([ebook])
})

test('não envia com dados inválidos e foca o primeiro campo com erro', async () => {
  const screen = await open()
  await screen.find('form').trigger('submit')
  await flushPromises()

  expect(screen.text()).toContain('Informe o nome completo.')
  expect(document.activeElement?.id).toBe('name')
  expect(api.createOrder).not.toHaveBeenCalled()
})

test('cria o pedido com os produtos do carrinho e esvazia o carrinho', async () => {
  vi.mocked(api.createOrder).mockResolvedValue({ id: 'pedido-1' } as never)
  const screen = await open()
  await screen.find('#name').setValue('Maria Teste')
  await screen.find('#email').setValue('maria@example.com')
  await screen.find('form').trigger('submit')
  await flushPromises()

  expect(api.createOrder).toHaveBeenCalledWith({
    product_slugs: ['ebook-node'],
    customer_name: 'Maria Teste',
    customer_email: 'maria@example.com',
  })
  expect(push).toHaveBeenCalledWith('/pedido/pedido-1')
  expect(cartItems.value).toEqual([])
})
