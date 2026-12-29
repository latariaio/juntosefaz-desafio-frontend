import { expect, test } from 'vitest'
import { productExtra } from './catalog'

test('produto sem dados extras continua aparecendo', () => {
  expect(productExtra('novo')).toEqual({ highlights: [], cover: undefined })
})
