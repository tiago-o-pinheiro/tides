import type { TransitAspectToNatalTemplate } from '../../types'

const MARS_MOON_AXIS_APPLYING_EN =
  "Mars is approaching your Moon this week. Your urge to act and what you feel may come together. Is a feeling influencing what you do today?"

const MARS_MOON_AXIS_SEPARATING_EN =
  "Mars has passed your Moon. The strongest meeting of action and feeling is behind you. Do you understand a recent reaction any better now?"

const MARS_MOON_MIRROR_APPLYING_EN =
  "Mars is approaching an opposition to your Moon. What you want to do may differ from what you feel, especially with someone close. Have you noticed that this week?"

const MARS_MOON_MIRROR_SEPARATING_EN =
  "Mars has passed an opposition to your Moon. A contrast between what you did and felt may be easing. Did a recent meeting help you understand a feeling?"

const MARS_MOON_TENSION_APPLYING_EN =
  "Mars is approaching a tense angle with your Moon. You may want to move forward while your feelings need more time. Have you noticed that tension today?"

const MARS_MOON_TENSION_SEPARATING_EN =
  "Mars has passed a tense angle with your Moon. The strain between action and feeling may be easing. Do you see a recent decision differently now?"

const MARS_MOON_FLOW_APPLYING_EN =
  "Mars is approaching an easy angle with your Moon. Acting on what you feel may become easier. Is there something you would like to do today?"

const MARS_MOON_FLOW_SEPARATING_EN =
  "Mars has passed an easy angle with your Moon. The moment of greatest ease between action and feeling is behind you. Did a recent decision take less effort than usual?"

const MARS_MOON_AXIS_APPLYING_ES =
  'Marte se acerca a tu Luna esta semana, y tus ganas de actuar pueden unirse a lo que sientes. Quizá reacciones con más rapidez de lo habitual, aunque el encuentro aún no sea exacto. ¿Hay alguna emoción que esté influyendo en lo que haces hoy?'

const MARS_MOON_AXIS_SEPARATING_ES =
  'Marte ya pasó por tu Luna, y el encuentro entre tus ganas de actuar y lo que sientes quedó atrás. Puede que todavía estés entendiendo una reacción de estos últimos días. ¿Hay algo de esa reacción que ahora veas con más claridad?'

const MARS_MOON_MIRROR_APPLYING_ES =
  'Marte se acerca a la oposición con tu Luna, y tus ganas de actuar pueden contrastar con lo que sientes. Quizá notes ese contraste cuando otra persona responda de una manera distinta a la tuya. ¿Ha ocurrido algo así esta semana?'

const MARS_MOON_MIRROR_SEPARATING_ES =
  'Marte ya pasó la oposición con tu Luna, y el contraste entre lo que hiciste y lo que sentiste puede estar bajando. Quizá aún pienses en un encuentro con otra persona de estos últimos días. ¿Te ayudó ese momento a entender cómo te sentías?'

const MARS_MOON_TENSION_APPLYING_ES =
  'Marte se acerca a una cuadratura con tu Luna, y tus ganas de actuar pueden chocar con lo que sientes. Quizá quieras avanzar mientras otra parte de ti necesita tiempo. ¿Has notado esa tensión hoy?'

const MARS_MOON_TENSION_SEPARATING_ES =
  'Marte ya pasó la cuadratura con tu Luna, y la tensión entre actuar y sentir puede estar bajando. Puede que todavía recuerdes una decisión que tomaste mientras sentías cosas distintas. ¿La entiendes de otra manera ahora?'

const MARS_MOON_FLOW_APPLYING_ES =
  'Marte se acerca a un ángulo fluido con tu Luna, y tus ganas de actuar pueden encajar con lo que sientes. Quizá te resulte más fácil dar un paso que tiene sentido para ti, aunque el aspecto aún se esté formando. ¿Hay algo que te apetezca hacer hoy?'

const MARS_MOON_FLOW_SEPARATING_ES =
  'Marte ya pasó un ángulo fluido con tu Luna, y el momento de mayor facilidad entre actuar y sentir quedó atrás. Puede que aún notes el resultado de algo que hiciste con menos dudas. ¿Hubo alguna decisión así esta semana?'

const MARS_MOON_AXIS_APPLYING_CA =
  'L’ambient d’aquests dies porta Mart acostant-se a la teva Lluna aquesta setmana. El teu impuls, com empenys endavant, i com et sents, el teu clima interior, potser s’estan acostant tant que costa distingir-los. Pot sentir-se com una escalfor que puja abans de mostrar-se. Hi ha alguna cosa que ja estàs defensant avui, encara que no sàpigues de què?'

