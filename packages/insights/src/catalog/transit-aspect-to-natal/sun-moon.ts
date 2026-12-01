import type { TransitAspectToNatalTemplate } from '../../types'

const SUN_MOON_CONJUNCTION_APPLYING_EN =
  "The Sun is approaching your Moon this week. How you present yourself and what you feel may come together. Have you noticed any change between what you do and what you feel?"

const SUN_MOON_CONJUNCTION_SEPARATING_EN =
  "The Sun has passed your Moon. The strongest meeting of what you showed and felt is behind you. Does something you said or did then make more sense now?"

const SUN_MOON_OPPOSITION_APPLYING_EN =
  "The Sun is approaching an opposition to your Moon. How you present yourself may differ from what you feel. Is there a difference between the two today?"

const SUN_MOON_OPPOSITION_SEPARATING_EN =
  "The Sun has passed an opposition to your Moon. The contrast between what you showed and felt may be easing. Do you understand a recent feeling any better now?"

const SUN_MOON_TENSION_APPLYING_EN =
  "The Sun is approaching a tense angle with your Moon. What you do may clash with what you feel, and that tension may grow. Have you noticed a mismatch this week?"

const SUN_MOON_TENSION_SEPARATING_EN =
  "The Sun has passed a tense angle with your Moon. The strain between what you did and felt may be easing. Do you see a recent situation differently now?"

const SUN_MOON_FLOW_APPLYING_EN =
  "The Sun is approaching an easy angle with your Moon. It may become easier to act in line with what you feel. Has anything felt simpler this week?"

const SUN_MOON_FLOW_SEPARATING_EN =
  "The Sun has passed an easy angle with your Moon. The moment of greatest ease between action and feeling is behind you. Do you still notice any of that ease?"

const SUN_MOON_CONJUNCTION_APPLYING_ES =
  'El Sol se acerca a tu Luna esta semana, y cómo te muestras puede empezar a coincidir con cómo te sientes. Puede que te resulte más fácil decir lo que sientes, aunque el encuentro aún no sea exacto. ¿Notas algún cambio entre lo que haces y lo que sientes hoy?'

const SUN_MOON_CONJUNCTION_SEPARATING_ES =
  'El Sol cruzó tu Luna hace unos días, y ese encuentro entre cómo te muestras y cómo te sientes ya pasó. Puede que ahora entiendas mejor algo que dijiste o hiciste entonces. ¿Hay algo de esos días que todavía te resulte importante?'

const SUN_MOON_OPPOSITION_APPLYING_ES =
  'El Sol se acerca a la oposición con tu Luna, y puedes notar un contraste entre cómo te muestras y cómo te sientes. Puede que enseñes una parte de ti mientras sientes otra cosa por dentro. ¿Hay alguna diferencia entre ambas hoy?'

const SUN_MOON_OPPOSITION_SEPARATING_ES =
  'El Sol ya pasó frente a tu Luna, y el contraste entre cómo te muestras y cómo te sientes puede estar bajando. Quizá ahora veas con más claridad lo que sentías hace unos días. ¿Te ha ayudado ese contraste a entender algo esta semana?'

const SUN_MOON_TENSION_APPLYING_ES =
  'El Sol se acerca a una cuadratura con tu Luna, y lo que haces puede entrar en tensión con lo que sientes. Puede que tengas ganas de actuar de una manera y sientas otra cosa al mismo tiempo. ¿Has notado esa diferencia esta semana?'

const SUN_MOON_TENSION_SEPARATING_ES =
  'El Sol acaba de pasar la cuadratura con tu Luna, y la tensión entre lo que haces y lo que sientes puede estar bajando. Puede que aún recuerdes una situación en la que ambas cosas chocaron. ¿Ves algo distinto ahora que hace unos días?'

const SUN_MOON_FLOW_APPLYING_ES =
  'El Sol se acerca a un ángulo fluido con tu Luna, y quizá te resulte más sencillo actuar de acuerdo con lo que sientes. Esa facilidad puede ir creciendo esta semana, aunque el aspecto aún no sea exacto. ¿Hay algo que te esté resultando más fácil hacer?'

const SUN_MOON_FLOW_SEPARATING_ES =
  'El Sol ya pasó un ángulo fluido con tu Luna, así que el momento de mayor facilidad entre lo que haces y lo que sientes quedó atrás. Puede que todavía notes algo de esa facilidad. ¿Hubo algún momento de los últimos días en que ambas cosas encajaran?'

const SUN_MOON_CONJUNCTION_APPLYING_CA =
  'L’ambient d’aquests dies porta el Sol acostant-se a la teva Lluna aquesta setmana — el que mostres trobant-se amb el que sents, encara sense coincidir del tot. Potser notes que tots dos comencen a parlar amb una sola veu. Potser dius en veu alta alguna cosa que no pensaves dir. Què està començant a encaixar entre el que fas i el que sents avui?'

