<script setup lang="ts">
import { Check } from '@lucide/vue'
import { onMounted, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import ErrorAlert from '@/components/ErrorAlert.vue'
import AddToCartButton from '@/components/shop/AddToCartButton.vue'
import ProductCover from '@/components/shop/ProductCover.vue'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { api } from '@/lib/api'
import { addToCart } from '@/lib/cart'
import { productExtra } from '@/lib/catalog'
import { formatPrice } from '@/lib/format'
import type { Product } from '@/lib/types'

const props = defineProps<{ slug: string }>()

const product = ref<Product>()
const error = ref('')
const router = useRouter()

function buyNow() {
  addToCart(product.value!)
  void router.push('/checkout')
}

onMounted(async () => {
  try {
    product.value = await api.getProduct(props.slug)
    document.title = `${product.value.name} | Loja Digital`
  } catch (e) {
    error.value = (e as Error).message
  }
})
</script>

<template>
  <nav class="mb-4 text-sm text-muted-foreground" aria-label="Você está em">
    <RouterLink to="/" class="hover:underline">Produtos</RouterLink>
    <template v-if="product"> / {{ productExtra(product.slug).category }}</template>
  </nav>

  <ErrorAlert v-if="error" :message="error" />
  <Skeleton v-else-if="!product" class="h-96 w-full rounded-2xl" />

  <div v-else class="grid items-start gap-6 lg:grid-cols-[1fr_24rem]">
    <ProductCover :slug="product.slug" class="rounded-2xl" />

    <div class="rounded-2xl border bg-card p-6 lg:row-span-2">
      <h1 class="text-3xl leading-tight font-bold">{{ product.name }}</h1>
      <p class="mt-2 text-muted-foreground">{{ product.description }}</p>
      <p class="mt-6 font-heading text-4xl font-bold tabular-nums">{{ formatPrice(product.price_cents) }}</p>
      <p class="text-sm text-primary">à vista no Pix</p>
      <Button size="lg" class="mt-5 h-12 w-full text-base" @click="buyNow">Comprar agora</Button>
      <AddToCartButton :product="product" variant="outline" class="mt-3 h-12 w-full text-base" />
    </div>

    <section v-if="productExtra(product.slug).highlights.length" class="rounded-2xl border bg-card p-6">
      <h2 class="text-xl font-bold">O que você recebe</h2>
      <ul class="mt-4 grid gap-3">
        <li v-for="item in productExtra(product.slug).highlights" :key="item" class="flex gap-3">
          <Check class="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
          {{ item }}
        </li>
      </ul>
    </section>
  </div>
</template>
