<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue'
import { CircleCheck, CircleSlash, CircleX, Clock, LoaderCircle } from '@lucide/vue'
import { RouterLink } from 'vue-router'
import CardForm from '@/components/CardForm.vue'
import CheckoutSteps from '@/components/CheckoutSteps.vue'
import ErrorAlert from '@/components/ErrorAlert.vue'
import PaymentMethodPicker from '@/components/PaymentMethodPicker.vue'
import PixPayment from '@/components/PixPayment.vue'
import OrderSummary from '@/components/shop/OrderSummary.vue'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { api, ApiError } from '@/lib/api'
import { discardAttempt, newAttempt, savedAttempt } from '@/lib/checkout'
import { formatPrice } from '@/lib/format'
import { cardLabel, methodNames } from '@/lib/payment'
import type { Order, Payment, PaymentChoice, PaymentMethod, SimulatorAction } from '@/lib/types'

const props = defineProps<{ id: string }>()
const simulatorEnabled = import.meta.env.VITE_ENABLE_SIMULATOR === 'true'
const POLL_MS = 3000

const views = {
  PENDING: { step: 2, icon: Clock, color: 'bg-amber-100 text-amber-700', title: 'Aguardando pagamento', text: 'Assim que o pagamento for confirmado, esta página muda sozinha.' },
  PAID: { step: 4, icon: CircleCheck, color: 'bg-primary/10 text-primary', title: 'Pagamento aprovado', text: 'Pedido confirmado. Esta é uma demonstração: nenhum arquivo ou curso será enviado.' },
  FAILED: { step: 2, icon: CircleX, color: 'bg-destructive/10 text-destructive', title: 'Pagamento não aprovado', text: 'O pagamento foi recusado ou falhou. Você pode tentar de novo ou escolher outra forma.' },
  CANCELLED: { step: 2, icon: CircleSlash, color: 'bg-muted text-muted-foreground', title: 'Pedido cancelado', text: 'Este pedido foi cancelado. Faça um novo pedido se quiser comprar.' },
}

const howToPay = [
  'Abra o app do seu banco e escolha pagar com Pix.',
  'Leia o QR Code ou cole o código copiado.',
  'Confira o valor e confirme o pagamento.',
]

const order = ref<Order>()
const payment = ref<Payment>()
const error = ref('')
const busy = ref(false)
const method = ref<PaymentMethod>('PIX')
// mostra a escolha da forma de pagamento; ao trocar, o anterior vale até a nova ser confirmada
const choosing = ref(false)
const showPicker = computed(() => choosing.value && (order.value?.status === 'PENDING' || order.value?.status === 'FAILED'))
const isCard = computed(() => payment.value?.method === 'CREDIT_CARD' || payment.value?.method === 'DEBIT_CARD')

// o pagamento que estava na tela deixou de valer (trocado em outra aba, por exemplo)
const replaced = ref(false)
const isOver = ({ status }: Payment) => status === 'CANCELLED' || status === 'DECLINED' || status === 'FAILED'

function dropPayment() {
  discardAttempt(props.id)
  payment.value = undefined
  choosing.value = true
  replaced.value = true
}

const view = computed(() => {
  if (!order.value) return
  const current = views[order.value.status]
  if (order.value.status !== 'PENDING' || !choosing.value || payment.value) return current

  const text = replaced.value
    ? 'O pagamento anterior foi cancelado ou substituído, talvez em outra aba.'
    : 'Seu pedido foi criado. Falta só o pagamento.'

  return { ...current, title: 'Escolha como pagar', text }
})

// "Pix ou cartão" até o cliente escolher
const methodName = computed(() => {
  const chosen = payment.value?.method ?? (order.value && savedAttempt(props.id)?.choice.method)
  return chosen && methodNames[chosen]
})
let timer: ReturnType<typeof setTimeout> | undefined
let active = true

function explain(e: unknown) {
  if (e instanceof ApiError && e.status === 409) {
    return 'O pagamento anterior ainda está sendo processado. Aguarde alguns segundos e tente de novo.'
  }
  if (e instanceof ApiError && e.status === 502) {
    return 'O serviço de pagamento não respondeu. Nada novo foi cobrado: tente de novo em instantes.'
  }

  return (e as Error).message
}

