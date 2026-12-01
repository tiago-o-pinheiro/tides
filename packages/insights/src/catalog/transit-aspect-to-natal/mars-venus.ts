import type { TransitAspectToNatalTemplate } from '../../types'

const MARS_VENUS_AXIS_APPLYING_EN =
  "Mars is approaching your Venus this week. Your urge to act may come together with what you like and value. Is there something you would like to pursue?"

const MARS_VENUS_AXIS_SEPARATING_EN =
  "Mars has passed your Venus. You may now better understand how a wish shaped a recent decision. What mattered most to you then?"

const MARS_VENUS_MIRROR_APPLYING_EN =
  "Mars is approaching an opposition to your Venus. What you want to do may differ from what you value, especially in a relationship. Have you noticed that this week?"

const MARS_VENUS_MIRROR_SEPARATING_EN =
  "Mars has passed an opposition to your Venus. A difference between action and preference may be easing. Did a recent meeting clarify what you want?"

const MARS_VENUS_TENSION_APPLYING_EN =
  "Mars is approaching a tense angle with your Venus. What you want to do may clash with what you like or value, and that tension may grow. Have you noticed a difference today?"

const MARS_VENUS_TENSION_SEPARATING_EN =
  "Mars has passed a tense angle with your Venus. The strain between what you did and what you wanted may be easing. Do you understand a recent choice any better now?"

const MARS_VENUS_FLOW_APPLYING_EN =
  "Mars is approaching an easy angle with your Venus. It may become easier to act on something you enjoy. What would you like to pursue today?"

const MARS_VENUS_FLOW_SEPARATING_EN =
  "Mars has passed an easy angle with your Venus. The moment of greatest ease between wanting and doing is behind you. Did a recent choice take less effort than usual?"

const MARS_VENUS_AXIS_APPLYING_ES =
  'Marte se acerca a tu Venus esta semana, y tus ganas de actuar pueden unirse a lo que disfrutas y valoras. Quizá quieras acercarte a algo que te gusta, aunque el encuentro aún no sea exacto. ¿Hay algo que te apetezca buscar hoy?'

const MARS_VENUS_AXIS_SEPARATING_ES =
  'Marte ya pasó por tu Venus, y el encuentro entre tus ganas de actuar y lo que valoras quedó atrás. Quizá ahora entiendas mejor algo que buscaste estos últimos días. ¿Hay alguna decisión reciente que te haya mostrado lo que querías?'

const MARS_VENUS_MIRROR_APPLYING_ES =
  'Marte se acerca a la oposición con tu Venus, y tus ganas de actuar pueden contrastar con lo que valoras. Quizá notes ese contraste en una relación, cuando otra persona quiera avanzar de otra manera. ¿Has vivido algo así esta semana?'

const MARS_VENUS_MIRROR_SEPARATING_ES =
  'Marte ya pasó la oposición con tu Venus, y el contraste entre tus ganas de actuar y lo que valoras puede estar bajando. Quizá aún pienses en un encuentro con otra persona de estos últimos días. ¿Te ayudó a entender mejor lo que quieres?'

const MARS_VENUS_TENSION_APPLYING_ES =
  'Marte se acerca a una cuadratura con tu Venus, y tus ganas de actuar pueden chocar con lo que disfrutas y valoras. Quizá estés avanzando hacia algo que no termina de convencerte. ¿Has notado esa diferencia hoy?'

const MARS_VENUS_TENSION_SEPARATING_ES =
  'Marte ya pasó la cuadratura con tu Venus, y la tensión entre cómo actuaste y lo que querías puede estar bajando. Puede que aún estés aclarando qué te importaba en una decisión reciente. ¿Lo ves de otra manera ahora?'

const MARS_VENUS_FLOW_APPLYING_ES =
  'Marte se acerca a un ángulo fluido con tu Venus, y tus ganas de actuar pueden encajar con lo que disfrutas. Quizá te resulte más fácil acercarte a algo que quieres, aunque el aspecto aún se esté formando. ¿Hay algo que hoy te apetezca buscar?'

const MARS_VENUS_FLOW_SEPARATING_ES =
  'Marte ya pasó un ángulo fluido con tu Venus, y el momento de mayor facilidad entre lo que querías y lo que hiciste quedó atrás. Puede que todavía notes el efecto de una decisión reciente. ¿Hubo algo que hiciste con menos esfuerzo del habitual?'

const MARS_VENUS_AXIS_APPLYING_CA =
  'L’ambient d’aquests dies porta Mart acostant-se a la teva Venus aquesta setmana. El teu impuls, com empenys endavant, i el que gaudeixes, el que valores, potser s’estan movent cap al mateix punt. Alguna cosa al teu pit pot inclinar-se endavant, amb ganes, abans que decideixis res. Hi ha alguna cosa avui que vols sense haver entès encara per què?'

