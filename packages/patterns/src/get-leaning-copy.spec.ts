import { describe, expect, it } from 'vitest'
import { getLeaningCopy } from './get-leaning-copy'

describe('[getLeaningCopy]', () => {
  it('Given a shipping family and a direction, should resolve the body in the requested locale', () => {
    expect(getLeaningCopy({ templateId: 'leaning-rain', direction: 'lower' }, 'es')).toEqual({
      body: 'Hasta ahora, tus emociones han sido menos intensas en los días de lluvia. Puede que esto cambie.',
    })
  })

  it('Given a family that was deliberately held back, should resolve nothing rather than fall back to another leaf', () => {
    expect(getLeaningCopy({ templateId: 'leaning-pressure', direction: 'higher' }, 'en')).toBeUndefined()
    expect(getLeaningCopy({ templateId: 'leaning-apparent', direction: 'higher' }, 'en')).toBeUndefined()
  })
})