// só aceita um pagamento da forma escolhida: uma API desatualizada responde Pix para um cartão,
// e o cliente não pode ver QR Code nem instruções de Pix nesse caso
async function requestPayment({ key, choice }: NonNullable<ReturnType<typeof savedAttempt>>) {
  // resposta atrasada de uma tentativa que o cliente já trocou não mexe na tela
  const outdated = () => savedAttempt(props.id)?.key !== key
  let result: Payment
  try {
    result = await api.createPayment(props.id, key, choice)
  } catch (e) {
    if (outdated()) return
    throw e
  }
  if (outdated()) return
  // a mesma chave devolve a cobrança antiga, mesmo cancelada: não mostrar
  if (isOver(result)) return dropPayment()
  if ((result.method ?? 'PIX') !== choice.method) {
    throw new Error(`Não foi possível registrar o pagamento com ${methodNames[choice.method].toLowerCase()}. Tente de novo ou escolha outra forma.`)
  }
  payment.value = result
}

// confere se o pagamento na tela ainda vale
async function checkPayment() {
  const shown = payment.value
  if (!shown) return
  const current = await api.getPayment(shown.id)
  if (payment.value?.id !== shown.id || !isOver(current)) return
  // pode ter sido só uma recusa que chegou entre as duas consultas
  order.value = await api.getOrder(props.id)
  if (order.value.status === 'PENDING') dropPayment()
}

// busca o pedido e, se ainda estiver pendente, garante o pagamento escolhido e agenda nova consulta
async function refresh() {
  clearTimeout(timer)
  try {
    order.value = await api.getOrder(props.id)
    const attempt = savedAttempt(props.id)
    if (order.value.status === 'PENDING' && !attempt) choosing.value = true
    // enquanto o cliente escolhe, a consulta não mexe na forma nem no formulário
    if (order.value.status === 'PENDING' && attempt && !payment.value && !choosing.value) {
      method.value = attempt.choice.method
      await requestPayment(attempt)
    } else if (order.value.status === 'PENDING') {
      await checkPayment()
    }
    error.value = ''
  } catch (e) {
    error.value = explain(e)
  }
  if (active && order.value?.status === 'PENDING') {
    clearTimeout(timer)
    timer = setTimeout(refresh, POLL_MS)
  }
}

async function run(action: () => Promise<unknown>) {
  busy.value = true
  try {
    await action()
    await refresh()
  } catch (e) {
    error.value = explain(e)
  } finally {
    busy.value = false
  }
}

function pay(card?: PaymentChoice['card']) {
  const attempt = newAttempt(props.id, { method: method.value, card })
  return run(async () => {
    // esquece o anterior: se a resposta se perder, o refresh busca o novo com a mesma chave
    payment.value = undefined
    choosing.value = false
    replaced.value = false
    await requestPayment(attempt)
  })
}

const picker = ref<HTMLElement>()

// abre a escolha da forma de pagamento e leva o foco até ela
async function choose() {
  choosing.value = true
  await nextTick()
  picker.value?.querySelector<HTMLInputElement>('input:checked')?.focus()
}

// depois de uma recusa começa uma tentativa nova
function retry() {
  discardAttempt(props.id)
  payment.value = undefined
  return choose()
}

const simulate = (action: SimulatorAction) => run(() => api.simulate(payment.value!.id, action))

// quando o resultado chega, mostra o título (no celular ele ficava fora da tela) e move o foco
const heading = ref<HTMLElement>()

function showResult() {
  heading.value?.scrollIntoView?.({ block: 'center' })
  heading.value?.focus({ preventScroll: true })
}

onMounted(refresh)
onUnmounted(() => {
  active = false
  clearTimeout(timer)
})
</script>

