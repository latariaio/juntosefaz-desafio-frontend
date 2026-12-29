import { expect, test } from 'vitest'
import { filterProducts, productExtra } from './catalog'

const products = [
  { id: '1', slug: 'ebook-node', name: 'E-book: APIs com Node.js', description: 'Guia prático.', price_cents: 3990 },
  { id: '2', slug: 'curso-sql', name: 'Curso: SQL', description: 'Modelagem de dados.', price_cents: 8990 },
]
const slugs = (search?: string, category?: string) => filterProducts(products, search, category).map((p) => p.slug)

test('busca ignora acento e maiúsculas', () => {
  expect(slugs('PRATICO')).toEqual(['ebook-node'])
})

test('filtra por categoria junto com a busca', () => {
  expect(slugs('', 'Cursos')).toEqual(['curso-sql'])
  expect(slugs('node', 'Cursos')).toEqual([])
})

test('produto sem dados extras continua aparecendo', () => {
  expect(productExtra('novo')).toMatchObject({ category: 'Outros', highlights: [] })
})
