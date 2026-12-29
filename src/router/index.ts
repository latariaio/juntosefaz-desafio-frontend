import { createRouter, createWebHistory } from 'vue-router'
import ProductsView from '@/views/ProductsView.vue'

export const router = createRouter({
  history: createWebHistory(),
  // página nova começa do topo; buscar ou filtrar não mexe na rolagem
  scrollBehavior: (to, from, saved) => saved ?? (to.path === from.path ? false : { top: 0 }),
  routes: [
    { path: '/', component: ProductsView, meta: { title: 'Produtos' } },
    { path: '/produto/:slug', component: () => import('@/views/ProductView.vue'), props: true, meta: { title: 'Produto' } },
    { path: '/checkout', component: () => import('@/views/CheckoutView.vue'), meta: { title: 'Checkout', checkout: true } },
    { path: '/pedido/:id', component: () => import('@/views/OrderView.vue'), props: true, meta: { title: 'Seu pedido', checkout: true } },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})

router.afterEach((to) => {
  document.title = `${to.meta.title ?? 'Loja'} | Loja Digital`
})
