<script setup lang="ts">
import { RouterLink } from 'vue-router'
import AddToCartButton from '@/components/shop/AddToCartButton.vue'
import ProductCover from '@/components/shop/ProductCover.vue'
import { productExtra } from '@/lib/catalog'
import { formatPrice } from '@/lib/format'
import type { Product } from '@/lib/types'

defineProps<{ product: Product }>()
</script>

<template>
  <article class="group flex flex-col overflow-hidden rounded-2xl border bg-card transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-brand/10">
    <RouterLink :to="`/produto/${product.slug}`" tabindex="-1" aria-hidden="true">
      <ProductCover :slug="product.slug" class="[&_.cover-art]:transition-transform [&_.cover-art]:duration-300 group-hover:[&_.cover-art]:scale-105" />
    </RouterLink>

    <div class="flex flex-1 flex-col p-5">
      <p class="text-sm text-muted-foreground">{{ productExtra(product.slug).category }}</p>
      <h3 class="mt-1 text-lg leading-snug font-semibold">
        <RouterLink :to="`/produto/${product.slug}`" class="hover:underline">{{ product.name }}</RouterLink>
      </h3>
      <p class="mt-1 text-sm text-muted-foreground">{{ product.description }}</p>

      <div class="mt-auto pt-5">
        <p class="font-heading text-2xl font-bold tabular-nums">{{ formatPrice(product.price_cents) }}</p>
        <p class="text-sm text-primary">à vista no Pix</p>
        <AddToCartButton :product="product" class="mt-3 h-11 w-full text-base" />
      </div>
    </div>
  </article>
</template>
