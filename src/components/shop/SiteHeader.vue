<script setup lang="ts">
import { Search, ShoppingCart } from '@lucide/vue'
import { computed } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { cartItems, cartOpen } from '@/lib/cart'

const route = useRoute()
const router = useRouter()

// no checkout o cabeçalho fica enxuto para o cliente não se distrair
const inCheckout = computed(() => route.meta.checkout === true)

// a busca fica na URL, assim o botão voltar do navegador funciona
const search = computed({
  get: () => String(route.query.q ?? ''),
  set: (q) => {
    const to = { path: '/', query: { ...(route.path === '/' ? route.query : {}), q: q || undefined } }
    void (route.path === '/' ? router.replace(to) : router.push(to))
  },
})
</script>

<template>
  <header class="sticky top-0 z-20 bg-brand text-white">
    <div class="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-8 gap-y-3 px-4 py-3">
      <RouterLink to="/" class="flex items-center gap-2 font-heading text-xl font-bold">
        <span class="grid size-8 place-items-center rounded-lg bg-highlight text-brand">L</span>
        Loja Digital
      </RouterLink>

      <label v-if="!inCheckout" class="relative order-last w-full sm:order-none sm:w-auto sm:flex-1">
        <span class="sr-only">Buscar produtos</span>
        <Search class="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-500" aria-hidden="true" />
        <input
          v-model="search"
          type="search"
          maxlength="100"
          placeholder="Buscar e-books, cursos e templates"
          class="h-10 w-full rounded-full bg-white pr-4 pl-9 text-sm text-foreground outline-none placeholder:text-slate-600 focus-visible:ring-3 focus-visible:ring-highlight"
        />
      </label>

      <div class="flex items-center gap-4">
        <span class="text-xs text-slate-300 sm:text-sm">
          <!-- no celular só cabe o aviso curto -->
          <span class="sm:hidden">Testes</span>
          <span class="hidden sm:inline">{{ inCheckout ? 'Finalizando sua compra' : 'Ambiente de testes' }}</span>
        </span>
        <button
          type="button"
          class="relative grid size-10 place-items-center rounded-full transition-colors hover:bg-white/10"
          :aria-label="`Abrir carrinho, ${cartItems.length} ${cartItems.length === 1 ? 'produto' : 'produtos'}`"
          @click="cartOpen = true"
        >
          <ShoppingCart class="size-5" aria-hidden="true" />
          <span
            v-if="cartItems.length"
            :key="cartItems.length"
            class="animate-pop absolute -top-0.5 -right-0.5 grid size-5 place-items-center rounded-full bg-highlight text-xs font-bold text-brand"
          >
            {{ cartItems.length }}
          </span>
        </button>
      </div>
    </div>
  </header>
</template>
