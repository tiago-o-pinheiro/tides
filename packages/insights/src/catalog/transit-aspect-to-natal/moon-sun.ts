import type { TransitAspectToNatalTemplate } from '../../types'

const MOON_SUN_CONJUNCTION_APPLYING_EN =
  "The Moon is approaching your Sun today. What you feel may begin to match how you present yourself. Is anything easier to express right now?"

const MOON_SUN_CONJUNCTION_SEPARATING_EN =
  "The Moon passed your Sun a few hours ago. The strongest meeting of feeling and self-expression is behind you. Have your feelings changed since this morning?"

const MOON_SUN_OPPOSITION_APPLYING_EN =
  "The Moon is approaching an opposition to your Sun. What you feel may contrast with how you present yourself. Do you notice a difference today?"

const MOON_SUN_OPPOSITION_SEPARATING_EN =
  "The Moon has passed an opposition to your Sun. The contrast between what you feel and what you show may be easing. Do you understand a feeling from earlier today any better now?"

const MOON_SUN_FLOW_APPLYING_EN =
  "The Moon is approaching an easy angle with your Sun. It may become easier to show how you feel. Is there something you can express more clearly now?"

const MOON_SUN_FLOW_SEPARATING_EN =
  "The Moon has passed an easy angle with your Sun. The moment of greatest ease in showing how you feel is behind you. Did anything feel simpler earlier today?"

const MOON_SUN_CONJUNCTION_APPLYING_ES =
  'La Luna se acerca a tu Sol hoy, y lo que sientes puede empezar a coincidir con cómo te muestras. El encuentro todavía no es exacto, pero quizá notes más acuerdo entre ambas cosas. ¿Hay algo que te resulte más fácil expresar hoy?'

const MOON_SUN_CONJUNCTION_SEPARATING_ES =
  'La Luna cruzó tu Sol hace unas horas, y el encuentro entre lo que sientes y cómo te muestras ya pasó. Puede que todavía notes algo de esa cercanía mientras avanza el día. ¿Ha cambiado algo en cómo te sientes desde esta mañana?'

const MOON_SUN_OPPOSITION_APPLYING_ES =
  'La Luna se acerca al punto opuesto a tu Sol, y lo que sientes puede contrastar con cómo te muestras. Quizá los demás te vean de una manera distinta a cómo te sientes por dentro. ¿Notas hoy alguna diferencia entre ambas cosas?'

const MOON_SUN_OPPOSITION_SEPARATING_ES =
  'La Luna ya pasó frente a tu Sol, y el contraste entre lo que sientes y cómo te muestras puede estar bajando. Quizá aún recuerdes cómo te sentías en el momento más intenso de hoy. ¿Te ayudó ese momento a ver algo con más claridad?'

const MOON_SUN_FLOW_APPLYING_ES =
  'La Luna se acerca a un ángulo fluido con tu Sol, y quizá te resulte más fácil mostrar cómo te sientes. Esa facilidad puede ir creciendo hoy, aunque el aspecto aún no sea exacto. ¿Hay algo que te resulte más sencillo expresar ahora?'

const MOON_SUN_FLOW_SEPARATING_ES =
  'La Luna ya pasó un ángulo fluido con tu Sol, y el momento de mayor acuerdo entre lo que sientes y cómo te muestras quedó atrás. Puede que aún notes algo de esa facilidad. ¿Hubo algo que te resultara más sencillo hoy?'

const MOON_SUN_CONJUNCTION_APPLYING_CA =
  'L’ambient d’avui porta la Lluna acostant-se al teu Sol — el que sents trobant-se amb el que mostres, cada cop més a prop sense arribar del tot. Potser sents alguna cosa estable en tu acostant-se, encara en camí i no assentada. De vegades es sent com una onada que encara està creixent abans de trencar. Què notes en tu abans que aquesta trobada acabi d’arribar?'

const MOON_SUN_CONJUNCTION_SEPARATING_CA =
  'L’ambient d’ara mateix encara porta alguna cosa de quan la Lluna va creuar el teu Sol avui — el que sents, havent tocat ja el que mostres. Potser sents aquell contacte assentant-se, tot i que just acaba de passar. De vegades es sent com la calma que queda després que se n’han anat les visites. Què se sent diferent en tu ara que el dia ha seguit el seu curs?'

const MOON_SUN_OPPOSITION_APPLYING_CA =
  'L’ambient d’avui porta la Lluna acostant-se al costat oposat del teu Sol — el que sents trobant-se cara a cara amb el que mostres, encara sense arribar al punt exacte. Potser notes que el que sents ara mateix no encaixa del tot amb la versió de tu que la gent veu avui. De vegades es sent com trobar-te el teu propi reflex on no esperaves un mirall. Què sents avui que no acaba d’encaixar amb com sols mostrar-te?'

const MOON_SUN_OPPOSITION_SEPARATING_CA =
  'L’ambient d’ara mateix encara porta alguna cosa de quan la Lluna es va posar davant el teu Sol avui — aquell desajust entre el que senties i el que mostres ja va tenir el seu moment més fort. Potser encara portes un rastre del que aquell sentir et va mostrar, tot i que ja hagi passat. De vegades es sent com un mirall que es desa després d’haver-t’hi vist un instant. Què t’ha fet notar l’ànim d’avui sobre com sols mostrar-te?'

