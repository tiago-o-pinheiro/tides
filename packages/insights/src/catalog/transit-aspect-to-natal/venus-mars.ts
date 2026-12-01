import type { TransitAspectToNatalTemplate } from '../../types'

const VENUS_MARS_CONJUNCTION_APPLYING_EN =
  "Venus is approaching your Mars. What you enjoy may begin to shape what you do. Is there something you want to move toward today?"

const VENUS_MARS_CONJUNCTION_SEPARATING_EN =
  "Venus has passed your Mars. The strongest meeting of enjoyment and action is behind you. Do you see how a wish influenced a recent choice?"

const VENUS_MARS_OPPOSITION_APPLYING_EN =
  "Venus is approaching an opposition to your Mars. What you value may differ from what you feel ready to do, especially with someone close. Have you noticed that today?"

const VENUS_MARS_OPPOSITION_SEPARATING_EN =
  "Venus has passed an opposition to your Mars. A contrast between what you value and what you did may be easing. Is there something about a recent meeting you still want to understand?"

const VENUS_MARS_TENSION_APPLYING_EN =
  "Venus is approaching a tense angle with your Mars. What you enjoy may clash with what you do, and that tension may grow. Have you noticed a difference today?"

const VENUS_MARS_TENSION_SEPARATING_EN =
  "Venus has passed a tense angle with your Mars. The strain between what you wanted and did may be easing. Do you see a recent choice differently now?"

const VENUS_MARS_FLOW_APPLYING_EN =
  "Venus is approaching an easy angle with your Mars. It may become easier to act on what you enjoy. Is there something you would like to begin today?"

const VENUS_MARS_FLOW_SEPARATING_EN =
  "Venus has passed an easy angle with your Mars. The moment of greatest ease between wanting and doing is behind you. Do you notice a result of a recent choice?"

const VENUS_MARS_CONJUNCTION_APPLYING_ES =
  'Venus se acerca a tu Marte, y lo que disfrutas puede empezar a influir en cómo actúas. Quizá tengas ganas de acercarte a algo que te atrae, aunque aún no hayas dado el paso. ¿Hay algo hacia lo que quieras moverte hoy?'

const VENUS_MARS_CONJUNCTION_SEPARATING_ES =
  'Venus acaba de cruzar tu Marte, y el encuentro entre lo que disfrutas y tu impulso ya pasó. Puede que ahora veas cómo un deseo influyó en lo que hiciste estos últimos días. ¿Hay alguna decisión reciente que entiendas mejor ahora?'

const VENUS_MARS_OPPOSITION_APPLYING_ES =
  'Venus se acerca a la oposición con tu Marte, y lo que valoras puede contrastar con tu impulso para actuar. Puede que notes ese contraste en el encuentro con otra persona, cuando sus ganas y las tuyas no coincidan. ¿Has vivido algo así hoy?'

const VENUS_MARS_OPPOSITION_SEPARATING_ES =
  'Venus ya pasó la oposición con tu Marte, y el contraste entre lo que valoras y tu impulso puede estar bajando. Puede que aún pienses en una conversación o encuentro con otra persona de estos últimos días. ¿Te quedó algo por entender de ese momento?'

const VENUS_MARS_TENSION_APPLYING_ES =
  'Venus se acerca a una cuadratura con tu Marte, y lo que disfrutas puede chocar con la dirección en que actúas. Quizá quieras una cosa mientras haces otra, y la tensión aún puede crecer. ¿Has notado ese contraste hoy?'

const VENUS_MARS_TENSION_SEPARATING_ES =
  'Venus ya pasó la cuadratura con tu Marte, y la tensión entre lo que disfrutas y cómo actúas puede estar bajando. Puede que todavía estés aclarando qué querías y qué hiciste hace unos días. ¿Hay algo que ahora veas de otra manera?'

const VENUS_MARS_FLOW_APPLYING_ES =
  'Venus se acerca a un ángulo fluido con tu Marte, y lo que disfrutas puede encajar con tus ganas de actuar. Quizá te resulte más fácil dar un paso hacia algo que quieres, aunque el aspecto aún se esté formando. ¿Hay algo que te apetezca empezar hoy?'

const VENUS_MARS_FLOW_SEPARATING_ES =
  'Venus ya pasó un ángulo fluido con tu Marte, y el momento de mayor facilidad entre lo que querías y lo que hiciste quedó atrás. Puede que todavía notes el resultado de una decisión reciente. ¿Hay algo que hiciste estos últimos días con menos esfuerzo del habitual?'

const VENUS_MARS_CONJUNCTION_APPLYING_CA =
  'L’ambient d’aquests dies porta alguna cosa que es col·loca al seu lloc. Venus s’acosta al teu Mart — el que gaudeixes trobant-se amb el teu impuls, fins a convertir-se en un sol moviment. Potser notes com allò que t’atrau va marcant com d’atrevits són els teus passos avui, abans d’haver-ho decidit del tot. Pot sentir-se com si les ganes arribessin primer, i el moviment les seguís de prop. Hi ha alguna cosa avui cap a la qual ja t’estàs movent, abans de decidir-ho?'

