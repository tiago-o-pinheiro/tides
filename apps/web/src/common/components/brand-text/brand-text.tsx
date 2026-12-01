import { splitBrandName } from './split-brand-name'

type BrandTextProps = {
  children: string
}

export const BrandText = ({ children }: BrandTextProps) =>
  splitBrandName(children).map((segment, index) =>
    segment.isBrand ? (
      <span key={index} translate="no">
        {segment.text}
      </span>
    ) : (
      segment.text
    ),
  )