const MARS_MOON_AXIS_SEPARATING_CA =
  'L’ambient d’aquests dies encara porta una mica d’aquella escalfor — Mart va creuar la teva Lluna fa un dia o dos. El teu impuls, com empenys endavant, i com et sents, el teu clima interior, potser continuen circulant junts, més tranquils que abans. Pot sentir-se com una escalfor que es va calmant després de pujar. Hi ha alguna cosa d’aquesta setmana que s’hagi quedat remenant-se en tu, sense que ho tinguessis previst?'

const MARS_MOON_MIRROR_APPLYING_CA =
  'L’ambient d’aquests dies porta Mart acostant-se a l’oposició amb la teva Lluna aquesta setmana. El teu impuls, com empenys endavant, i com et sents, el teu clima interior, potser s’estan mirant de cara des de punts oposats, sense fondre’s en un. Pot sentir-se com mirar-te en un mirall que empeny de tornada. T’ha mostrat algú aquesta setmana alguna cosa que sents però no has dit?'

const MARS_MOON_MIRROR_SEPARATING_CA =
  'L’ambient d’aquests dies encara porta aquell cara a cara — Mart acaba de passar l’oposició amb la teva Lluna fa un dia o dos. El teu impuls, com empenys endavant, i com et sents, el teu clima interior, potser s’estan refredant després d’aquella trobada, una mica més a poc a poc ara. Pot sentir-se com un mirall encara tebi després que algú s’hagi apartat. Hi ha alguna cosa d’aquell mirall, aquesta setmana, que encara estiguis digerint?'

const MARS_MOON_TENSION_APPLYING_CA =
  'El cel diu que Mart s’acosta a una quadratura amb la teva Lluna aquesta setmana. El teu impuls, com empenys endavant, i com et sents, el teu clima interior, potser estan estirant cadascú cap al seu costat ara mateix. Pot sentir-se com dues mans que s’empenyen l’una contra l’altra, sense que cap cedeixi. Hi ha alguna cosa estirant-te en dues direccions avui, abans que hagis de triar un costat?'

const MARS_MOON_TENSION_SEPARATING_CA =
  'El silenci d’aquests dies sembla guardar l’última estirada d’una quadratura — Mart acaba de passar aquest angle amb la teva Lluna. El teu impuls, com empenys endavant, i com et sents, el teu clima interior, potser encara guarden una mica d’aquella escalfor, tot i que ja no necessita més defensa. Pot sentir-se com una discussió que ja ha deixat clar el seu punt. Què t’ha deixat clar aquesta fricció sobre el que de debò t’importa?'

const MARS_MOON_FLOW_APPLYING_CA =
  'Alguna cosa en l’aire d’avui apunta a la calma — Mart s’acosta a un angle més fàcil amb la teva Lluna aquesta setmana. El teu impuls, com empenys endavant, i com et sents, el teu clima interior, potser s’estan movent amb facilitat, junts, amb menys fricció de l’habitual. Pot sentir-se com trepitjar un camí que ja està net. Hi ha alguna cosa que fa temps que sents en silenci i que avui sembla a punt de moure’s?'

const MARS_MOON_FLOW_SEPARATING_CA =
  'Alguna cosa en l’aire d’avui encara apunta a la calma — Mart acaba de passar aquell angle fàcil amb la teva Lluna. El teu impuls, com empenys endavant, i com et sents, el teu clima interior, potser continuen movent-se junts en silenci, més estables que la pressa de fa uns dies. Pot sentir-se com un impuls que ha deixat de córrer però no ha deixat d’avançar. Vas actuar per fi aquesta setmana en alguna cosa que feia temps que senties?'

const MARS_MOON_AXIS_APPLYING_PT_BR =
  'Marte se aproxima da sua Lua nesta semana. Sua vontade de agir pode se juntar ao que você sente, antes do encontro exato. Há alguma emoção influenciando o que você faz hoje?'

const MARS_MOON_AXIS_SEPARATING_PT_BR =
  'Marte já passou pela sua Lua. O encontro entre sua vontade de agir e o que sente ficou para trás. Você entende melhor alguma reação que teve nos últimos dias?'

const MARS_MOON_MIRROR_APPLYING_PT_BR =
  'Marte se aproxima da oposição com a sua Lua. Sua vontade de agir pode contrastar com o que sente, antes do ponto exato. Você percebe esse contraste em alguma relação nesta semana?'

const MARS_MOON_MIRROR_SEPARATING_PT_BR =
  'Marte já passou pela oposição com a sua Lua. O contraste entre o que você fez e sentiu pode estar diminuindo. Algum encontro recente ajudou você a entender o que sentia?'

