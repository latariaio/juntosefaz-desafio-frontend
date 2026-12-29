<script setup lang="ts">
import { Trash2 } from '@lucide/vue'
import ProductCover from '@/components/shop/ProductCover.vue'
import { removeFromCart } from '@/lib/cart'
import { formatPrice } from '@/lib/format'
import type { OrderItem } from '@/lib/types'

defineProps<{ items: OrderItem[]; removable?: boolean }>()
</script>

<template>
  <TransitionGroup name="page" tag="ul" class="grid gap-3">
    <li v-for="item in items" :key="item.slug" class="flex items-center gap-3">
      <ProductCover :slug="item.slug" class="w-20 shrink-0 rounded-lg" />
      <div class="min-w-0 flex-1 text-sm">
        <p class="font-medium">{{ item.name }}</p>
        <p class="tabular-nums">{{ formatPrice(item.price_cents) }}</p>
      </div>
      <button
        v-if="removable"
        type="button"
        class="grid size-9 shrink-0 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
        :aria-label="`Remover ${item.name}`"
        @click="removeFromCart(item.slug)"
      >
        <Trash2 class="size-4" aria-hidden="true" />
      </button>
    </li>
  </TransitionGroup>
</template>
