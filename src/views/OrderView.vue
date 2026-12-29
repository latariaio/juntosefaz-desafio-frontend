<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { CircleCheck, CircleSlash, CircleX, Clock, LoaderCircle } from '@lucide/vue'
import { RouterLink } from 'vue-router'
import CheckoutSteps from '@/components/CheckoutSteps.vue'
import ErrorAlert from '@/components/ErrorAlert.vue'
import PixPayment from '@/components/PixPayment.vue'
import OrderSummary from '@/components/shop/OrderSummary.vue'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { api } from '@/lib/api'
import { discardPaymentKey, paymentKey } from '@/lib/checkout'
import type { Order, Payment, SimulatorAction } from '@/lib/types'

const props = defineProps<{ id: string }>()
const simulatorEnabled = import.meta.env.VITE_ENABLE_SIMULATOR === 'true'
const POLL_MS = 3000

const views = {
  PENDING: { step: 2, icon: Clock, color: 'bg-amber-100 text-amber-700', title: 'Aguardando pagamento', text: 'Assim que o Pix for confirmado, esta página muda sozinha.' },
  PAID: { step: 4, icon: CircleCheck, color: 'bg-primary/10 text-primary', title: 'Pagamento aprovado', text: 'Pedido confirmado. Esta é uma demonstração: nenhum arquivo ou curso será enviado.' },
  FAILED: { step: 2, icon: CircleX, color: 'bg-destructive/10 text-destructive', title: 'Pagamento não aprovado', text: 'O pagamento foi recusado ou falhou. Você pode tentar novamente.' },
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
const view = computed(() => order.value && views[order.value.status])
let timer: ReturnType<typeof setTimeout> | undefined
let active = true

// busca o pedido e, se ainda estiver pendente, garante o Pix e agenda nova consulta
async function refresh() {
  clearTimeout(timer)
  try {
    order.value = await api.getOrder(props.id)
    if (order.value.status === 'PENDING' && !payment.value) {
      payment.value = await api.createPayment(props.id, paymentKey(props.id))
    }
    error.value = ''
  } catch (e) {
    error.value = (e as Error).message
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
    error.value = (e as Error).message
  } finally {
    busy.value = false
  }
}

const retryPayment = () =>
  run(async () => {
    discardPaymentKey(props.id)
    // esquece o Pix recusado: se a resposta se perder, o refresh busca o novo com a mesma chave
    payment.value = undefined
    payment.value = await api.createPayment(props.id, paymentKey(props.id))
  })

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

          <template v-if="order.status === 'PENDING'">
            <Skeleton v-if="!payment" class="h-64 w-full" />
            <template v-else>
              <div class="grid items-start gap-6 md:grid-cols-[auto_1fr]">
                <PixPayment :code="payment.pix_code" />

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
          </template>

          <div class="flex flex-wrap gap-3">
            <Button v-if="order.status === 'FAILED'" size="lg" class="h-11 px-6" :disabled="busy" @click="retryPayment">
              <LoaderCircle v-if="busy" class="animate-spin" aria-hidden="true" />
              {{ busy ? 'Gerando novo Pix' : 'Tentar novamente' }}
            </Button>
            <Button as-child variant="outline" size="lg" class="h-11 px-6">
              <RouterLink to="/">Voltar à loja</RouterLink>
            </Button>
          </div>
        </div>
      </Transition>
    </section>

    <OrderSummary :items="order.items" :total-cents="order.total_cents">
      <p class="mt-4 text-xs text-muted-foreground">Pedido <span class="font-mono break-all">{{ order.id }}</span></p>
    </OrderSummary>
  </div>
</template>