const MARS_MOON_TENSION_APPLYING_PT_BR =
  'Marte se aproxima de uma quadratura com a sua Lua. Sua vontade de agir pode entrar em conflito com o que sente, e essa tensão ainda pode crescer. Você percebe vontade de avançar enquanto precisa de mais tempo?'

const MARS_MOON_TENSION_SEPARATING_PT_BR =
  'Marte já passou pela quadratura com a sua Lua. A tensão entre agir e sentir pode estar diminuindo. Você entende de outro jeito alguma decisão recente que tomou em meio a emoções diferentes?'

const MARS_MOON_FLOW_APPLYING_PT_BR =
  'Marte se aproxima de um ângulo fluido com a sua Lua. Pode ficar mais fácil agir de acordo com o que sente, embora o aspecto ainda esteja se formando. Há algo que gostaria de fazer hoje?'

const MARS_MOON_FLOW_SEPARATING_PT_BR =
  'Marte já passou por um ângulo fluido com a sua Lua. O momento de maior facilidade entre agir e sentir ficou para trás. Você se lembra de alguma decisão que tomou com menos dúvidas nesta semana?'

const TEMPLATE_BASE = {
  type: 'transit-aspect-to-natal' as const,
  windowClass: 'aspect' as const,
  weight: 0.6,
  cooldownDays: 14,
  transitPlanet: 'mars' as const,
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

export const transitAspectMarsMoonConjunction: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-mars-moon-conjunction',
  aspect: 'conjunction',
  copy: buildPhasedCopy(
    MARS_MOON_AXIS_APPLYING_EN,
    MARS_MOON_AXIS_SEPARATING_EN,
    MARS_MOON_AXIS_APPLYING_ES,
    MARS_MOON_AXIS_SEPARATING_ES,
    MARS_MOON_AXIS_APPLYING_CA,
    MARS_MOON_AXIS_SEPARATING_CA,
    MARS_MOON_AXIS_APPLYING_PT_BR,
    MARS_MOON_AXIS_SEPARATING_PT_BR,
  ),
}

export const transitAspectMarsMoonOpposition: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-mars-moon-opposition',
  aspect: 'opposition',
  copy: buildPhasedCopy(
    MARS_MOON_MIRROR_APPLYING_EN,
    MARS_MOON_MIRROR_SEPARATING_EN,
    MARS_MOON_MIRROR_APPLYING_ES,
    MARS_MOON_MIRROR_SEPARATING_ES,
    MARS_MOON_MIRROR_APPLYING_CA,
    MARS_MOON_MIRROR_SEPARATING_CA,
    MARS_MOON_MIRROR_APPLYING_PT_BR,
    MARS_MOON_MIRROR_SEPARATING_PT_BR,
  ),
}

export const transitAspectMarsMoonSquare: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-mars-moon-square',
  aspect: 'square',
  copy: buildPhasedCopy(
    MARS_MOON_TENSION_APPLYING_EN,
    MARS_MOON_TENSION_SEPARATING_EN,
    MARS_MOON_TENSION_APPLYING_ES,
    MARS_MOON_TENSION_SEPARATING_ES,
    MARS_MOON_TENSION_APPLYING_CA,
    MARS_MOON_TENSION_SEPARATING_CA,
    MARS_MOON_TENSION_APPLYING_PT_BR,
    MARS_MOON_TENSION_SEPARATING_PT_BR,
  ),
}

export const transitAspectMarsMoonSextile: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-mars-moon-sextile',
  aspect: 'sextile',
  copy: buildPhasedCopy(
    MARS_MOON_FLOW_APPLYING_EN,
    MARS_MOON_FLOW_SEPARATING_EN,
    MARS_MOON_FLOW_APPLYING_ES,
    MARS_MOON_FLOW_SEPARATING_ES,
    MARS_MOON_FLOW_APPLYING_CA,
    MARS_MOON_FLOW_SEPARATING_CA,
    MARS_MOON_FLOW_APPLYING_PT_BR,
    MARS_MOON_FLOW_SEPARATING_PT_BR,
  ),
}

export const transitAspectMarsMoonTrine: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-mars-moon-trine',
  aspect: 'trine',
  copy: buildPhasedCopy(
    MARS_MOON_FLOW_APPLYING_EN,
    MARS_MOON_FLOW_SEPARATING_EN,
    MARS_MOON_FLOW_APPLYING_ES,
    MARS_MOON_FLOW_SEPARATING_ES,
    MARS_MOON_FLOW_APPLYING_CA,
    MARS_MOON_FLOW_SEPARATING_CA,
    MARS_MOON_FLOW_APPLYING_PT_BR,
    MARS_MOON_FLOW_SEPARATING_PT_BR,
  ),
}
