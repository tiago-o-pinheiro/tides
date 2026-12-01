import { describe, expect, it } from 'vitest'
import { translate } from './index'

describe('[tu.natal.house-context]', () => {
  it.each([
    ['en', 'You may notice this most in the area.'],
    ['es', 'Quizá notes este matiz con más claridad aquí — el área.'],
    ['pt-br', 'Talvez você perceba isso com mais clareza nesta área da vida — a área.'],
  ] as const)('should keep the approved %s voice', (locale, expected) => {
    expect(
      translate(
        {
          id: 'tu.natal.house-context',
          replace: {
            area: locale === 'en' ? 'the area' : locale === 'es' ? 'el área' : 'a área',
          },
        },
        locale,
      ),
    ).toBe(expected)
  })
})