const MOON_SUN_FLOW_APPLYING_CA =
  'Alguna cosa en l’aire d’avui apunta a una calma entre la Lluna i el teu Sol — el que sents i el que mostres no estan discutint, per un cop. Potser notes el teu ànim i la teva manera de ser anant més d’acord del que és habitual, tot i que aquesta calma encara no hagi acabat d’arribar. De vegades es sent com una porta que comença a obrir-se abans que la toquis. Què se sent avui més a l’abast del que és habitual?'

const MOON_SUN_FLOW_SEPARATING_CA =
  'Alguna cosa en l’aire de les últimes hores apuntava a una calma entre la Lluna i el teu Sol — aquell moment en què sentir i mostrar-te encaixaven fàcil ja ha quedat enrere. Potser encara sents un rastre d’aquella calma, tot i que ja ha passat. De vegades es sent com l’escalfor que queda després d’apagar el forn. Què se segueix sentint una mica més fàcil avui, encara que no sàpigues ben bé per què?'

const MOON_SUN_CONJUNCTION_APPLYING_PT_BR =
  'A Lua se aproxima do seu Sol hoje. O que você sente pode começar a combinar com o jeito como se mostra, embora o encontro ainda não seja exato. Há algo que está mais fácil de expressar agora?'

const MOON_SUN_CONJUNCTION_SEPARATING_PT_BR =
  'A Lua passou pelo seu Sol há algumas horas. O encontro entre o que você sente e o jeito como se mostra ficou para trás. Você percebe alguma mudança no que sente desde a manhã?'

const MOON_SUN_OPPOSITION_APPLYING_PT_BR =
  'A Lua se aproxima da oposição com o seu Sol. O que você sente pode contrastar com o jeito como se mostra, antes do ponto exato. Você nota alguma diferença entre essas duas coisas hoje?'

const MOON_SUN_OPPOSITION_SEPARATING_PT_BR =
  'A Lua já passou pela oposição com o seu Sol. O contraste entre o que você sente e o jeito como se mostra pode estar diminuindo. Você entende melhor alguma emoção que teve hoje?'

const MOON_SUN_FLOW_APPLYING_PT_BR =
  'A Lua se aproxima de um ângulo fluido com o seu Sol. Pode ficar mais fácil mostrar o que você sente, embora o aspecto ainda não seja exato. Há algo que você consegue expressar melhor agora?'

const MOON_SUN_FLOW_SEPARATING_PT_BR =
  'A Lua já passou por um ângulo fluido com o seu Sol. O momento de maior facilidade para mostrar o que você sente ficou para trás. Alguma coisa foi mais simples para você hoje?'

const TEMPLATE_BASE = {
  type: 'transit-aspect-to-natal' as const,
  windowClass: 'aspect' as const,
  weight: 0.6,
  cooldownDays: 14,
  transitPlanet: 'moon' as const,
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

export const transitAspectMoonSunConjunction: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-moon-sun-conjunction',
  aspect: 'conjunction',
  copy: buildPhasedCopy(
    MOON_SUN_CONJUNCTION_APPLYING_EN,
    MOON_SUN_CONJUNCTION_SEPARATING_EN,
    MOON_SUN_CONJUNCTION_APPLYING_ES,
    MOON_SUN_CONJUNCTION_SEPARATING_ES,
    MOON_SUN_CONJUNCTION_APPLYING_CA,
    MOON_SUN_CONJUNCTION_SEPARATING_CA,
    MOON_SUN_CONJUNCTION_APPLYING_PT_BR,
    MOON_SUN_CONJUNCTION_SEPARATING_PT_BR,
  ),
}

export const transitAspectMoonSunOpposition: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-moon-sun-opposition',
  aspect: 'opposition',
  copy: buildPhasedCopy(
    MOON_SUN_OPPOSITION_APPLYING_EN,
    MOON_SUN_OPPOSITION_SEPARATING_EN,
    MOON_SUN_OPPOSITION_APPLYING_ES,
    MOON_SUN_OPPOSITION_SEPARATING_ES,
    MOON_SUN_OPPOSITION_APPLYING_CA,
    MOON_SUN_OPPOSITION_SEPARATING_CA,
    MOON_SUN_OPPOSITION_APPLYING_PT_BR,
    MOON_SUN_OPPOSITION_SEPARATING_PT_BR,
  ),
}

export const transitAspectMoonSunSquare: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-moon-sun-square',
  aspect: 'square',
  copy: {},
}

export const transitAspectMoonSunSextile: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-moon-sun-sextile',
  aspect: 'sextile',
  copy: buildPhasedCopy(
    MOON_SUN_FLOW_APPLYING_EN,
    MOON_SUN_FLOW_SEPARATING_EN,
    MOON_SUN_FLOW_APPLYING_ES,
    MOON_SUN_FLOW_SEPARATING_ES,
    MOON_SUN_FLOW_APPLYING_CA,
    MOON_SUN_FLOW_SEPARATING_CA,
    MOON_SUN_FLOW_APPLYING_PT_BR,
    MOON_SUN_FLOW_SEPARATING_PT_BR,
  ),
}

export const transitAspectMoonSunTrine: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-moon-sun-trine',
  aspect: 'trine',
  copy: buildPhasedCopy(
    MOON_SUN_FLOW_APPLYING_EN,
    MOON_SUN_FLOW_SEPARATING_EN,
    MOON_SUN_FLOW_APPLYING_ES,
    MOON_SUN_FLOW_SEPARATING_ES,
    MOON_SUN_FLOW_APPLYING_CA,
    MOON_SUN_FLOW_SEPARATING_CA,
    MOON_SUN_FLOW_APPLYING_PT_BR,
    MOON_SUN_FLOW_SEPARATING_PT_BR,
  ),
}
