<script setup lang="ts">
import { RouterView } from 'vue-router'
import CartDrawer from '@/components/shop/CartDrawer.vue'
import SiteFooter from '@/components/shop/SiteFooter.vue'
import SiteHeader from '@/components/shop/SiteHeader.vue'
</script>

<template>
  <div class="flex min-h-dvh flex-col">
    <SiteHeader />

    <main class="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:py-8">
      <RouterView v-slot="{ Component, route }">
        <Transition name="page" mode="out-in">
          <!-- a chave recria a tela ao trocar de produto ou pedido, mas não a cada busca -->
          <div :key="route.path">
            <component :is="Component" />
          </div>
        </Transition>
      </RouterView>
    </main>

    <SiteFooter />
    <CartDrawer />
  </div>
</template>