const MARS_VENUS_AXIS_SEPARATING_CA =
  'L’ambient d’aquests dies encara porta una mica d’aquella estirada — Mart va creuar la teva Venus fa un dia o dos. El teu impuls, com empenys endavant, i el que gaudeixes, el que valores, potser ja s’han trobat i segueixen el seu camí, més tranquils que abans. Alguna cosa al teu pit pot seguir assentant-se després d’allò que vas buscar. Cap a què et vas trobar anant aquests últims dies?'

const MARS_VENUS_MIRROR_APPLYING_CA =
  'L’ambient d’aquests dies porta Mart acostant-se a un enfrontament amb la teva Venus aquesta setmana. El teu impuls, com empenys endavant, i el que gaudeixes, el que valores, potser s’estan mirant de cara en lloc de fondre’s en un, i comencen a aparèixer a través d’algú altre. Alguna cosa al teu pit pot sentir-se estirada cap a dos costats alhora, com una corda estirada pels dos extrems. Hi ha algú o alguna cosa avui on el teu propi desig sembla retornar-te la mirada?'

const MARS_VENUS_MIRROR_SEPARATING_CA =
  'L’ambient d’aquests dies encara porta aquell enfrontament — Mart acaba de passar l’oposició amb la teva Venus. El teu impuls, com empenys endavant, i el que gaudeixes, el que valores, potser s’estan assentant després d’aquell cara a cara a través d’algú altre, més tranquils que abans. Pot sentir-se com trobar el teu propi desig als ulls d’algú altre. T’ha tornat alguna cosa aquests últims dies, a través d’algú més?'

const MARS_VENUS_TENSION_APPLYING_CA =
  'El cel diu que Mart s’acosta a una quadratura amb la teva Venus aquesta setmana. El teu impuls, com empenys endavant, i el que gaudeixes, el que valores, potser estan estirant cadascú cap al seu costat ara mateix. Alguna cosa al teu pit pot sentir-se tensa amb aquest desajust. Hi ha alguna cosa avui cap a la qual empenys sense estar segur de voler-la de debò?'

const MARS_VENUS_TENSION_SEPARATING_CA =
  'El silenci d’aquests dies sembla guardar l’última estirada d’una quadratura — Mart acaba de passar aquest angle amb la teva Venus. El teu impuls, com empenys endavant, i el que gaudeixes, el que valores, potser encara guarden una mica d’aquella tensió, més fluixa que abans. Allò per què vas empènyer, o contra què vas empènyer, aquests últims dies no necessita quedar resolt. Queda alguna cosa d’aquella empenta que encara notes avui?'

const MARS_VENUS_FLOW_APPLYING_CA =
  'Alguna cosa en l’aire d’avui apunta a la calma — Mart s’acosta a un angle fàcil amb la teva Venus. El teu impuls, com empenys endavant, i el que gaudeixes, el que valores, potser s’estan movent amb facilitat, junts, amb poca fricció. Alguna cosa al teu pit pot sentir-se lleugera i a punt, ja inclinada cap allà. Què et resulta fàcil buscar avui, sense necessitar gaire convenciment?'

const MARS_VENUS_FLOW_SEPARATING_CA =
  'Alguna cosa en l’aire d’avui encara apunta a la calma — Mart acaba de passar aquell angle fàcil amb la teva Venus. El teu impuls, com empenys endavant, i el que gaudeixes, el que valores, potser s’estan assentant en un voler més tranquil, serè en lloc d’urgent. Alguna cosa al teu pit pot continuar sentint-se lleugera per allò que vas buscar. Cap a què et vas moure aquests últims dies gairebé sense esforç?'

const MARS_VENUS_AXIS_APPLYING_PT_BR =
  'Marte se aproxima da sua Vênus nesta semana. Sua vontade de agir pode se juntar ao que você gosta e valoriza, antes do encontro exato. Há algo que gostaria de buscar hoje?'

const MARS_VENUS_AXIS_SEPARATING_PT_BR =
  'Marte já passou pela sua Vênus. O encontro entre sua vontade de agir e o que valoriza ficou para trás. Alguma decisão recente ajudou você a entender melhor o que queria?'

const MARS_VENUS_MIRROR_APPLYING_PT_BR =
  'Marte se aproxima da oposição com a sua Vênus. Sua vontade de agir pode contrastar com o que valoriza, antes do ponto exato. Você percebe isso em alguma relação nesta semana?'

const MARS_VENUS_MIRROR_SEPARATING_PT_BR =
  'Marte já passou pela oposição com a sua Vênus. O contraste entre sua vontade de agir e o que valoriza pode estar diminuindo. Algum encontro recente ajudou você a entender o que quer?'

