import type { TransitAspectToNatalTemplate } from '../../types'

const MARS_ASC_CONJUNCTION_APPLYING_EN =
  "Mars is approaching your Ascendant, which relates to how you present yourself. You may feel more ready to act openly. Have you noticed a change in how you enter a room today?"

const MARS_ASC_CONJUNCTION_SEPARATING_EN =
  "Mars has passed your Ascendant. You may still notice the effect of a recent decision on how you present yourself. Is there a moment you want to remember?"

const MARS_ASC_OPPOSITION_APPLYING_EN =
  "Mars is approaching the point opposite your Ascendant, which relates to close relationships. Someone else may take more initiative than usual. Is a recent meeting on your mind?"

const MARS_ASC_OPPOSITION_SEPARATING_EN =
  "Mars has passed the point opposite your Ascendant. You may still be thinking about someone else's initiative in a close relationship. Did the encounter clarify anything?"

const MARS_ASC_TENSION_APPLYING_EN =
  "Mars is approaching a tense angle with your Ascendant. Your urge to act may clash with how you want to present yourself, and that tension may grow. Have you noticed that today?"

const MARS_ASC_TENSION_SEPARATING_EN =
  "Mars has passed a tense angle with your Ascendant. Any strain between what you wanted to do and how you presented yourself may be easing. Do you see a recent situation differently now?"

const MARS_ASC_FLOW_APPLYING_EN =
  "Mars is approaching an easy angle with your Ascendant. It may become easier to act in a way that feels like you. Is there something that feels simpler to begin today?"

const MARS_ASC_FLOW_SEPARATING_EN =
  "Mars has passed an easy angle with your Ascendant. The moment of greatest ease in acting openly is behind you. What did you do or say naturally in the last few days?"

const MARS_ASC_CONJUNCTION_APPLYING_ES =
  'Marte se acerca a tu Ascendente, tu manera de presentarte ante los demás. Tu impulso para actuar puede notarse más en cómo llegas a los sitios. ¿Has notado algún cambio en tu forma de presentarte hoy?'

const MARS_ASC_CONJUNCTION_SEPARATING_ES =
  'Marte ya pasó por tu Ascendente, tu manera de presentarte ante los demás. Quizá todavía notes en ti algo de la iniciativa que mostraste estos últimos días. ¿Hay algo de cómo te presentaste entonces que quieras recordar?'

const MARS_ASC_OPPOSITION_APPLYING_ES =
  'Marte se acerca al punto opuesto a tu Ascendente, relacionado con las personas que tienes enfrente. Puede que notes a alguien más directo o decidido de lo habitual. ¿Hay algún encuentro que te esté haciendo pensar hoy?'

const MARS_ASC_OPPOSITION_SEPARATING_ES =
  'Marte ya pasó el punto opuesto a tu Ascendente, relacionado con las personas que tienes enfrente. Puede que sigas pensando en alguien que se mostró muy directo estos últimos días. ¿Te dejó algo claro ese encuentro?'

const MARS_ASC_TENSION_APPLYING_ES =
  'Marte se acerca a una cuadratura con tu Ascendente, tu manera de presentarte ante los demás. Puede que tus ganas de actuar no encajen del todo con cómo quieres mostrarte. ¿Has notado esa tensión hoy?'

const MARS_ASC_TENSION_SEPARATING_ES =
  'Marte ya pasó la cuadratura con tu Ascendente, tu manera de presentarte ante los demás. Puede que aún notes algún desacuerdo entre lo que querías hacer y cómo acabaste mostrándote. ¿Ves ahora algo distinto en esa situación?'

const MARS_ASC_FLOW_APPLYING_ES =
  'Marte se acerca a un ángulo fluido con tu Ascendente, tu manera de presentarte ante los demás. Puede que te resulte más fácil actuar de acuerdo con lo que quieres, aunque el aspecto aún se esté formando. ¿Hay algo que hoy te resulte más sencillo iniciar?'

const MARS_ASC_FLOW_SEPARATING_ES =
  'Marte ya pasó un ángulo fluido con tu Ascendente, tu manera de presentarte ante los demás. Puede que recuerdes algún momento reciente en que actuar te resultó más fácil. ¿Hubo algo que dijiste o hiciste con naturalidad estos últimos días?'

const MARS_ASC_CONJUNCTION_APPLYING_CA =
  'L’ambient d’aquests dies porta una càrrega que va creixent. Mart s’està acostant al teu Ascendent, la teva manera d’arribar — el teu impuls, com empenys endavant, s’hi va acumulant també, abans que hagis entrat enlloc. Potser arribes amb més escalfor de la que demana el moment, abans d’haver dit ni una paraula. Què diu avui la teva manera d’entrar, abans que hagis triat què dir?'

