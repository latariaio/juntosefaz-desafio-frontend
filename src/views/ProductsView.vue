<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import ErrorAlert from '@/components/ErrorAlert.vue'
import ProductCard from '@/components/shop/ProductCard.vue'
import ProductCover from '@/components/shop/ProductCover.vue'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { api } from '@/lib/api'
import { filterProducts, productExtra } from '@/lib/catalog'
import type { Product } from '@/lib/types'

const route = useRoute()
const router = useRouter()

const products = ref<Product[]>([])
const loading = ref(true)
const error = ref('')

const search = computed(() => String(route.query.q ?? ''))
const category = computed(() => String(route.query.categoria ?? ''))
const categories = computed(() => [...new Set(products.value.map((p) => productExtra(p.slug).category))])
const visible = computed(() => filterProducts(products.value, search.value, category.value))

const selectCategory = (name: string) => router.replace({ query: { ...route.query, categoria: name || undefined } })

const heroCovers = [
  { slug: 'templates-ui', class: 'left-0 top-10 -rotate-6', delay: '0.1s' },
  { slug: 'curso-sql', class: 'right-0 top-4 rotate-6', delay: '0.25s' },
  { slug: 'ebook-node', class: 'left-1/4 top-28', delay: '0.4s' },
]

function scrollToProducts() {
  const section = document.getElementById('produtos')
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  section?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' })
  section?.focus({ preventScroll: true })
}

async function load() {
  loading.value = true
  error.value = ''
  try {
    products.value = await api.listProducts()
  } catch (e) {
    error.value = (e as Error).message
  } finally {
    loading.value = false
  }
}

onMounted(load)
</script>

<template>
  <section
    v-if="!search"
    class="mb-10 grid items-center gap-6 overflow-hidden rounded-3xl bg-brand px-6 py-10 text-white sm:px-10 md:grid-cols-2"
  >
    <div>
      <h1 class="text-4xl leading-[1.05] font-bold sm:text-5xl">Aprenda, construa e publique seu próximo projeto</h1>
      <p class="mt-4 max-w-md text-slate-300">E-books, cursos e templates para quem programa. Você paga com Pix, à vista.</p>
      <Button size="lg" class="mt-6 h-12 bg-highlight px-7 text-base text-brand hover:bg-highlight/90" @click="scrollToProducts">
        Ver produtos
      </Button>
    </div>

    <div class="relative mx-auto hidden h-72 w-full max-w-md md:block">
      <div
        v-for="cover in heroCovers"
        :key="cover.slug"
        class="animate-deal absolute w-1/2 overflow-hidden rounded-2xl shadow-2xl"
        :class="cover.class"
        :style="{ animationDelay: cover.delay }"
      >
        <ProductCover :slug="cover.slug" />
      </div>
    </div>
  </section>

  <section id="produtos" tabindex="-1" class="scroll-mt-32 outline-none">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <!-- sem o destaque (durante a busca), este é o título principal da página -->
      <component :is="search ? 'h1' : 'h2'" class="font-heading text-2xl font-bold">
        {{ search ? `Resultados para "${search}"` : 'Todos os produtos' }}
      </component>

      <div class="flex flex-wrap gap-2" role="group" aria-label="Categorias">
        <button
          v-for="name in ['', ...categories]"
          :key="name"
          type="button"
          class="h-9 rounded-full border px-4 text-sm font-medium transition-colors"
          :class="category === name ? 'border-brand bg-brand text-white' : 'bg-card hover:border-brand'"
          :aria-pressed="category === name"
          @click="selectCategory(name)"
        >
          {{ name || 'Tudo' }}
        </button>
      </div>
    </div>

    <p class="sr-only" role="status">{{ loading ? '' : `${visible.length} ${visible.length === 1 ? 'produto' : 'produtos'} na lista` }}</p>

    <ErrorAlert v-if="error" class="mt-6" :message="error" retry @retry="load" />

    <div v-else-if="loading" class="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4" aria-busy="true">
      <Skeleton v-for="n in 8" :key="n" class="h-[28rem] w-full rounded-2xl" />
    </div>

    <p v-else-if="!visible.length" class="mt-6 rounded-2xl border border-dashed p-10 text-center text-muted-foreground">
      {{ products.length ? 'Nada encontrado. Tente outro termo ou categoria.' : 'Nenhum produto disponível no momento.' }}
    </p>

    <TransitionGroup v-else name="grid" tag="div" class="relative mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      <ProductCard v-for="product in visible" :key="product.id" :product="product" />
    </TransitionGroup>
  </section>
</template>
