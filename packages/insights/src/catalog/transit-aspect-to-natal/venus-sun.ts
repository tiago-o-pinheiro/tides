import type { TransitAspectToNatalTemplate } from '../../types'

const VENUS_SUN_FLOW_APPLYING_EN =
  "Venus is approaching an easy angle with your Sun. What you enjoy may fit more easily with how you present yourself. Is there something about yourself you appreciate today?"

const VENUS_SUN_FLOW_SEPARATING_EN =
  "Venus has passed an easy angle with your Sun. That ease between what you enjoy and how you present yourself may be fading. Is there something from the last few days you still value about yourself?"

const VENUS_SUN_FLOW_APPLYING_ES =
  'Venus se acerca a un ángulo fluido con tu Sol, y lo que disfrutas puede encajar mejor con cómo te muestras. Quizá te resulte más fácil aceptar un cumplido o reconocer algo que te gusta de ti. ¿Hay algo de ti que aprecies hoy?'

const VENUS_SUN_FLOW_SEPARATING_ES =
  'Venus ya pasó un ángulo fluido con tu Sol, y la facilidad entre lo que disfrutas y cómo te muestras puede ir bajando. Quizá todavía recuerdes algo que te gustó de ti en los últimos días. ¿Hay algo de entonces que quieras seguir valorando?'

const VENUS_SUN_FLOW_APPLYING_CA =
  'Alguna cosa en l’aire d’avui apunta a Venus i el teu Sol sentint-se més còmodes l’un amb l’altre. És a dir, el que gaudeixes i com et mostres — el teu gust i la teva manera de ser, avui del mateix costat. Potser et resulta més fàcil gaudir de ser tu, i per un cop acceptes un compliment tal com ve. Què de tu t’està resultant fàcil d’estimar, ara mateix?'

const VENUS_SUN_FLOW_SEPARATING_CA =
  'Alguna cosa en l’aire d’avui encara guarda una mica del que resultava fàcil d’estimar. Venus acaba de passar l’angle fàcil amb el teu Sol — el que gaudies trobant-se amb com et mostraves, en els dies que acaben de passar. Potser encara notes una mica d’aquella facilitat, l’hagis buscada o hagi arribat sola. Què vas notar que t’agradava aquests últims dies, d’allò que normalment mires amb més recel?'

const VENUS_SUN_FLOW_APPLYING_PT_BR =
  'Vênus se aproxima de um ângulo fluido com o seu Sol. O que você aprecia pode combinar melhor com o jeito como se mostra, antes do ponto exato. Há algo em você que aprecia hoje?'

const VENUS_SUN_FLOW_SEPARATING_PT_BR =
  'Vênus já passou por um ângulo fluido com o seu Sol. A facilidade entre o que você aprecia e o jeito como se mostra pode estar diminuindo. Há algo dos últimos dias que você ainda valoriza em si?'

const TEMPLATE_BASE = {
  type: 'transit-aspect-to-natal' as const,
  windowClass: 'aspect' as const,
  weight: 0.6,
  cooldownDays: 14,
  transitPlanet: 'venus' as const,
  natalTarget: 'sun' as const,
}

const buildPhasedCopy = (
  applyingEn: string,
  separatingEn: string,
  applyingEs: string,
  separatingEs: string,
  applyingCa: string,
  separatingCa: string,
  applyingPtBr: string,
  separatingPtBr: string,
) => ({
  full: {
    applying: { en: applyingEn, es: applyingEs, 'pt-br': applyingPtBr },
    separating: { en: separatingEn, es: separatingEs, 'pt-br': separatingPtBr },
  },
})

export const transitAspectVenusSunConjunction: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-venus-sun-conjunction',
  aspect: 'conjunction',
  copy: {},
}

export const transitAspectVenusSunOpposition: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-venus-sun-opposition',
  aspect: 'opposition',
  copy: {},
}

export const transitAspectVenusSunSquare: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-venus-sun-square',
  aspect: 'square',
  copy: {},
}

export const transitAspectVenusSunSextile: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-venus-sun-sextile',
  aspect: 'sextile',
  copy: buildPhasedCopy(
    VENUS_SUN_FLOW_APPLYING_EN,
    VENUS_SUN_FLOW_SEPARATING_EN,
    VENUS_SUN_FLOW_APPLYING_ES,
    VENUS_SUN_FLOW_SEPARATING_ES,
    VENUS_SUN_FLOW_APPLYING_CA,
    VENUS_SUN_FLOW_SEPARATING_CA,
    VENUS_SUN_FLOW_APPLYING_PT_BR,
    VENUS_SUN_FLOW_SEPARATING_PT_BR,
  ),
}

export const transitAspectVenusSunTrine: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-venus-sun-trine',
  aspect: 'trine',
  copy: buildPhasedCopy(
    VENUS_SUN_FLOW_APPLYING_EN,
    VENUS_SUN_FLOW_SEPARATING_EN,
    VENUS_SUN_FLOW_APPLYING_ES,
    VENUS_SUN_FLOW_SEPARATING_ES,
    VENUS_SUN_FLOW_APPLYING_CA,
    VENUS_SUN_FLOW_SEPARATING_CA,
    VENUS_SUN_FLOW_APPLYING_PT_BR,
    VENUS_SUN_FLOW_SEPARATING_PT_BR,
  ),
}