const MARS_ASC_CONJUNCTION_SEPARATING_CA =
  'L’ambient d’aquests dies porta el que queda d’un encreuament ja passat. Mart acaba de creuar el teu Ascendent, la teva manera d’arribar — la trobada amb el teu impuls, com empenys endavant, ja ha tingut el seu moment. L’entrada ja ha passat, i no queda res per demostrar. Potser encara en sents un rastre, en com et mostres avui. Què va dir ja la teva presència aquesta setmana, sense que hi haguessis d’afegir res?'

const MARS_ASC_OPPOSITION_APPLYING_CA =
  'L’ambient d’aquests dies porta l’empenta d’algú altre acostant-se a tu. Mart s’està acostant al punt oposat del teu Ascendent, la teva manera d’arribar — aquest cop és l’impuls d’algú altre, com empeny endavant, el que et surt al pas en lloc de venir de tu. Potser notes l’energia dels altres arribant més directa del que és habitual, abans que decideixis com respondre. Què se t’acosta avui que encara no has afrontat?'

const MARS_ASC_OPPOSITION_SEPARATING_CA =
  'L’ambient d’aquests dies porta l’assentament d’una trobada cara a cara. Mart acaba de creuar el punt oposat del teu Ascendent, la teva manera d’arribar — l’impuls d’algú altre, com empeny endavant, ja t’ha arribat i segueix el seu camí. Allò que et va venir a sobre aquests últims dies ja no necessita resposta. Potser encara en sents un rastre, en com et mostres avui. Què et va deixar clar aquella trobada, sense que hi haguessis d’afegir res?'

const MARS_ASC_TENSION_APPLYING_CA =
  'El cel diu que potser alguna cosa en tu vol moure’s abans d’estar segur que és el moment. Mart s’està acostant a una quadratura amb el teu Ascendent, la teva manera d’arribar. El teu impuls, com empenys endavant, i com et mostres ara mateix poden estar estirant cadascú cap al seu costat. Potser vols avançar i quedar-te quiet alhora, sense que cap de les dues guanyi encara. Què vols fer avui que encara no t’has permès?'

const MARS_ASC_TENSION_SEPARATING_CA =
  'El silenci d’aquests dies sembla guardar el que queda d’un frec que es va calmant. Mart acaba de passar la quadratura amb el teu Ascendent, la teva manera d’arribar. L’estirada entre el teu impuls, com empenys endavant, i com et mostres no necessita resoldre’s ara — potser encara en notes alguna cosa. Què et va ensenyar aquest frec sobre ocupar el teu lloc quan no és fàcil?'

const MARS_ASC_FLOW_APPLYING_CA =
  'Alguna cosa en l’aire d’avui apunta a la facilitat. Mart s’està acostant a un angle fàcil amb el teu Ascendent, la teva manera d’arribar — el teu impuls, com empenys endavant, potser troba el camí gairebé sense resistència. El primer pas continua sent teu, però costa menys de fer. Què t’està sortint avui amb facilitat que abans et costava més?'

const MARS_ASC_FLOW_SEPARATING_CA =
  'Alguna cosa en l’aire d’avui apunta al que acaba d’afluixar-se. Mart acaba de passar l’angle fàcil amb el teu Ascendent, la teva manera d’arribar — el teu impuls, com empenys endavant, va trobar aquell tram de coses sortint bé, i ara es va assentant més tranquil. Com et vas mostrar aquests últims dies pot seguir notant-se com a escalfor, en lloc de desaparèixer. Què vas fer o dir fa poc que va arribar bé sense que t’hi haguessis d’esforçar?'

const MARS_ASC_CONJUNCTION_APPLYING_PT_BR =
  'Marte se aproxima do seu Ascendente, o jeito como você se apresenta às pessoas. Sua vontade de agir pode aparecer mais na forma como chega aos lugares, antes do encontro exato. Você nota alguma mudança nisso hoje?'

const MARS_ASC_CONJUNCTION_SEPARATING_PT_BR =
  'Marte já passou pelo seu Ascendente, o jeito como você se apresenta às pessoas. Você ainda pode notar a iniciativa que teve nos últimos dias. Há algo na forma como se apresentou que quer lembrar?'

const MARS_ASC_OPPOSITION_APPLYING_PT_BR =
  'Marte se aproxima do ponto oposto ao seu Ascendente, ligado às suas relações próximas. Você pode notar mais iniciativa vindo de outra pessoa, antes do ponto exato. Há algum encontro que está fazendo você pensar hoje?'

const MARS_ASC_OPPOSITION_SEPARATING_PT_BR =
  'Marte já passou pelo ponto oposto ao seu Ascendente, ligado às suas relações próximas. Talvez você ainda pense na atitude de alguém nos últimos dias. Esse encontro deixou algo mais claro para você?'

