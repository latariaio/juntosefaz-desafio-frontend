import type { Product } from './types'

// a API não tem categoria nem detalhes do produto, então são dados de exemplo da vitrine
const extras: Record<string, { category: string; highlights: string[] }> = {
  'ebook-node': {
    category: 'E-books',
    highlights: ['Arquivo digital para ler no computador ou no celular', 'APIs REST com Express, do zero', 'Exemplos de código ao longo do guia'],
  },
  'curso-sql': {
    category: 'Cursos',
    highlights: ['Curso online, no seu ritmo', 'Modelagem de banco de dados', 'Consultas práticas com PostgreSQL'],
  },
  'templates-ui': {
    category: 'Templates',
    highlights: ['Arquivos para baixar', 'Telas de loja', 'Telas de checkout'],
  },
}

export const productExtra = (slug: string) => extras[slug] ?? { category: 'Outros', highlights: [] }

const normalize = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

export function filterProducts(products: Product[], search = '', category = '') {
  const term = normalize(search.trim())

  return products.filter(
    (p) =>
      (!category || productExtra(p.slug).category === category) &&
      normalize(`${p.name} ${p.description}`).includes(term),
  )
}
