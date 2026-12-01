import type { ListSectionCopy } from '@/content'
import { SiteWrap } from '@/common/components/site-wrap'
import { ListRow } from '../list-row'
import { Plate } from '../plate'
import { SectionHeading } from '../section-heading'
import { SiteSection } from '../site-section'
import { SplitRow } from '../split-row'
import styles from './styles.module.css'

type ListSectionProps = {
  id: string
  copy: ListSectionCopy
}

export const ListSection = ({ id, copy }: ListSectionProps) => (
  <SiteSection id={id} spacing="section">
    <SiteWrap>
      <SplitRow ratio="aside">
        <div className={styles.heading}>
          <SectionHeading title={copy.title} description={copy.sub} />
        </div>
        <Plate shape="list">
          {copy.rows.map((row) => (
            <ListRow key={row.title} title={row.title} body={row.body} />
          ))}
        </Plate>
      </SplitRow>
    </SiteWrap>
  </SiteSection>
)
