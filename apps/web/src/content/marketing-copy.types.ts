export type FeatureCopy = {
  title: string
  body: string
  shotAlt: string
}

export type WriteFeatureCopy = FeatureCopy & { brandLine: string }

export type ListRowCopy = {
  title: string
  body: string
}

export type ListSectionCopy = {
  title: string
  sub: string
  rows: readonly ListRowCopy[]
}

export type OrbDemoCopy = {
  label: string
  eyebrow: string
  legend: string
  words: readonly string[]
  caption: string
  preview: string
}

export type NoticedCopy = {
  title: string
  body: string
  example: {
    label: string
    impression: string
    evidence: string
    confirm: string
    reject: string
  }
  facts: readonly string[]
}

export type SiteCopy = {
  nav: { how: string; privacy: string; getApp: string }
  hero: { title: string; sub: string; assurance: string; languages: string; orb: OrbDemoCopy }
  store: { iosPending: string }
  features: {
    write: WriteFeatureCopy
    read: FeatureCopy
    remember: FeatureCopy
    echoes: FeatureCopy
  }
  noticed: NoticedCopy
  privacy: ListSectionCopy
  download: { title: string; sub: string }
  footer: { brand: string; year: number; privacy: string; terms: string; contact: string }
}

export type MarketingCopy = {
  meta: {
    title: string
    description: string
    privacy: { title: string; description: string }
    terms: { title: string; description: string }
  }
  og: { alt: string; sub: string }
  a11y: {
    langNav: string
    legalNav: string
    siteNav: string
    home: string
    skipToContent: string
  }
  legal: { skip: string; englishOnly: string }
  site: SiteCopy
}
