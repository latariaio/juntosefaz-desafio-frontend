<script setup lang="ts">
import CartItems from '@/components/shop/CartItems.vue'
import { formatPrice } from '@/lib/format'
import type { OrderItem } from '@/lib/types'

defineProps<{ items: OrderItem[]; totalCents: number; removable?: boolean; method?: string }>()
</script>

<template>
  <aside class="rounded-2xl border bg-card p-5 lg:sticky lg:top-24">
    <h2 class="text-lg font-semibold">Resumo do pedido</h2>
    <CartItems :items="items" :removable="removable" class="mt-4 max-h-80 overflow-y-auto" />
    <dl class="mt-4 grid grid-cols-[1fr_auto] gap-y-2 border-t pt-4 text-sm">
      <dt class="text-muted-foreground">Forma de pagamento</dt>
      <dd>{{ method || 'Pix ou cartão' }}</dd>
      <dt class="mt-2 self-end text-base font-semibold">Total</dt>
      <dd class="mt-2 font-heading text-2xl font-bold tabular-nums">{{ formatPrice(totalCents) }}</dd>
    </dl>
    <slot />
  </aside>
</template>
