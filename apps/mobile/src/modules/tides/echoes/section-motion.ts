import { type SectionMotion, type SectionMotionProps } from './section-motion.types'

export const sectionMotion = ({ entering, layout }: SectionMotionProps): SectionMotion => ({
  ...(entering === undefined ? {} : { entering }),
  ...(layout === undefined ? {} : { layout }),
})
