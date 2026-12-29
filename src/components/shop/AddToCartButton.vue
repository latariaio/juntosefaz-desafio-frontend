<script setup lang="ts">
import { Check, ShoppingCart } from '@lucide/vue'
import { Button, type ButtonVariants } from '@/components/ui/button'
import { addToCart, cartOpen, inCart } from '@/lib/cart'
import type { Product } from '@/lib/types'

const props = defineProps<{ product: Product; variant?: ButtonVariants['variant'] }>()

function click() {
  addToCart(props.product)
  cartOpen.value = true
}
</script>

<template>
  <Button size="lg" :variant="inCart(product.slug) ? 'outline' : variant" @click="click">
    <Check v-if="inCart(product.slug)" class="animate-pop text-primary" aria-hidden="true" />
    <ShoppingCart v-else aria-hidden="true" />
    {{ inCart(product.slug) ? 'No carrinho' : 'Adicionar ao carrinho' }}
  </Button>
</template>
