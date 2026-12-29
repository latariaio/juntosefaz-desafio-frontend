<script setup lang="ts">
import { LoaderCircle, Plus } from '@lucide/vue'
import { computed, nextTick, onMounted, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import CheckoutSteps from '@/components/CheckoutSteps.vue'
import ErrorAlert from '@/components/ErrorAlert.vue'
import OrderSummary from '@/components/shop/OrderSummary.vue'
import ProductCover from '@/components/shop/ProductCover.vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { api, ApiError } from '@/lib/api'
import { addToCart, cartItems, cartTotal, clearCart, inCart, syncCart } from '@/lib/cart'
import { customer, validateCheckout } from '@/lib/checkout'
import { formatPrice } from '@/lib/format'
import type { Product } from '@/lib/types'

const router = useRouter()

const products = ref<Product[]>([])
const others = computed(() => products.value.filter((p) => !inCart(p.slug)).slice(0, 4))
const errors = ref<Record<string, string>>({})
const submitError = ref('')
const sending = ref(false)

onMounted(async () => {
  try {
    products.value = await api.listProducts()
    syncCart(products.value)
  } catch (e) {
    submitError.value = (e as Error).message
  }
})

// no celular o botão fica longe do formulário: leva o cliente até o primeiro campo com erro
async function focusFirstError() {
  await nextTick()
  const field = document.querySelector<HTMLInputElement>('#checkout-form [aria-invalid="true"]')
  field?.scrollIntoView?.({ block: 'center' })
  field?.focus({ preventScroll: true })
}

async function submit() {
  submitError.value = ''
  errors.value = validateCheckout(customer.customer_name, customer.customer_email)
  if (Object.keys(errors.value).length) return focusFirstError()

  sending.value = true
  try {
    const order = await api.createOrder({ product_slugs: cartItems.value.map((p) => p.slug), ...customer })
    await router.push(`/pedido/${order.id}`)
    clearCart()
  } catch (e) {
    if (e instanceof ApiError) errors.value = e.fields
    submitError.value = (e as Error).message
    // só libera o botão se der erro: no sucesso a tela já está saindo
    sending.value = false
    void focusFirstError()
  }
}
</script>

<template>
  <CheckoutSteps class="mx-auto mb-8 max-w-2xl" :current="1" />

  <div v-if="!cartItems.length && !sending" class="rounded-2xl border border-dashed p-10 text-center">
    <h1 class="text-2xl font-bold">Seu carrinho está vazio</h1>
    <p class="mt-1 text-muted-foreground">Escolha um produto para continuar.</p>
    <Button as-child size="lg" class="mt-5 h-11 px-6">
      <RouterLink to="/">Ver produtos</RouterLink>
    </Button>
  </div>

  <div v-else class="grid items-start gap-6 lg:grid-cols-[1fr_22rem]">
    <div class="grid gap-6">
      <section class="rounded-2xl border bg-card p-5 sm:p-8">
        <h1 class="text-2xl font-bold">Seus dados</h1>
        <p class="mt-1 mb-6 text-muted-foreground">Use dados fictícios: este é um ambiente de testes.</p>

        <form id="checkout-form" class="grid gap-4" novalidate @submit.prevent="submit">
          <div class="grid gap-2">
            <Label for="name">Nome completo</Label>
            <Input
              class="h-11"
              id="name"
              v-model="customer.customer_name"
              autocomplete="name"
              maxlength="100"
              :aria-invalid="!!errors.customer_name"
              aria-describedby="name-error"
            />
            <p id="name-error" class="text-sm text-destructive" aria-live="polite">{{ errors.customer_name }}</p>
          </div>

          <div class="grid gap-2">
            <Label for="email">E-mail</Label>
            <Input
              class="h-11"
              id="email"
              v-model="customer.customer_email"
              type="email"
              autocomplete="email"
              :aria-invalid="!!errors.customer_email"
              aria-describedby="email-error"
            />
            <p id="email-error" class="text-sm text-destructive" aria-live="polite">{{ errors.customer_email }}</p>
          </div>
        </form>
      </section>

      <section v-if="others.length" class="rounded-2xl border bg-card p-5 sm:p-8">
        <h2 class="text-xl font-bold">Adicione mais ao pedido</h2>
        <ul class="mt-4 grid gap-4">
          <li v-for="product in others" :key="product.slug" class="grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-2 sm:grid-cols-[auto_1fr_auto]">
            <ProductCover :slug="product.slug" class="w-24 rounded-lg" />
            <div class="min-w-0 flex-1">
              <p class="font-medium">{{ product.name }}</p>
              <p class="text-sm tabular-nums">{{ formatPrice(product.price_cents) }}</p>
            </div>
            <Button variant="outline" size="lg" class="col-start-2 justify-self-start sm:col-start-auto" :aria-label="`Adicionar ${product.name}`" @click="addToCart(product)">
              <Plus aria-hidden="true" /> Adicionar
            </Button>
          </li>
        </ul>
      </section>
    </div>

    <OrderSummary :items="cartItems" :total-cents="cartTotal" removable>
      <ErrorAlert v-if="submitError" class="mt-4" :message="submitError" />
      <Button type="submit" form="checkout-form" size="lg" class="mt-5 h-12 w-full text-base" :disabled="sending">
        <LoaderCircle v-if="sending" class="animate-spin" aria-hidden="true" />
        {{ sending ? 'Gerando seu pedido' : 'Ir para o pagamento' }}
      </Button>
      <RouterLink to="/" class="mt-3 block text-center text-sm text-muted-foreground hover:underline">
        Continuar comprando
      </RouterLink>
    </OrderSummary>
  </div>
</template>
