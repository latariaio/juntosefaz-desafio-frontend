<script setup lang="ts">
import { ShoppingCart, X } from '@lucide/vue'
import { DialogClose, DialogContent, DialogDescription, DialogOverlay, DialogPortal, DialogRoot, DialogTitle } from 'reka-ui'
import { useRouter } from 'vue-router'
import CartItems from '@/components/shop/CartItems.vue'
import { Button } from '@/components/ui/button'
import { cartItems, cartOpen, cartTotal } from '@/lib/cart'
import { formatPrice } from '@/lib/format'

const router = useRouter()

function go(path: string) {
  cartOpen.value = false
  void router.push(path)
}
</script>

<template>
  <DialogRoot v-model:open="cartOpen">
    <DialogPortal>
      <DialogOverlay class="fixed inset-0 z-30 bg-brand/50 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
      <DialogContent class="fixed inset-y-0 right-0 z-40 flex w-full max-w-md flex-col bg-card shadow-2xl duration-300 data-[state=closed]:animate-out data-[state=closed]:slide-out-to-right data-[state=open]:animate-in data-[state=open]:slide-in-from-right">
        <div class="flex items-center justify-between border-b p-4">
          <DialogTitle class="font-heading text-xl font-bold">Seu carrinho</DialogTitle>
          <DialogClose class="grid size-9 place-items-center rounded-lg hover:bg-muted" aria-label="Fechar carrinho">
            <X class="size-5" aria-hidden="true" />
          </DialogClose>
        </div>
        <DialogDescription class="sr-only">Produtos escolhidos e valor total.</DialogDescription>

        <div v-if="!cartItems.length" class="grid flex-1 content-center justify-items-center gap-3 p-6 text-center">
          <ShoppingCart class="size-10 text-muted-foreground" aria-hidden="true" />
          <p class="text-muted-foreground">Seu carrinho está vazio.</p>
          <Button size="lg" class="h-11 px-6" @click="go('/')">Ver produtos</Button>
        </div>

        <template v-else>
          <CartItems :items="cartItems" removable class="flex-1 content-start overflow-y-auto p-4" />

          <div class="grid gap-3 border-t p-4">
            <p class="flex items-baseline justify-between">
              <span class="font-semibold">Total</span>
              <span class="font-heading text-2xl font-bold tabular-nums">{{ formatPrice(cartTotal) }}</span>
            </p>
            <Button size="lg" class="h-12 text-base" @click="go('/checkout')">Finalizar compra</Button>
            <Button size="lg" variant="outline" class="h-11" @click="cartOpen = false">Continuar comprando</Button>
          </div>
        </template>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>