const MARS_VENUS_TENSION_APPLYING_PT_BR =
  'Marte se aproxima de uma quadratura com a sua Vênus. Sua vontade de agir pode entrar em conflito com o que você gosta e valoriza, e a tensão ainda pode crescer. Você percebe essa diferença hoje?'

const MARS_VENUS_TENSION_SEPARATING_PT_BR =
  'Marte já passou pela quadratura com a sua Vênus. A tensão entre o que você fez e o que queria pode estar diminuindo. Você entende melhor o que importava para você em alguma decisão recente?'

const MARS_VENUS_FLOW_APPLYING_PT_BR =
  'Marte se aproxima de um ângulo fluido com a sua Vênus. Pode ficar mais fácil agir em direção ao que gosta, embora o aspecto ainda esteja se formando. Há algo que gostaria de buscar hoje?'

const MARS_VENUS_FLOW_SEPARATING_PT_BR =
  'Marte já passou por um ângulo fluido com a sua Vênus. O momento de maior facilidade entre o que você queria e fez ficou para trás. Alguma decisão recente exigiu menos esforço do que de costume?'

const TEMPLATE_BASE = {
  type: 'transit-aspect-to-natal' as const,
  windowClass: 'aspect' as const,
  weight: 0.6,
  cooldownDays: 14,
  transitPlanet: 'mars' as const,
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

export const transitAspectMarsVenusConjunction: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-mars-venus-conjunction',
  aspect: 'conjunction',
  copy: buildPhasedCopy(
    MARS_VENUS_AXIS_APPLYING_EN,
    MARS_VENUS_AXIS_SEPARATING_EN,
    MARS_VENUS_AXIS_APPLYING_ES,
    MARS_VENUS_AXIS_SEPARATING_ES,
    MARS_VENUS_AXIS_APPLYING_CA,
    MARS_VENUS_AXIS_SEPARATING_CA,
    MARS_VENUS_AXIS_APPLYING_PT_BR,
    MARS_VENUS_AXIS_SEPARATING_PT_BR,
  ),
}

export const transitAspectMarsVenusOpposition: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-mars-venus-opposition',
  aspect: 'opposition',
  copy: buildPhasedCopy(
    MARS_VENUS_MIRROR_APPLYING_EN,
    MARS_VENUS_MIRROR_SEPARATING_EN,
    MARS_VENUS_MIRROR_APPLYING_ES,
    MARS_VENUS_MIRROR_SEPARATING_ES,
    MARS_VENUS_MIRROR_APPLYING_CA,
    MARS_VENUS_MIRROR_SEPARATING_CA,
    MARS_VENUS_MIRROR_APPLYING_PT_BR,
    MARS_VENUS_MIRROR_SEPARATING_PT_BR,
  ),
}

export const transitAspectMarsVenusSquare: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-mars-venus-square',
  aspect: 'square',
  copy: buildPhasedCopy(
    MARS_VENUS_TENSION_APPLYING_EN,
    MARS_VENUS_TENSION_SEPARATING_EN,
    MARS_VENUS_TENSION_APPLYING_ES,
    MARS_VENUS_TENSION_SEPARATING_ES,
    MARS_VENUS_TENSION_APPLYING_CA,
    MARS_VENUS_TENSION_SEPARATING_CA,
    MARS_VENUS_TENSION_APPLYING_PT_BR,
    MARS_VENUS_TENSION_SEPARATING_PT_BR,
  ),
}

export const transitAspectMarsVenusSextile: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-mars-venus-sextile',
  aspect: 'sextile',
  copy: buildPhasedCopy(
    MARS_VENUS_FLOW_APPLYING_EN,
    MARS_VENUS_FLOW_SEPARATING_EN,
    MARS_VENUS_FLOW_APPLYING_ES,
    MARS_VENUS_FLOW_SEPARATING_ES,
    MARS_VENUS_FLOW_APPLYING_CA,
    MARS_VENUS_FLOW_SEPARATING_CA,
    MARS_VENUS_FLOW_APPLYING_PT_BR,
    MARS_VENUS_FLOW_SEPARATING_PT_BR,
  ),
}

export const transitAspectMarsVenusTrine: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-mars-venus-trine',
  aspect: 'trine',
  copy: buildPhasedCopy(
    MARS_VENUS_FLOW_APPLYING_EN,
    MARS_VENUS_FLOW_SEPARATING_EN,
    MARS_VENUS_FLOW_APPLYING_ES,
    MARS_VENUS_FLOW_SEPARATING_ES,
    MARS_VENUS_FLOW_APPLYING_CA,
    MARS_VENUS_FLOW_SEPARATING_CA,
    MARS_VENUS_FLOW_APPLYING_PT_BR,
    MARS_VENUS_FLOW_SEPARATING_PT_BR,
  ),
}
