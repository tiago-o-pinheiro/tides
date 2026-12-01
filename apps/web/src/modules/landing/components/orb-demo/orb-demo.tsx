import type { OrbDemoCopy } from '@/content'
import { Plate } from '../plate'
import { OrbDemoIsland } from './orb-demo-island'
import styles from './styles.module.css'
import { BrandText } from '@/common/components/brand-text'

type OrbDemoProps = {
  copy: OrbDemoCopy
}

const DEFAULT_WORD_SLOT = 2

export const OrbDemo = ({ copy }: OrbDemoProps) => (
  <section aria-label={copy.label}>
    <Plate shape="large">
      <div className={styles.card}>
        <OrbDemoIsland
          words={copy.words}
          eyebrow={copy.eyebrow}
          legend={copy.legend}
          initialSlot={DEFAULT_WORD_SLOT}
        />
        <p className={styles.caption}><BrandText>{copy.caption}</BrandText></p>
        <p className={styles.preview}><BrandText>{copy.preview}</BrandText></p>
      </div>
    </Plate>
  </section>
)
