// @vitest-environment jsdom
import { flushPromises, mount, RouterLinkStub } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import OrderView from './OrderView.vue'
import { api, ApiError } from '@/lib/api'
import { newAttempt } from '@/lib/checkout'
import type { Order, Payment, PaymentChoice } from '@/lib/types'

vi.mock('qrcode', () => ({ toDataURL: () => Promise.resolve('data:image/png;base64,') }))
vi.mock('@/lib/api', async (original) => ({
  ...(await original<object>()),
  api: { getOrder: vi.fn(), createPayment: vi.fn(), getPayment: vi.fn(), simulate: vi.fn() },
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
  vi.mocked(api.getPayment).mockResolvedValue({ status: 'PENDING' } as Payment)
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

const methods = ['CREDIT_CARD', 'DEBIT_CARD'] as const
const actions = ['Aprovar', 'Recusar', 'Cancelar']

function expectCardOnly() {
  expect(screen.text()).toContain('Visa final 1111')
  for (const action of actions) expect(screen.findAll('button').map((b) => b.text())).toContain(action)
  expectNoPix()
}

function expectNoPix() {
  expect(screen.find('img[alt="QR Code do Pix"]').exists()).toBe(false)
  expect(screen.text()).not.toContain('Como pagar')
  expect(screen.text()).not.toContain('copia e cola')
}

describe.each(methods)('%s nunca mostra o Pix', (method) => {
  const paid = { ...card, method }
  const choice = { method, card: { brand: 'visa', last4: '1111' } }

  async function fillAndPay() {
    await screen.find(`input[value="${method}"]`).setValue()
    await click('Preencher com cartão fictício')
    await screen.find('form').trigger('submit')
    await flushPromises()
  }

  beforeEach(() => {
    vi.stubEnv('VITE_ENABLE_SIMULATOR', 'true')
    vi.mocked(api.getOrder).mockResolvedValue(order('PENDING'))
    vi.mocked(api.createPayment).mockResolvedValue(paid)
  })
  afterEach(() => vi.unstubAllEnvs())

  test('ao pagar mostra só as ações do simulador', async () => {
    await open()
    await fillAndPay()
    expectCardOnly()
  })

  test('ao recarregar a página', async () => {
    newAttempt('pedido-1', choice as PaymentChoice)
    await open()
    expectCardOnly()
  })

  test('ao trocar de Pix para cartão', async () => {
    vi.mocked(api.createPayment).mockResolvedValueOnce(pix('pix-1'))
    await open()
    await click('Gerar Pix')
    await click('Trocar forma de pagamento')
    await fillAndPay()
    expectCardOnly()
  })

  test('ao tentar de novo depois de uma recusa', async () => {
    vi.mocked(api.getOrder).mockResolvedValueOnce(order('FAILED'))
    await open()
    await click('Tentar novamente')
    await fillAndPay()
    expectCardOnly()
  })

  test('mesmo se uma API desatualizada responder Pix', async () => {
    vi.mocked(api.createPayment).mockResolvedValue({ id: 'velho', pix_code: 'pix-velho' } as Payment)
    await open()
    await fillAndPay()

    expectNoPix()
    expect(screen.text()).not.toContain('pix-velho')
    expect(screen.text()).toContain('Não foi possível registrar o pagamento com cartão')
  })
})

const cardButtonText = 'Preencher com cartão fictício'

test('ignora a resposta atrasada de um Pix que o cliente já trocou por cartão', async () => {
  newAttempt('pedido-1', { method: 'PIX' })
  vi.mocked(api.getOrder).mockResolvedValue(order('PENDING'))
  let arrive!: (payment: Payment) => void
  vi.mocked(api.createPayment)
    .mockReturnValueOnce(new Promise((resolve) => (arrive = resolve)))
    .mockResolvedValue(card)
  await open()
  await click('Trocar forma de pagamento')
  await payWithCard()

  arrive(pix('pix-atrasado'))
  await flushPromises()

  expect(screen.text()).toContain('Visa final 1111')
  expect(screen.text()).not.toContain('pix-atrasado')
  expect(screen.text()).not.toContain('Como pagar')
})

test('a consulta automática não apaga o cartão que está sendo preenchido', async () => {
  vi.useFakeTimers()
  newAttempt('pedido-1', { method: 'PIX' })
  vi.mocked(api.getOrder).mockResolvedValue(order('PENDING'))
  vi.mocked(api.createPayment).mockRejectedValueOnce(new ApiError(0, 'Sem conexão.')).mockResolvedValue(pix('pix-1'))
  await open()
  await click('Trocar forma de pagamento')
  await screen.find('input[value="CREDIT_CARD"]').setValue()
  await click(cardButtonText)

  await vi.advanceTimersByTimeAsync(9000)
  await flushPromises()

  expect((screen.find('#card-number').element as HTMLInputElement).value).toBe('4111 1111 1111 1111')
  expect(screen.text()).not.toContain('pix-1')
  vi.useRealTimers()
})

const cancelled = { ...pix('pix-trocado'), status: 'CANCELLED' } as Payment

function expectReplaced() {
  expect(screen.find('img[alt="QR Code do Pix"]').exists()).toBe(false)
  expect(screen.text()).not.toContain('pix-trocado')
  expect(screen.text()).not.toContain('Como pagar')
  expect(screen.text()).toContain('cancelado ou substituído')
  expect(screen.find('input[value="PIX"]').exists()).toBe(true)
}

test('reaberta, não mostra o Pix trocado em outra aba', async () => {
  newAttempt('pedido-1', { method: 'PIX' })
  vi.mocked(api.getOrder).mockResolvedValue(order('PENDING'))
  vi.mocked(api.createPayment).mockResolvedValue(cancelled)
  await open()

  expectReplaced()
})

test('tira o QR Code quando o Pix é trocado em outra aba', async () => {
  vi.useFakeTimers()
  vi.mocked(api.getOrder).mockResolvedValue(order('PENDING'))
  vi.mocked(api.createPayment).mockResolvedValue({ ...cancelled, status: 'PENDING' })
  await open()
  await click('Gerar Pix')
  expect(screen.text()).toContain('pix-trocado')

  vi.mocked(api.getPayment).mockResolvedValue(cancelled)
  await vi.advanceTimersByTimeAsync(3000)
  await flushPromises()

  expectReplaced()
  vi.useRealTimers()
})