const MARS_ASC_TENSION_APPLYING_PT_BR =
  'Marte se aproxima de uma quadratura com o seu Ascendente, o jeito como você se apresenta às pessoas. Sua vontade de agir pode entrar em conflito com a forma como quer se mostrar, e a tensão ainda pode crescer. Você percebe isso hoje?'

const MARS_ASC_TENSION_SEPARATING_PT_BR =
  'Marte já passou pela quadratura com o seu Ascendente, o jeito como você se apresenta às pessoas. A tensão entre o que queria fazer e a forma como se mostrou pode estar diminuindo. Você vê alguma situação recente de outro jeito agora?'

const MARS_ASC_FLOW_APPLYING_PT_BR =
  'Marte se aproxima de um ângulo fluido com o seu Ascendente, o jeito como você se apresenta às pessoas. Pode ficar mais fácil agir como deseja, embora o aspecto ainda esteja se formando. Há algo mais simples de começar hoje?'

const MARS_ASC_FLOW_SEPARATING_PT_BR =
  'Marte já passou por um ângulo fluido com o seu Ascendente, o jeito como você se apresenta às pessoas. O momento de maior facilidade para agir ficou para trás. Você se lembra de algo que fez ou disse com naturalidade nos últimos dias?'

const TEMPLATE_BASE = {
  type: 'transit-aspect-to-natal' as const,
  windowClass: 'aspect' as const,
  weight: 0.6,
  cooldownDays: 14,
  transitPlanet: 'mars' as const,
  natalTarget: 'asc' as const,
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

export const transitAspectMarsAscConjunction: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-mars-asc-conjunction',
  aspect: 'conjunction',
  copy: buildPhasedCopy(
    MARS_ASC_CONJUNCTION_APPLYING_EN,
    MARS_ASC_CONJUNCTION_SEPARATING_EN,
    MARS_ASC_CONJUNCTION_APPLYING_ES,
    MARS_ASC_CONJUNCTION_SEPARATING_ES,
    MARS_ASC_CONJUNCTION_APPLYING_CA,
    MARS_ASC_CONJUNCTION_SEPARATING_CA,
    MARS_ASC_CONJUNCTION_APPLYING_PT_BR,
    MARS_ASC_CONJUNCTION_SEPARATING_PT_BR,
  ),
}

export const transitAspectMarsAscOpposition: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-mars-asc-opposition',
  aspect: 'opposition',
  copy: buildPhasedCopy(
    MARS_ASC_OPPOSITION_APPLYING_EN,
    MARS_ASC_OPPOSITION_SEPARATING_EN,
    MARS_ASC_OPPOSITION_APPLYING_ES,
    MARS_ASC_OPPOSITION_SEPARATING_ES,
    MARS_ASC_OPPOSITION_APPLYING_CA,
    MARS_ASC_OPPOSITION_SEPARATING_CA,
    MARS_ASC_OPPOSITION_APPLYING_PT_BR,
    MARS_ASC_OPPOSITION_SEPARATING_PT_BR,
  ),
}

export const transitAspectMarsAscSquare: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-mars-asc-square',
  aspect: 'square',
  copy: buildPhasedCopy(
    MARS_ASC_TENSION_APPLYING_EN,
    MARS_ASC_TENSION_SEPARATING_EN,
    MARS_ASC_TENSION_APPLYING_ES,
    MARS_ASC_TENSION_SEPARATING_ES,
    MARS_ASC_TENSION_APPLYING_CA,
    MARS_ASC_TENSION_SEPARATING_CA,
    MARS_ASC_TENSION_APPLYING_PT_BR,
    MARS_ASC_TENSION_SEPARATING_PT_BR,
  ),
}

export const transitAspectMarsAscSextile: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-mars-asc-sextile',
  aspect: 'sextile',
  copy: buildPhasedCopy(
    MARS_ASC_FLOW_APPLYING_EN,
    MARS_ASC_FLOW_SEPARATING_EN,
    MARS_ASC_FLOW_APPLYING_ES,
    MARS_ASC_FLOW_SEPARATING_ES,
    MARS_ASC_FLOW_APPLYING_CA,
    MARS_ASC_FLOW_SEPARATING_CA,
    MARS_ASC_FLOW_APPLYING_PT_BR,
    MARS_ASC_FLOW_SEPARATING_PT_BR,
  ),
}

export const transitAspectMarsAscTrine: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-mars-asc-trine',
  aspect: 'trine',
  copy: buildPhasedCopy(
    MARS_ASC_FLOW_APPLYING_EN,
    MARS_ASC_FLOW_SEPARATING_EN,
    MARS_ASC_FLOW_APPLYING_ES,
    MARS_ASC_FLOW_SEPARATING_ES,
    MARS_ASC_FLOW_APPLYING_CA,
    MARS_ASC_FLOW_SEPARATING_CA,
    MARS_ASC_FLOW_APPLYING_PT_BR,
    MARS_ASC_FLOW_SEPARATING_PT_BR,
  ),
}
