import type { Product } from './types'

// a API não tem categoria, capa nem detalhes do produto: são dados de exemplo da vitrine
type Cover =
  | { type: 'book'; title: string; tag: string; color: string; bg: string }
  | { type: 'course'; title: string; lines: string[]; bg: string }
  | { type: 'screens' | 'icons' | 'sheet' | 'landing'; bg: string }

type Extra = { category: string; highlights: string[]; cover: Cover }

const ebook = (title: string, tag: string, color: string, bg: string, highlights: string[]): Extra => ({
  category: 'E-books',
  highlights: ['Arquivo digital para ler no computador ou no celular', ...highlights],
  cover: { type: 'book', title, tag, color, bg },
})

const course = (title: string, lines: string[], bg: string, highlights: string[]): Extra => ({
  category: 'Cursos',
  highlights: ['Curso online, no seu ritmo', ...highlights],
  cover: { type: 'course', title, lines, bg },
})

const extras: Record<string, Extra> = {
  'ebook-node': ebook('APIs com Node.js', "app.get('/api')", '#0b7a5b', '#dcefe6', [
    'APIs REST com Express, do zero',
    'Exemplos de código ao longo do guia',
  ]),
  'ebook-typescript': ebook('TypeScript sem mistério', 'type Id<T>', '#2456a6', '#dbe7f8', [
    'Tipos e generics explicados com calma',
    'Boas práticas com exemplos curtos',
  ]),
  'ebook-docker': ebook('Docker para devs', 'compose up', '#0f5f78', '#d9eef3', [
    'Imagens e volumes no dia a dia',
    'Ambiente completo com Docker Compose',
  ]),
  'ebook-seguranca-api': ebook('Segurança em APIs', '401 / 403', '#8a2f3b', '#f6dfe1', [
    'Validação e autenticação',
    'Proteção dos dados dos usuários',
  ]),
  'curso-sql': course('SQL na prática', ['select nome, total', 'from pedidos', "where status = 'PAID'", 'order by total desc;'], '#dde3f5', [
    'Modelagem de banco de dados',
    'Consultas práticas com PostgreSQL',
  ]),
  'curso-git': course('Git e GitHub', ['git switch -c feature', 'git add .', 'git commit -m "feat"', 'git push'], '#fbe0d8', [
    'Commits e branches sem medo',
    'Trabalho em equipe no GitHub',
  ]),
  'curso-vue': course('Vue 3 do zero', ['<script setup>', 'const total = ref(0)', '</script>', '<p>{{ total }}</p>'], '#dcefe6', [
    'Composition API e rotas',
    'Consumo de APIs na prática',
  ]),
  'curso-testes': course('Testes automatizados', ["test('soma', () => {", '  expect(soma(2, 2))', '    .toBe(4)', '})'], '#e8e0f4', [
    'Testes unitários e de integração',
    'Exemplos com Vitest',
  ]),
  'templates-ui': {
    category: 'Templates',
    highlights: ['Arquivos para baixar', 'Telas de loja', 'Telas de checkout'],
    cover: { type: 'screens', bg: '#fdeec2' },
  },
  'template-landing': {
    category: 'Templates',
    highlights: ['Arquivos para baixar', 'Página de vendas responsiva', 'Pronta para editar'],
    cover: { type: 'landing', bg: '#fbe0d8' },
  },
  'pacote-icones': {
    category: 'Recursos',
    highlights: ['300 ícones em SVG', 'Para usar em interfaces web'],
    cover: { type: 'icons', bg: '#e8e0f4' },
  },
  'planilha-financeira': {
    category: 'Recursos',
    highlights: ['Controle de receitas e despesas', 'Acompanhamento de metas'],
    cover: { type: 'sheet', bg: '#dcefe6' },
  },
}

export const productExtra = (slug: string) => extras[slug] ?? { category: 'Outros', highlights: [], cover: undefined }

const normalize = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

export function filterProducts(products: Product[], search = '', category = '') {
  const term = normalize(search.trim())

  return products.filter(
    (p) =>
      (!category || productExtra(p.slug).category === category) &&
      normalize(`${p.name} ${p.description}`).includes(term),
  )
}