const SUN_MOON_CONJUNCTION_SEPARATING_CA =
  'L’ambient d’aquests dies encara porta alguna cosa de quan el Sol va creuar la teva Lluna — el que mostres i el que sents, havent-se trobat de prop fa uns dies. Potser encara sents aquella trobada assentant-se, tot i que el punt exacte ja hagi passat. Alguna cosa que vas dir en aquell moment pot continuar semblant certa avui. Què se t’ha quedat d’aquella trobada aquests dies?'

const SUN_MOON_OPPOSITION_APPLYING_CA =
  'L’ambient d’aquests dies porta el Sol acostant-se al costat oposat de la teva Lluna aquesta setmana — el que mostres trobant-se amb el que sents, encara sense arribar al punt exacte. Potser notes els dos mirant-se de front en lloc de fondre’s, veient-se l’un a l’altre amb més claredat. De vegades es sent com veure’t a tu mateix des de l’altre costat d’una sala, vist però no fos. Què notes quan mires de front el que sents avui?'

const SUN_MOON_OPPOSITION_SEPARATING_CA =
  'L’ambient d’aquests dies encara porta alguna cosa de quan el Sol es va posar davant la teva Lluna fa uns dies — el que mostres i el que sents, després d’haver-se mirat des de costats oposats. Potser sents que aquella trobada ja va tenir el seu moment més fort, assentant-se ara en lloc d’afilar-se. Potser encara portes la resposta que et va deixar aquell moment, encara que no fos endreçada. Què et va quedar més clar d’aquella trobada entre el que fas i el que sents?'

const SUN_MOON_TENSION_APPLYING_CA =
  'El cel diu que el teu Sol, com et mostres, i la teva Lluna, com et sents, poden estar estirant cadascun cap al seu costat aquesta setmana — vols fer una cosa i, en el fons, en sents una altra. Potser sents aquest estirament creixent, perquè la quadratura encara no ha arribat al seu punt més alt. Potser et notes dient una cosa i sentint-ne una altra, gairebé en el mateix alè. Què t’ha costat sostenir alhora aquesta setmana?'

const SUN_MOON_TENSION_SEPARATING_CA =
  'El silenci d’aquests dies sembla guardar el que queda de la quadratura entre el teu Sol, com et mostres, i la teva Lluna, com et sents — el més intens entre fer i sentir ja ha quedat enrere. Potser encara sents una mica d’aquella tensió, tot i que res no s’hagi acabat de resoldre. Alguna cosa que va xocar fa uns dies potser ara té més sentit. Què s’ha anat aclarint des que va baixar aquella fricció?'

const SUN_MOON_FLOW_APPLYING_CA =
  'Alguna cosa en l’aire d’avui apunta a una calma entre el Sol i la teva Lluna — el que mostres i el que sents no discuteixen tant aquesta setmana. Potser notes que el que costava la setmana passada es mou ara amb menys esforç, tot i que aquesta calma encara no hagi acabat d’arribar. Potser reprens alguna cosa que havies deixat a mitges. Què et demana un petit pas aquesta setmana?'

const SUN_MOON_FLOW_SEPARATING_CA =
  'Alguna cosa en l’aire d’aquests últims dies apuntava a una calma entre el Sol i la teva Lluna — aquella ratxa en què mostrar i sentir anaven de bracet ja ha quedat enrere. Potser encara sents una mica d’aquella calma amb tu, sense haver fet res per aconseguir-la. Potser alguna cosa encaixa aquests dies sense que la busquis. Què t’ha arribat fàcil aquests últims dies?'

const SUN_MOON_CONJUNCTION_APPLYING_PT_BR =
  'O Sol se aproxima da sua Lua nesta semana. O jeito como você se mostra pode começar a combinar com o que sente, embora o encontro ainda não seja exato. Você percebe alguma mudança entre o que faz e o que sente hoje?'

const SUN_MOON_CONJUNCTION_SEPARATING_PT_BR =
  'O Sol já passou pela sua Lua. O encontro entre o jeito como você se mostra e o que sente ficou para trás. Talvez algo que você disse ou fez naqueles dias faça mais sentido agora. O que ainda importa para você desse momento?'

const SUN_MOON_OPPOSITION_APPLYING_PT_BR =
  'O Sol se aproxima da oposição com a sua Lua. Você pode notar uma diferença entre o que mostra e o que sente, antes do ponto exato. Há algo que você mostra aos outros e sente de outro jeito hoje?'

const SUN_MOON_OPPOSITION_SEPARATING_PT_BR =
  'O Sol já passou pela oposição com a sua Lua. O contraste entre o que você mostra e o que sente pode estar diminuindo. Você entende melhor alguma coisa que sentiu há poucos dias?'

