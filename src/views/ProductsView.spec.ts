// @vitest-environment jsdom
import { flushPromises, mount, RouterLinkStub } from '@vue/test-utils'
import { reactive } from 'vue'
import { expect, test, vi } from 'vitest'
import ProductsView from './ProductsView.vue'
import { api } from '@/lib/api'

const route = reactive({ query: {} as Record<string, string> })
vi.mock('vue-router', async (original) => ({
  ...(await original<object>()),
  useRoute: () => route,
  useRouter: () => ({ replace: vi.fn() }),
}))
vi.mock('@/lib/api', async (original) => ({ ...(await original<object>()), api: { listProducts: vi.fn() } }))

const product = (slug: string, category: string) => ({ id: slug, slug, name: slug, description: '', price_cents: 100, category })

test('monta as categorias pela API e filtra nela', async () => {
  vi.useFakeTimers()
  const all = [product('ebook-node', 'E-books'), product('curso-sql', 'Cursos')]
  vi.mocked(api.listProducts).mockImplementation(async (filters) => (filters?.category ? [all[1]!] : all))

  const screen = mount(ProductsView, { global: { stubs: { RouterLink: RouterLinkStub } } })
  await flushPromises()
  expect(screen.findAll('[role="group"] button').map((b) => b.text())).toEqual(['Tudo', 'Cursos', 'E-books'])

  route.query = { categoria: 'Cursos' }
  await vi.advanceTimersByTimeAsync(250)
  await flushPromises()

  expect(api.listProducts).toHaveBeenLastCalledWith({ search: '', category: 'Cursos' })
  expect(screen.find('[role="status"]').text()).toBe('1 produto na lista')
  screen.unmount()
  vi.useRealTimers()
})