<template>
  <CheckoutSteps v-if="view" class="mx-auto mb-8 max-w-2xl" :current="view.step" />
  <ErrorAlert v-if="error" class="mb-6" :message="error" retry @retry="refresh" />
  <Skeleton v-if="!order && !error" class="h-96 w-full rounded-2xl" />

  <div v-if="order && view" class="grid items-start gap-6 lg:grid-cols-[1fr_22rem]">
    <section class="rounded-2xl border bg-card p-5 sm:p-8">
      <!-- fica fora da transição para o leitor de tela perceber a mudança -->
      <p class="sr-only" role="status">{{ view.title }}. {{ view.text }}</p>

      <Transition name="page" mode="out-in" @after-enter="showResult">
        <div :key="order.status" class="grid gap-6">
          <header class="flex items-start gap-4">
            <span class="animate-pop grid size-12 shrink-0 place-items-center rounded-full" :class="view.color">
              <component :is="view.icon" class="size-6" aria-hidden="true" />
            </span>
            <div>
              <h1 ref="heading" tabindex="-1" class="text-2xl font-bold outline-none">{{ view.title }}</h1>
              <p class="text-muted-foreground">{{ view.text }}</p>
            </div>
          </header>

          <div v-if="showPicker" ref="picker" class="grid gap-5">
            <PaymentMethodPicker v-model="method" />
            <CardForm
              v-if="method !== 'PIX'"
              :busy="busy"
              :label="`Pagar ${formatPrice(order.total_cents)}`"
              @pay="pay"
            />
            <Button v-else size="lg" class="h-12 max-w-md text-base" :disabled="busy" @click="pay()">
              <LoaderCircle v-if="busy" class="animate-spin" aria-hidden="true" />
              {{ busy ? 'Gerando o Pix' : `Gerar Pix de ${formatPrice(order.total_cents)}` }}
            </Button>
            <Button v-if="payment" variant="link" class="justify-self-start px-0" @click="choosing = false">
              Voltar ao pagamento atual
            </Button>
          </div>

          <template v-else-if="order.status === 'PENDING'">
            <Skeleton v-if="!payment && !error" class="h-64 w-full" />
            <template v-else-if="payment">
              <div v-if="isCard" class="rounded-xl border p-4">
                <p class="font-semibold">{{ cardLabel(payment) }}</p>
                <p class="text-sm text-muted-foreground">
                  {{ methodNames[payment.method] }}. Pagamento de teste: nenhum valor é cobrado.
                </p>
                <p class="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
                  <LoaderCircle class="size-4 animate-spin" aria-hidden="true" />
                  Esperando a confirmação
                </p>
              </div>

              <div v-else class="grid items-start gap-6 md:grid-cols-[auto_1fr]">
                <PixPayment :code="payment.pix_code ?? ''" />

                <div>
                  <h2 class="font-semibold">Como pagar</h2>
                  <p class="mt-2 rounded-lg bg-amber-100 p-3 text-sm text-amber-900">
                    Este Pix é de teste e não pode ser pago no banco.
                  </p>
                  <ol class="mt-3 grid gap-3 text-sm">
                    <li v-for="(step, i) in howToPay" :key="step" class="flex gap-3">
                      <span class="grid size-6 shrink-0 place-items-center rounded-full bg-muted text-xs font-semibold">{{ i + 1 }}</span>
                      {{ step }}
                    </li>
                  </ol>
                  <p class="mt-5 flex items-center gap-2 text-sm text-muted-foreground">
                    <LoaderCircle class="size-4 animate-spin" aria-hidden="true" />
                    Esperando a confirmação
                  </p>
                </div>
              </div>

              <div v-if="simulatorEnabled" class="rounded-xl border border-dashed p-4 text-sm">
                <p class="font-semibold">Simulador (ambiente de testes)</p>
                <p class="text-muted-foreground">Escolha o resultado do pagamento:</p>
                <div class="mt-3 flex flex-wrap gap-2">
                  <Button size="lg" variant="secondary" :disabled="busy" @click="simulate('approve')">Aprovar</Button>
                  <Button size="lg" variant="destructive" :disabled="busy" @click="simulate('decline')">Recusar</Button>
                  <Button size="lg" variant="outline" :disabled="busy" @click="simulate('cancel')">Cancelar</Button>
                </div>
              </div>
            </template>
            <Button variant="link" class="justify-self-start px-0" :disabled="busy" @click="choose">
              Trocar forma de pagamento
            </Button>
          </template>

          <div class="flex flex-wrap gap-3">
            <Button v-if="order.status === 'FAILED' && !choosing" size="lg" class="h-11 px-6" @click="retry">
              Tentar novamente
            </Button>
            <Button as-child variant="outline" size="lg" class="h-11 px-6">
              <RouterLink to="/">Voltar à loja</RouterLink>
            </Button>
          </div>
        </div>
      </Transition>
    </section>

    <OrderSummary :items="order.items" :total-cents="order.total_cents" :method="methodName">
      <p class="mt-4 text-xs text-muted-foreground">Pedido <span class="font-mono break-all">{{ order.id }}</span></p>
    </OrderSummary>
  </div>
</template>