const SUN_MOON_TENSION_APPLYING_PT_BR =
  'O Sol se aproxima de uma quadratura com a sua Lua. O que você faz pode entrar em conflito com o que sente, e essa tensão ainda pode crescer. Você percebeu alguma diferença assim nesta semana?'

const SUN_MOON_TENSION_SEPARATING_PT_BR =
  'O Sol já passou pela quadratura com a sua Lua. A tensão entre o que você faz e o que sente pode estar diminuindo. Há alguma situação recente que você vê de outro jeito agora?'

const SUN_MOON_FLOW_APPLYING_PT_BR =
  'O Sol se aproxima de um ângulo fluido com a sua Lua. Pode ficar mais fácil agir de acordo com o que você sente, embora o aspecto ainda esteja se formando. Algo está mais fácil para você nesta semana?'

const SUN_MOON_FLOW_SEPARATING_PT_BR =
  'O Sol já passou por um ângulo fluido com a sua Lua. O momento de maior facilidade entre o que você fez e sentiu ficou para trás. Você ainda percebe algo dessa facilidade hoje?'

const TEMPLATE_BASE = {
  type: 'transit-aspect-to-natal' as const,
  windowClass: 'aspect' as const,
  weight: 0.6,
  cooldownDays: 14,
  transitPlanet: 'sun' as const,
  natalTarget: 'moon' as const,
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

export const transitAspectSunMoonConjunction: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-sun-moon-conjunction',
  aspect: 'conjunction',
  copy: buildPhasedCopy(
    SUN_MOON_CONJUNCTION_APPLYING_EN,
    SUN_MOON_CONJUNCTION_SEPARATING_EN,
    SUN_MOON_CONJUNCTION_APPLYING_ES,
    SUN_MOON_CONJUNCTION_SEPARATING_ES,
    SUN_MOON_CONJUNCTION_APPLYING_CA,
    SUN_MOON_CONJUNCTION_SEPARATING_CA,
    SUN_MOON_CONJUNCTION_APPLYING_PT_BR,
    SUN_MOON_CONJUNCTION_SEPARATING_PT_BR,
  ),
}

export const transitAspectSunMoonOpposition: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-sun-moon-opposition',
  aspect: 'opposition',
  copy: buildPhasedCopy(
    SUN_MOON_OPPOSITION_APPLYING_EN,
    SUN_MOON_OPPOSITION_SEPARATING_EN,
    SUN_MOON_OPPOSITION_APPLYING_ES,
    SUN_MOON_OPPOSITION_SEPARATING_ES,
    SUN_MOON_OPPOSITION_APPLYING_CA,
    SUN_MOON_OPPOSITION_SEPARATING_CA,
    SUN_MOON_OPPOSITION_APPLYING_PT_BR,
    SUN_MOON_OPPOSITION_SEPARATING_PT_BR,
  ),
}

export const transitAspectSunMoonSquare: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-sun-moon-square',
  aspect: 'square',
  copy: buildPhasedCopy(
    SUN_MOON_TENSION_APPLYING_EN,
    SUN_MOON_TENSION_SEPARATING_EN,
    SUN_MOON_TENSION_APPLYING_ES,
    SUN_MOON_TENSION_SEPARATING_ES,
    SUN_MOON_TENSION_APPLYING_CA,
    SUN_MOON_TENSION_SEPARATING_CA,
    SUN_MOON_TENSION_APPLYING_PT_BR,
    SUN_MOON_TENSION_SEPARATING_PT_BR,
  ),
}

export const transitAspectSunMoonSextile: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-sun-moon-sextile',
  aspect: 'sextile',
  copy: buildPhasedCopy(
    SUN_MOON_FLOW_APPLYING_EN,
    SUN_MOON_FLOW_SEPARATING_EN,
    SUN_MOON_FLOW_APPLYING_ES,
    SUN_MOON_FLOW_SEPARATING_ES,
    SUN_MOON_FLOW_APPLYING_CA,
    SUN_MOON_FLOW_SEPARATING_CA,
    SUN_MOON_FLOW_APPLYING_PT_BR,
    SUN_MOON_FLOW_SEPARATING_PT_BR,
  ),
}

export const transitAspectSunMoonTrine: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-sun-moon-trine',
  aspect: 'trine',
  copy: buildPhasedCopy(
    SUN_MOON_FLOW_APPLYING_EN,
    SUN_MOON_FLOW_SEPARATING_EN,
    SUN_MOON_FLOW_APPLYING_ES,
    SUN_MOON_FLOW_SEPARATING_ES,
    SUN_MOON_FLOW_APPLYING_CA,
    SUN_MOON_FLOW_SEPARATING_CA,
    SUN_MOON_FLOW_APPLYING_PT_BR,
    SUN_MOON_FLOW_SEPARATING_PT_BR,
  ),
}
