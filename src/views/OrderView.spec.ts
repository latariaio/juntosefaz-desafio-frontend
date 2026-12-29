// @vitest-environment jsdom
import { flushPromises, mount, RouterLinkStub } from '@vue/test-utils'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import OrderView from './OrderView.vue'
import { api, ApiError } from '@/lib/api'
import type { Order, Payment } from '@/lib/types'

vi.mock('qrcode', () => ({ toDataURL: () => Promise.resolve('data:image/png;base64,') }))
vi.mock('@/lib/api', async (original) => ({
  ...(await original<object>()),
  api: { getOrder: vi.fn(), createPayment: vi.fn(), simulate: vi.fn() },
}))

const order = (status: Order['status']): Order => ({
  id: 'pedido-1',
  status,
  total_cents: 3990,
  created_at: '',
  items: [{ slug: 'ebook-node', name: 'E-book', price_cents: 3990 }],
})
const pix = (code: string) => ({ id: code, method: 'PIX', pix_code: code }) as Payment
const card = { id: 'pay-card', method: 'CREDIT_CARD', pix_code: null, card_brand: 'visa', card_last4: '1111' } as Payment

let screen: ReturnType<typeof mount>

async function open() {
  screen = mount(OrderView, { props: { id: 'pedido-1' }, global: { stubs: { RouterLink: RouterLinkStub } } })
  await flushPromises()
}

const click = async (text: string) => {
  await screen.findAll('button').find((b) => b.text().startsWith(text))!.trigger('click')
  await flushPromises()
}

async function payWithCard() {
  await screen.find('input[value="CREDIT_CARD"]').setValue()
  await click('Preencher com cartão fictício')
  await screen.find('form').trigger('submit')
  await flushPromises()
}

beforeEach(() => {
  vi.resetAllMocks()
  sessionStorage.clear()
})
// desmonta para parar a consulta periódica
afterEach(() => screen.unmount())

test('mostra o Pix enquanto o pedido está pendente', async () => {
  vi.mocked(api.getOrder).mockResolvedValue(order('PENDING'))
  vi.mocked(api.createPayment).mockResolvedValue(pix('pix-1'))
  await open()
  // nada é cobrado antes de o cliente escolher
  expect(screen.text()).toContain('Escolha como pagar')
  expect(api.createPayment).not.toHaveBeenCalled()
  await click('Gerar Pix')

  expect(screen.text()).toContain('Aguardando pagamento')
  expect(screen.text()).toContain('pix-1')
  expect(screen.text()).toContain('Este Pix é de teste')
})

test('mostra o pagamento aprovado sem gerar outro Pix', async () => {
  vi.mocked(api.getOrder).mockResolvedValue(order('PAID'))
  await open()

  expect(screen.text()).toContain('Pagamento aprovado')
  expect(screen.text()).toContain('nenhum arquivo ou curso será enviado')
  expect(api.createPayment).not.toHaveBeenCalled()
})

test('paga com cartão sem enviar o número nem o CVV', async () => {
  vi.mocked(api.getOrder).mockResolvedValue(order('PENDING'))
  vi.mocked(api.createPayment).mockResolvedValue(card)
  await open()
  await payWithCard()

  expect(vi.mocked(api.createPayment).mock.calls[0]![2]).toEqual({
    method: 'CREDIT_CARD',
    card: { brand: 'visa', last4: '1111' },
  })
  expect(sessionStorage.getItem('payment:pedido-1')).not.toContain('4111')
  expect(screen.text()).toContain('Visa final 1111')
})

test('não paga com cartão inválido', async () => {
  vi.mocked(api.getOrder).mockResolvedValue(order('PENDING'))
  await open()
  await screen.find('input[value="DEBIT_CARD"]').setValue()
  await screen.find('form').trigger('submit')
  await flushPromises()

  expect(screen.text()).toContain('Número de cartão inválido.')
  expect(screen.find('#card-number').attributes('aria-invalid')).toBe('true')
  expect(api.createPayment).not.toHaveBeenCalled()
})

test('troca a forma de pagamento com uma chave nova', async () => {
  vi.mocked(api.getOrder).mockResolvedValue(order('PENDING'))
  vi.mocked(api.createPayment).mockResolvedValueOnce(pix('pix-1')).mockResolvedValue(card)
  await open()
  await click('Gerar Pix')
  await click('Trocar forma de pagamento')
  await payWithCard()

  const [first, second] = vi.mocked(api.createPayment).mock.calls
  expect(second![1]).not.toBe(first![1])
  expect(screen.text()).toContain('Visa final 1111')
  expect(screen.text()).not.toContain('pix-1')
})

test('repete a mesma chamada quando a resposta da nova tentativa se perde', async () => {
  vi.useFakeTimers()
  vi.mocked(api.getOrder).mockResolvedValue(order('FAILED'))
  await open()
  await click('Tentar novamente')

  // o servidor criou o pagamento, mas a resposta não chegou
  vi.mocked(api.createPayment).mockRejectedValueOnce(new ApiError(0, 'Sem conexão.')).mockResolvedValue(card)
  vi.mocked(api.getOrder).mockResolvedValue(order('PENDING'))
  await payWithCard()
  await click('Tentar novamente') // o botão do aviso de erro

  const [lost, repeated] = vi.mocked(api.createPayment).mock.calls
  expect(repeated).toEqual(lost)
  expect(screen.text()).toContain('Visa final 1111')
  vi.useRealTimers()
})

test('explica quando o pagamento anterior ainda está em andamento', async () => {
  vi.mocked(api.getOrder).mockResolvedValue(order('PENDING'))
  vi.mocked(api.createPayment).mockRejectedValue(new ApiError(409, 'Conflito.'))
  await open()
  await click('Gerar Pix')

  expect(screen.text()).toContain('ainda está sendo processado')
})
