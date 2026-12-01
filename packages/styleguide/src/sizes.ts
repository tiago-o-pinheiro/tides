import { spacing } from './spacing'
import { TAB_LABEL_FONT_SCALE_CEILING } from './tab-bar-scale'

const buttonHeight = { hero: 56, standard: 52 } as const
const buttonCompactHeight = 44

const rowChevron = 14

const touchTarget = { min: 44, comfortable: 48 } as const

export const sizes = {
  rowChevron,
  fontScaleCeiling: {
    eyebrow: 1.6,
    chrome: 1.6,
    fixed: 1.3,
    display: 1.3,
    title: 1.6,
    body: 2.0,
    instrument: 1.1,
    todayGreeting: 1.3,
  },
  intensity: { maxWidth: 360 },
  haze: { maxLines: 5 },
  plateRow: { minHeight: spacing[13] },
  labelKindInlineMaxFontScale: 1.3,
  wordmark: { glyph: 40, glyphHero: 30 },
  orb: {
    default: 220,
    compact: 154,
    /** @deprecated for popups — use `sizes.orb.modal*` via `use-popup-orb-size` */
    weeklyCard: 154,
    dial: 224,
    modalMax: 154,
    modalMin: 88,
    modalViewportFraction: 0.16,
    modalBlockFactor: 1.5,
  },
  moodBeads: { footprint: 18 },
  text: {
    cardSummaryLines: 4,
    reflectionCardLines: 3,
    horoscopeLeadLines: 2,
    narrowMeasure: 280,
    settledLineMeasure: 300,
    contentMeasure: 320,
    modalReadingMinLines: 5,
    modalTitleLines: 2,
  },
  glyph: {
    moon: 22,
    moonInline: 14,
    action: 18,
    kind: 20,
  },
  entryFace: {
    orb: 88,
    orbCompact: 56,
    orbLift: spacing[4],
    identityGap: spacing[3],
    questionGap: spacing[10],
    doorsGap: spacing[2],
    doorPaddingHorizontal: spacing[4],
    doorGlyphGap: spacing[3],
    glyphNudge: 2,
    facePaddingBottom: spacing[8],
    savedLineGap: spacing[5],
    savedPaddingBottom: spacing[10],
    dreamTitleGap: { keyboardDown: spacing[10], keyboardUp: spacing[6] },
    keyboardBreath: { rest: spacing[6], tight: spacing[3] },
    fieldMinLines: { rest: 3, tight: 2 },
  },
  modal: {
    compactViewportHeight: 700,
  },
  readingFade: {
    bandLinesTop: 1.5,
    bandLinesBottom: 2,
    gateLines: 1,
    edgeExponent: 1.6,
    sheet: { bandLinesTop: 1, bandLinesBottom: 1.5 },
  },
  touchTarget,
  chrome: { glyph: 20, pillMaxWidth: '60%' },
  skeleton: {
    barShare: 0.4,
    proseWidths: ['100%', '94%', '98%'],
    lastLineWidth: '62%',
    titleWidth: '70%',
    dateWidth: '38%',
    moodWidth: '45%',
    readingLines: 3,
    pageLines: 4,
    dreamLines: 5,
  },
  avatar: { size: touchTarget.min, monogramFontSize: 18 },
  labelChip: { height: 32, hitSlopVertical: 6, hitSlopHorizontal: 6, paddingHorizontal: 12, glyph: 14 },
  cellImage: {
    coverAspect: 2 / 3,
    bannerHeight: 220,
    thumb: 64,
    thumbRadius: 14,
    thumbGap: 14,
    agoCropHeight: 132,
    frameAspect: 16 / 9,
    frameRadius: 16,
    letterBandAspect: 3,
    fadeShare: { dark: 0.5, light: 0.38 },
  },
  openMark: { diameter: 32, glyph: 16 },
  explainRow: { box: 40, radius: 12, glyph: 20 },
  boxHeader: { glyph: 20, mark: 28 },
  emptyState: { maxWidth: 300 },
  miniLabel: { glyph: 12, gap: 12 },
  diary: { moodDot: 10 },
  themeRow: { glyph: 18 },
  signature: { markWidth: 22, markHeight: 10 },
  relationConnector: { diameter: 32, glyph: 16, margin: 6, joinDot: 4 },
  /** @deprecated use `button.height.standard` */
  bottomActionHeight: buttonHeight.standard,
  editDestructiveArmUnderline: {
    widthFraction: 0.6,
  },
  wheel: {
    hourColumnWidth: 120,
  },
  wheelRow: {
    fontSizeByDist: [30, 22, 18, 18] as readonly number[],
    opacityByDist: [1.0, 1.0, 1.0, 0.35] as readonly number[],
    weightByDist: ['500', '400', '400', '400'] as readonly ('400' | '500')[],
    compactOpacityByDist: [1, 0.7, 0.25, 0] as readonly number[],
    compactFontSizeByDist: [24, 19, 17, 17] as readonly number[],
    minFontSize: 15,
    baseHeightByVariant: { compact: 42, fill: 56 },
    fontScaleCeilingByVariant: { compact: 1.3, fill: 1.4 },
    containerGrowthCap: 1.35,
    visibleRows: 5,
    minVisibleRows: 3,
  },
  crumb: {
    parentMaxWidthFraction: 0.58,
  },
  specialCarousel: {
    dot: 4,
    // R-MED-1: a resting floor, not a fixed height — the value the carousel
    // spec §3.1 asked for and never got. No face sits below it; any face may
    // grow above it when the reader's font scale requires.
    faceMinHeight: spacing[14] * 3,
  },
  onboardingFooterLift: 28,
  onboardingFooterKeyboardGap: spacing[4],
  onboardingFooterFalloff: spacing[5],
  onboardingFooterReserveFloor: 248,
  onboardingFooterClearance: spacing[10],
  onboardingFooterClearanceLifted: spacing[2],
  // spacing[2] + a 44 touch target: the row the band must hold at full
  // canvas so no scrolling text can be read through the back glyph.
  onboardingHeadChrome: 52,
  // A ramp that reached zero at the chrome row's own bottom edge left text
  // roughly half-legible behind the glyph, so the band holds solid across the
  // row and spends its fade below it.
  onboardingHeadFalloff: 52 + spacing[5],
  scrollEdgeMask: {
    activationDistance: 12,
    rampAlpha: { lowerThird: 0.35, upperThird: 0.8 },
    statusBarOverlap: 4,
    statusBarBand: 48,
  },
  field: {
    minHeight: touchTarget.comfortable,
    ruleSlot: 2,
    ruleRest: 1,
    ruleFocus: 2,
    fontScaleCeiling: { input: 1.4, label: 1.4, note: 1.6 },
    // six codeEntry digits plus their tracking: ~163 at 1.0, ~227 at the 1.4
    // input ceiling on Android, where letterSpacing scales in em. 240 clears
    // both platforms and still fits the gutters of a 320dp device.
    codeMeasure: 240,
  },
  button: {
    height: buttonHeight,
    compactHeight: buttonCompactHeight,
    compactGlyph: 18,
    minLabelFontSize: 13,
    pillPaddingHorizontal: 28,
    pillPaddingVertical: spacing[3],
    labelFontScaleCeiling: 1.3,
    chipPaddingHorizontal: 22,
    chipPaddingVertical: 12,
    rowGap: 10,
    dot: 6,
    focusRingWidth: 2,
    focusRingGap: 2,
  },
  tabBar: {
    labelFontScaleCeiling: TAB_LABEL_FONT_SCALE_CEILING,
  },
  arrival: {
    ruleWidth: 26,
    ruleHeight: 1,
    riseTranslateY: 7,
    lastLineSolidUntil: 0.46,
    lastLineGoneAt: 0.94,
    measureTimeoutMs: 250,
  },
  sweep: {
    bandHalfWidth: 0.48,
    travel: 3.2,
    offset: 1.1,
  },
  settings: {
    rowIndent: 20,
    rowGap: spacing[1],
    sectionGapTop: spacing[8],
    sectionGapFirst: spacing[2],
    sectionHeaderGapBottom: spacing[3],
    choiceDot: { on: 8, off: 6, ring: 1 },
    stateDot: { row: 7, value: 4 },
    chevron: rowChevron,
    grabber: { barWidth: 22, barHeight: 4, dot: 4, gap: 6 },
    fallbackTopInset: 14,
    controlColumnMaxWidth: 96,
    wheelFontScaleCeiling: 1.3,
  },
  sheet: {
    textBreath: spacing[6],
    footerReserve: 96,
    minViewportFraction: 0.42,
    topClearance: spacing[6],
    hardMaxViewportFraction: 0.92,
  },
  stepper: {
    arrowVisualWidth: 28,
    arrowTarget: 44,
    numeralMinWidth: 58,
    unitGap: spacing[7],
  },
  control: {
    toggle: { width: 44, height: 28, knob: 18, channel: 4, knobRing: 1.5 },
    scale: { slope: 0.5, cap: 1.35 },
  },
  questions: {
    // the permanently reserved leading gutter for the selection dot
    optionGutter: 20,
    // Ø, radius.full
    selectionDot: 6,
    // Closing's first-frame scroll floor; measurement takes over when the
    // fixed two-pill footer and factual note grow beyond it.
    footerReserveClosing: 296,
  },
  almanac: {
    heroMoon: 56,
    stationInner: 26,
    stationOuter: 22,
    // the taller of stationInner/stationOuter — a fixed slot so the
    // outer/inner size alternation never shifts the date label's baseline
    stationGlyphSlot: 26,
    // the station columns are `flex: 1` inside the plate, not fixed; this is
    // the floor a width budget asserts against, never a rendered width
    stationColumnMin: 52,
    slot: { w: 96, h: 42 },
    arc: { w: 96, h: 24 },
    curve: { w: 96, h: 20 },
    glyph: 24,
    contactGlyph: 19,
    reading: { glyph: 16, glyphToDate: 6 },
    runDot: { edge: 3, center: 4 },
    popupRing: 56,
    sheetEmblem: 40,
    constellation: {
      lead: { size: 84, dotAlpha: 0.3, lineAlpha: 0.09 },
      ambient: { size: 64, dotAlpha: 0.2, lineAlpha: 0.06 },
      anchor: { top: 0, right: 0 },
    },
  },
  voice: { orb: 120, orbBox: 140, zoneMinHeight: 240, haloScale: 1.6, modeSegment: 40, modeGlyph: 16, modeGlyphFontScaleCeiling: 1.1, fontScaleCeiling: 1.3 },
  composer: {
    capsule: { height: 48, mark: 18, glyph: 14, dividerWidth: 1, dividerHeight: 20 },
    accessoryBar: 64,
    accessoryRestFloor: spacing[7],
    micSlot: touchTarget.min,
    topBar: touchTarget.min,
  },
  dayPage: {
    wordsLines: { fromComposer: 4, reopenedWhole: 10, reopenedClamp: 8, clamp: 4, preview: 3 },
    unfoldGlyph: 16,
    threadGlyph: 20,
    ideaLines: 10,
  },
  signin: {
    panelRadius: 28,
    panelPadding: 24,
    buttonHeight: 52,
    buttonGap: 12,
    brandGap: 4,
    promiseGap: 14,
    subGap: 2,
    fontScaleCeiling: 1.3,
    fontScaleCeilingCompact: 1.15,
    compactWindowHeight: 720,
  },
  authSheet: {
    top: 104,
    rowGap: 24,
  },
  you: {
    natalDoorHeight: 76,
    natalDoorThumb: 64,
    natalWheel: 297,
    essay: {
      keptDot: 6,
      openerLines: 4,
      titleScaleCeiling: 1.3,
      openerScaleCeiling: 1.45,
      proseScaleCeiling: 1.6,
      keptLimit: 2,
    },
    headerImage: 148,
    wordColumn: 84,
    countColumn: 56,
    barHeight: 10,
    essayTile: 40,
    wordRowMin: 28,
    stackFontScale: 1.3,
  },
  astro: {
    offerAspect: 2.28,
    skyHeader: 300,
    elementFrame: 228,
    elementFrameMin: 112,
    cardArtAspect: 2,
    cardArtAspectLarge: 2.5,
    chapterTile: 40,
    chipGlyph: 16,
    chapterLines: 3,
    chapterLinesLarge: 5,
    chapterLinesLargeFontScale: 1.5,
    frameMaxViewport: 0.26,
  },
} as const

export type SizeToken = keyof typeof sizes
