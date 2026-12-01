import type { TransitAspectToNatalTemplate } from '../../types'

const MOON_VENUS_FLOW_APPLYING_EN =
  "The Moon is approaching an easy angle with your Venus. What you feel may fit more easily with what you enjoy. Has something small pleased you today?"

const MOON_VENUS_FLOW_SEPARATING_EN =
  "The Moon has passed an easy angle with your Venus. The moment of greatest ease between feeling and enjoyment is behind you. Do you remember something pleasant from earlier today?"

const MOON_VENUS_FLOW_APPLYING_ES =
  'La Luna se acerca a un ángulo fluido con tu Venus, y cómo te sientes puede encajar con lo que disfrutas. Quizá te resulte más fácil apreciar algo pequeño hoy, aunque el aspecto aún se esté formando. ¿Hay algo que te haya gustado hoy?'

const MOON_VENUS_FLOW_SEPARATING_ES =
  'La Luna ya pasó un ángulo fluido con tu Venus, y el momento de mayor facilidad entre cómo te sientes y lo que disfrutas quedó atrás. Quizá todavía recuerdes algo agradable de esta mañana. ¿Hay algo de esas horas que siga contigo?'

const MOON_VENUS_FLOW_APPLYING_CA =
  'Alguna cosa en l’aire d’avui apunta a la Lluna i la teva Venus movent-se amb més facilitat. És a dir, com et sents i el que gaudeixes, una mica més a prop avui del que és habitual. Potser avui et costa menys gaudir de les coses petites, com la llum d’aquesta tarda. Què t’ha semblat bonic avui, sense buscar-ho?'

const MOON_VENUS_FLOW_SEPARATING_CA =
  'Alguna cosa en l’aire d’avui encara guarda una mica d’aquella facilitat d’abans. La Lluna acaba de creuar la teva Venus — com et sents, quedant-te encara amb una mica del que gaudeixes. Potser encara notes un rastre d’aquella facilitat, com una cançó que se t’ha quedat enganxada des d’aquest matí. Què et queda encara d’aquest matí?'

const MOON_VENUS_FLOW_APPLYING_PT_BR =
  'A Lua se aproxima de um ângulo fluido com a sua Vênus. O que você sente pode combinar com o que aprecia, antes do ponto exato. Há algo pequeno de que você gostou hoje?'

const MOON_VENUS_FLOW_SEPARATING_PT_BR =
  'A Lua já passou por um ângulo fluido com a sua Vênus. A maior facilidade entre o que você sente e o que aprecia ficou para trás. Você se lembra de algo agradável de hoje mais cedo?'

const TEMPLATE_BASE = {
  type: 'transit-aspect-to-natal' as const,
  windowClass: 'aspect' as const,
  weight: 0.6,
  cooldownDays: 14,
  transitPlanet: 'moon' as const,
  natalTarget: 'venus' as const,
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

export const transitAspectMoonVenusConjunction: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-moon-venus-conjunction',
  aspect: 'conjunction',
  copy: {},
}

export const transitAspectMoonVenusOpposition: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-moon-venus-opposition',
  aspect: 'opposition',
  copy: {},
}

export const transitAspectMoonVenusSquare: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-moon-venus-square',
  aspect: 'square',
  copy: {},
}

export const transitAspectMoonVenusSextile: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-moon-venus-sextile',
  aspect: 'sextile',
  copy: buildPhasedCopy(
    MOON_VENUS_FLOW_APPLYING_EN,
    MOON_VENUS_FLOW_SEPARATING_EN,
    MOON_VENUS_FLOW_APPLYING_ES,
    MOON_VENUS_FLOW_SEPARATING_ES,
    MOON_VENUS_FLOW_APPLYING_CA,
    MOON_VENUS_FLOW_SEPARATING_CA,
    MOON_VENUS_FLOW_APPLYING_PT_BR,
    MOON_VENUS_FLOW_SEPARATING_PT_BR,
  ),
}

export const transitAspectMoonVenusTrine: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-moon-venus-trine',
  aspect: 'trine',
  copy: buildPhasedCopy(
    MOON_VENUS_FLOW_APPLYING_EN,
    MOON_VENUS_FLOW_SEPARATING_EN,
    MOON_VENUS_FLOW_APPLYING_ES,
    MOON_VENUS_FLOW_SEPARATING_ES,
    MOON_VENUS_FLOW_APPLYING_CA,
    MOON_VENUS_FLOW_SEPARATING_CA,
    MOON_VENUS_FLOW_APPLYING_PT_BR,
    MOON_VENUS_FLOW_SEPARATING_PT_BR,
  ),
}
