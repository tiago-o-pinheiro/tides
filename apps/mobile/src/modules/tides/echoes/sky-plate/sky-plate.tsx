import { Fragment, type ComponentProps } from 'react'
import type { TranslationKey } from '@tides/translations'
import Animated from 'react-native-reanimated'
import { ContactCard } from '../contact-card'
import { EcoRubric } from '../eco-rubric'
import type { SkyPlateRow } from '../lib/select-sky-plate'
import { styles } from './styles'

type Entering = NonNullable<ComponentProps<typeof Animated.View>['entering']>

type SkyPlateProps = {
  rows: readonly SkyPlateRow[]
  rubricEntering: Entering
  rowEntering: (index: number) => Entering
  labelKey?: TranslationKey
}

export const SkyPlate = ({ rows, rubricEntering, rowEntering, labelKey = 'notice.sky.rubric' }: SkyPlateProps) => {
  if (rows.length === 0) return null

  return (
    <Fragment>
      <Animated.View entering={rubricEntering} style={styles.rubric}>
        <EcoRubric labelKey={labelKey} />
      </Animated.View>

      {rows.map((row, index) => (
        <Animated.View
          key={row.key}
          entering={rowEntering(index)}
          style={index === 0 ? styles.firstCard : styles.card}
        >
          <ContactCard
            contact={row.contact}
            detail={row.detail}
            figure={index === 0 ? 'lead' : 'ambient'}
          />
        </Animated.View>
      ))}
    </Fragment>
  )
}
