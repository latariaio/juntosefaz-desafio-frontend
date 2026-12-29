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
const pix = (code: string) => ({ id: code, pix_code: code }) as Payment

let screen: ReturnType<typeof mount>

async function open() {
  screen = mount(OrderView, { props: { id: 'pedido-1' }, global: { stubs: { RouterLink: RouterLinkStub } } })
  await flushPromises()
}

const click = async (text: string) => {
  await screen.findAll('button').find((b) => b.text() === text)!.trigger('click')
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

test('troca o Pix mesmo se a resposta da nova tentativa se perder', async () => {
  vi.useFakeTimers()
  // primeiro Pix, depois recusado
  vi.mocked(api.getOrder).mockResolvedValueOnce(order('PENDING')).mockResolvedValue(order('FAILED'))
  vi.mocked(api.createPayment).mockResolvedValueOnce(pix('pix-recusado'))
  await open()
  await vi.advanceTimersByTimeAsync(3000)
  await flushPromises()

  // o servidor criou o Pix novo, mas a resposta não chegou
  vi.mocked(api.createPayment).mockRejectedValueOnce(new ApiError(0, 'Sem conexão.')).mockResolvedValue(pix('pix-novo'))
  vi.mocked(api.getOrder).mockResolvedValue(order('PENDING'))
  await click('Tentar novamente')
  await click('Tentar novamente') // agora o botão do aviso de erro

  expect(screen.text()).toContain('pix-novo')
  expect(screen.text()).not.toContain('pix-recusado')
  const [, lostKey] = vi.mocked(api.createPayment).mock.calls[1]!
  expect(vi.mocked(api.createPayment).mock.calls[2]![1]).toBe(lostKey)
  vi.useRealTimers()
})