const VENUS_MARS_CONJUNCTION_SEPARATING_CA =
  'L’ambient d’aquests dies encara guarda un rastre d’allò que acaba de trobar-se. Venus acaba de creuar el teu Mart — el que vas gaudir i el teu impuls, assentant-se després d’aquell mateix moviment. Potser notes com allò que t’atreia ja va marcar com et vas moure aquests últims dies. Alguna cosa a les mans pot seguir sentint aquella escalfor, refredant-se ara que el moviment ja ha passat. Què continua movent-se en tu d’aquests últims dies?'

const VENUS_MARS_OPPOSITION_APPLYING_CA =
  'L’ambient d’aquests dies porta dues forces mirant-se de cara. Venus es mou cap a una oposició amb el teu Mart — el que gaudeixes, el que valores, i el teu impuls, com empenys endavant, potser s’estan mirant de cara en lloc de fondre’s en un, i comencen a aparèixer a través d’algú altre. Potser notes l’impuls d’algú altre arribant just on viu el teu propi desig. Pot aparèixer com algú empenyent pel mateix que tu fa temps que desitges en silenci. Qui o què sents que s’està trobant de cara avui amb el teu propi desig?'

const VENUS_MARS_OPPOSITION_SEPARATING_CA =
  'L’ambient d’aquests dies encara guarda les restes d’aquell cara a cara. Venus acaba de passar la seva oposició al teu Mart — el que gaudeixes, el que valores, i el teu impuls, com empenys endavant, ja sense mirar-se de cara. Potser encara sents la forma d’aquella trobada, més tranquil·la ara que abans. Alguna cosa que et va empènyer aquests últims dies pot seguir assentant-se al teu pit. Amb què et vas trobar aquests últims dies que encara estàs acabant d’entendre?'

const VENUS_MARS_TENSION_APPLYING_CA =
  'El cel diu que alguna cosa pot estar estirant en dues direccions ara mateix. Venus s’acosta a una quadratura amb el teu Mart — el que gaudeixes i el teu impuls, estirant cadascú cap al seu costat. Potser notes com alguna cosa que t’atrau t’estira cap a un costat, mentre el teu moviment ja va cap a un altre. Pot sentir-se com allargar la mà cap a una cosa mentre ja camines cap a una altra. Quines dues coses et demanen atenció alhora avui?'

const VENUS_MARS_TENSION_SEPARATING_CA =
  'El silenci d’aquests dies sembla guardar una mica menys d’aquell estirament d’abans. Venus acaba de passar la quadratura amb el teu Mart — el que gaudies i el teu impuls, estirant ja menys l’un contra l’altre. Potser sents menys estirament entre aquestes dues direccions avui, tot i que encara no s’ha assentat del tot. Alguna cosa en tu pot seguir amb una mica d’aquell estirament, refredant-se ara. Què s’està assentant en tu aquests últims dies?'

const VENUS_MARS_FLOW_APPLYING_CA =
  'Alguna cosa en l’aire d’avui apunta a menys fricció de l’habitual. Venus s’acosta a un angle fàcil amb el teu Mart — el que gaudeixes i el teu impuls, movent-se junts. Potser ja saps què vols, tot i que el primer pas continua sent teu. Pot sentir-se com si alguna cosa en tu ja s’estigués inclinant cap allà. Què sents que ja s’està movent en tu avui, cap a alguna cosa que reconeixes?'

const VENUS_MARS_FLOW_SEPARATING_CA =
  'Alguna cosa en l’aire d’avui encara guarda una mica d’aquella facilitat d’aquests últims dies. Venus acaba de passar l’angle fàcil amb el teu Mart — el que gaudies i el teu impuls, ja sense necessitar alinear-se. Potser notes un voler més tranquil ara, serè en lloc d’urgent. Alguna cosa en tu pot seguir portant una mica d’aquella facilitat d’allò que vas buscar. Què vas fer aquests últims dies sense que ningú t’ho demanés?'

const VENUS_MARS_CONJUNCTION_APPLYING_PT_BR =
  'Vênus se aproxima do seu Marte. O que você gosta pode começar a influenciar suas ações, antes do encontro exato. Há algo que atrai você e do qual gostaria de se aproximar hoje?'

const VENUS_MARS_CONJUNCTION_SEPARATING_PT_BR =
  'Vênus já passou pelo seu Marte. O encontro entre o que você gosta e sua vontade de agir ficou para trás. Você entende melhor como um desejo influenciou alguma decisão recente?'

const VENUS_MARS_OPPOSITION_APPLYING_PT_BR =
  'Vênus se aproxima da oposição com o seu Marte. O que você valoriza pode contrastar com sua vontade de agir, antes do ponto exato. Você percebe essa diferença em alguma relação hoje?'

const VENUS_MARS_OPPOSITION_SEPARATING_PT_BR =
  'Vênus já passou pela oposição com o seu Marte. O contraste entre o que você valoriza e sua vontade de agir pode estar diminuindo. Há algo que você ainda quer entender de um encontro recente?'

