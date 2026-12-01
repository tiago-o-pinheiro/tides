import { View } from 'react-native'
import { Plate } from '@tides/ui'
import { MonthHeader } from '../../diary/month-header'
import { LabelPageRow } from '../label-page-row'
import { type MonthSection as MonthSectionData } from '../lib/month-sections'
import { styles } from './styles'

type MonthSectionProps = {
  section: MonthSectionData
  first: boolean
  showYear: boolean
  onOpenDay?: ((moodEntryId: string) => void) | undefined
}

export const MonthSection = ({ section, first, showYear, onOpenDay }: MonthSectionProps) => {
  return (
    <View>
      <MonthHeader
        monthIndex={section.monthIndex}
        year={showYear ? section.year : null}
        afterCard={!first}
        gutter={false}
      />
      <Plate inset="none">
        <View style={styles.clip}>
          {section.rows.map((row, index) => (
            <LabelPageRow key={row.moodEntryId} row={row} first={index === 0} onOpenDay={onOpenDay} />
          ))}
        </View>
      </Plate>
    </View>
  )
}
