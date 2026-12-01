import { Models } from '@tides/models'
import { patchMeOptimistic } from '../../../../../core/services/outbox'
import { REFLECTION_LENS_OPTION_LABEL_KEY, reflectionLensOf } from '../../lib'
import { ChoiceList } from '../detail-choice-list'
import { DetailShell, DetailTitle } from '../detail-shell'
import type { SettingsDetailContext } from './settings-detail.types'

const LENS_NOTE_KEY = {
  gestalt: 'you.reflection.lens.note.gestalt',
  psychoanalysis: 'you.reflection.lens.note.psychoanalysis',
  cbt: 'you.reflection.lens.note.cbt',
  'neo-spiritual': 'you.reflection.lens.note.neo-spiritual',
} as const

export const LensDetail = ({ ctx }: { ctx: SettingsDetailContext }) => {
  const { t, user, onBack } = ctx
  const current = reflectionLensOf(user)

  return (
    <DetailShell
      crumb={t('you.reflection.header')}
      onBack={onBack}
      backLabel={t('you.settings.action.back')}
    >
      <DetailTitle
        aside={t(
          user?.aiReflectionsEnabled === true
            ? 'you.reflection.lens.aside'
            : 'you.reflection.lens.aside.off',
        )}
      >
        {t('you.reflection.lens.label')}
      </DetailTitle>
      <ChoiceList
        value={current}
        onChange={(next) => {
          void patchMeOptimistic({ reflectionLens: next as Models.ReflectionLens })
        }}
        options={Models.REFLECTION_LENSES.map((lens) => ({
          id: lens,
          label: t(REFLECTION_LENS_OPTION_LABEL_KEY[lens]),
          note: t(LENS_NOTE_KEY[lens]),
        }))}
      />
    </DetailShell>
  )
}