const VENUS_MARS_TENSION_APPLYING_PT_BR =
  'Vênus se aproxima de uma quadratura com o seu Marte. O que você gosta pode entrar em conflito com a direção das suas ações, e a tensão ainda pode crescer. Você percebe essa diferença hoje?'

const VENUS_MARS_TENSION_SEPARATING_PT_BR =
  'Vênus já passou pela quadratura com o seu Marte. A tensão entre o que você queria e fez pode estar diminuindo. Você vê alguma decisão recente de outra maneira agora?'

const VENUS_MARS_FLOW_APPLYING_PT_BR =
  'Vênus se aproxima de um ângulo fluido com o seu Marte. Pode ficar mais fácil agir em direção ao que você gosta, embora o aspecto ainda esteja se formando. Há algo que gostaria de começar hoje?'

const VENUS_MARS_FLOW_SEPARATING_PT_BR =
  'Vênus já passou por um ângulo fluido com o seu Marte. O momento de maior facilidade entre o que você queria e fez ficou para trás. Você percebe o resultado de alguma escolha recente?'

const TEMPLATE_BASE = {
  type: 'transit-aspect-to-natal' as const,
  windowClass: 'aspect' as const,
  weight: 0.6,
  cooldownDays: 14,
  transitPlanet: 'venus' as const,
  natalTarget: 'mars' as const,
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

export const transitAspectVenusMarsConjunction: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-venus-mars-conjunction',
  aspect: 'conjunction',
  copy: buildPhasedCopy(
    VENUS_MARS_CONJUNCTION_APPLYING_EN,
    VENUS_MARS_CONJUNCTION_SEPARATING_EN,
    VENUS_MARS_CONJUNCTION_APPLYING_ES,
    VENUS_MARS_CONJUNCTION_SEPARATING_ES,
    VENUS_MARS_CONJUNCTION_APPLYING_CA,
    VENUS_MARS_CONJUNCTION_SEPARATING_CA,
    VENUS_MARS_CONJUNCTION_APPLYING_PT_BR,
    VENUS_MARS_CONJUNCTION_SEPARATING_PT_BR,
  ),
}

export const transitAspectVenusMarsOpposition: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-venus-mars-opposition',
  aspect: 'opposition',
  copy: buildPhasedCopy(
    VENUS_MARS_OPPOSITION_APPLYING_EN,
    VENUS_MARS_OPPOSITION_SEPARATING_EN,
    VENUS_MARS_OPPOSITION_APPLYING_ES,
    VENUS_MARS_OPPOSITION_SEPARATING_ES,
    VENUS_MARS_OPPOSITION_APPLYING_CA,
    VENUS_MARS_OPPOSITION_SEPARATING_CA,
    VENUS_MARS_OPPOSITION_APPLYING_PT_BR,
    VENUS_MARS_OPPOSITION_SEPARATING_PT_BR,
  ),
}

export const transitAspectVenusMarsSquare: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-venus-mars-square',
  aspect: 'square',
  copy: buildPhasedCopy(
    VENUS_MARS_TENSION_APPLYING_EN,
    VENUS_MARS_TENSION_SEPARATING_EN,
    VENUS_MARS_TENSION_APPLYING_ES,
    VENUS_MARS_TENSION_SEPARATING_ES,
    VENUS_MARS_TENSION_APPLYING_CA,
    VENUS_MARS_TENSION_SEPARATING_CA,
    VENUS_MARS_TENSION_APPLYING_PT_BR,
    VENUS_MARS_TENSION_SEPARATING_PT_BR,
  ),
}

export const transitAspectVenusMarsSextile: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-venus-mars-sextile',
  aspect: 'sextile',
  copy: buildPhasedCopy(
    VENUS_MARS_FLOW_APPLYING_EN,
    VENUS_MARS_FLOW_SEPARATING_EN,
    VENUS_MARS_FLOW_APPLYING_ES,
    VENUS_MARS_FLOW_SEPARATING_ES,
    VENUS_MARS_FLOW_APPLYING_CA,
    VENUS_MARS_FLOW_SEPARATING_CA,
    VENUS_MARS_FLOW_APPLYING_PT_BR,
    VENUS_MARS_FLOW_SEPARATING_PT_BR,
  ),
}

export const transitAspectVenusMarsTrine: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-venus-mars-trine',
  aspect: 'trine',
  copy: buildPhasedCopy(
    VENUS_MARS_FLOW_APPLYING_EN,
    VENUS_MARS_FLOW_SEPARATING_EN,
    VENUS_MARS_FLOW_APPLYING_ES,
    VENUS_MARS_FLOW_SEPARATING_ES,
    VENUS_MARS_FLOW_APPLYING_CA,
    VENUS_MARS_FLOW_SEPARATING_CA,
    VENUS_MARS_FLOW_APPLYING_PT_BR,
    VENUS_MARS_FLOW_SEPARATING_PT_BR,
  ),
}
