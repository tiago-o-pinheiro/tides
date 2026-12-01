import { useEffect, useMemo } from 'react'
import { StyleSheet } from 'react-native'
import Animated from 'react-native-reanimated'
import { spacing } from '@tides/styleguide'
import { type TranslationKey } from '@tides/translations'
import { DateWheelColumn } from '../../../shared/components/date-wheel-column'
import { useTranslate } from '../../../../language'
import { useUnsetSettle } from '../../../../../common/hooks/use-unset-settle'
import { useEditDate } from './hooks/use-edit-date'


const MONTH_KEYS: readonly TranslationKey[] = [
  'you.birth.date.month.short.jan',
  'you.birth.date.month.short.feb',
  'you.birth.date.month.short.mar',
  'you.birth.date.month.short.apr',
  'you.birth.date.month.short.may',
  'you.birth.date.month.short.jun',
  'you.birth.date.month.short.jul',
  'you.birth.date.month.short.aug',
  'you.birth.date.month.short.sep',
  'you.birth.date.month.short.oct',
  'you.birth.date.month.short.nov',
  'you.birth.date.month.short.dec',
] as const

type EditDateProps = {
  initial: string | null
  onDraftChange: (next: string) => void
}

export const EditDate = ({ initial, onDraftChange }: EditDateProps) => {
  const form = useEditDate(initial)
  const t = useTranslate()

  const isUnset = initial == null

  useEffect(() => {
    onDraftChange(form.touched ? form.formatted : '')
  }, [form.touched, form.formatted, onDraftChange])

  const dimStyle = useUnsetSettle(isUnset, form.touched)

  const monthLabels = useMemo(() => MONTH_KEYS.map((k) => t(k)), [t])

  return (
    <Animated.View style={[styles.row, dimStyle]}>
      <DateWheelColumn
        variant="fill"
        width={64}
        values={form.days}
        value={form.state.d}
        onChange={form.setDay}
        accessibilityLabel={t('you.birth.date.a11y.day')}
      />
      <DateWheelColumn
        variant="fill"
        width={92}
        values={form.months}
        value={form.state.m}
        onChange={form.setMonth}
        formatter={(i) => monthLabels[i] ?? ''}
        accessibilityLabel={t('you.birth.date.a11y.month')}
      />
      <DateWheelColumn
        variant="fill"
        width={84}
        values={form.years}
        value={form.state.y}
        onChange={form.setYear}
        accessibilityLabel={t('you.birth.date.a11y.year')}
      />
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing[1],
  },
})
