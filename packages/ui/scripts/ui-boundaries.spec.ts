import { describe, expect, it } from 'vitest'
import { findUiBoundaryViolations } from './ui-boundaries'

const root = '/repo'

describe('[ui boundaries]', () => {
  it('rejects promoted components through the old mobile barrel or folder', () => {
    const file = `${root}/apps/mobile/src/screens/example.tsx`
    expect(findUiBoundaryViolations(file, "import { FooterApron } from '../common/components'", root)).toHaveLength(1)
    expect(findUiBoundaryViolations(file, "import { SheetGrabber } from '../common/components/sheet-grabber'", root)).toHaveLength(1)
    expect(findUiBoundaryViolations(file, "import { Switch } from '../common/components'", root)).toHaveLength(1)
    expect(findUiBoundaryViolations(file, "import { Switch } from '../common/components/switch'", root)).toHaveLength(1)
  })

  it('rejects a package import into the mobile app', () => {
    const file = `${root}/packages/ui/src/components/example.tsx`
    expect(findUiBoundaryViolations(file, "import { Thing } from '/repo/apps/mobile/src/common/thing'", root)).toHaveLength(1)
  })

  it('allows package consumers and unrelated mobile components', () => {
    const file = `${root}/apps/mobile/src/screens/example.tsx`
    expect(findUiBoundaryViolations(file, "import { FooterApron } from '@tides/ui'", root)).toEqual([])
    expect(findUiBoundaryViolations(file, "import { FormField } from '../common/components'", root)).toEqual([])
  })

  it('rejects source-deep imports and mocks while allowing public subpaths', () => {
    const file = `${root}/apps/mobile/src/screens/example.spec.tsx`
    expect(findUiBoundaryViolations(file, "import { Stepper } from '@tides/ui/src/components/stepper'", root)).toHaveLength(1)
    expect(findUiBoundaryViolations(file, "vi.mock('@tides/ui/src/hooks/use-reduce-motion', () => ({}))", root)).toHaveLength(1)
    expect(findUiBoundaryViolations(file, "import { Stepper } from '@tides/ui/components/stepper'", root)).toEqual([])
  })
})
