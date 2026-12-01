import type { TransitAspectToNatalTemplate } from '../../types'

const MARS_SUN_CONJUNCTION_APPLYING_EN =
  "Mars is approaching your Sun this week. Your urge to act may show more clearly in how you present yourself. Is there a step you want to take today?"

const MARS_SUN_CONJUNCTION_SEPARATING_EN =
  "Mars has passed your Sun. The strongest meeting of initiative and self-expression is behind you. Do you understand a recent decision any better now?"

const MARS_SUN_OPPOSITION_APPLYING_EN =
  "Mars is approaching an opposition to your Sun. Your urge to act may meet a different point of view. Is a recent encounter making you think?"

const MARS_SUN_OPPOSITION_SEPARATING_EN =
  "Mars has passed an opposition to your Sun. A disagreement with someone else may be easing. Did the encounter clarify anything for you?"

const MARS_SUN_TENSION_APPLYING_EN =
  "Mars is approaching a tense angle with your Sun. Your urge to act may clash with how you want to present yourself, and the tension may grow. Have you noticed this week?"

const MARS_SUN_TENSION_SEPARATING_EN =
  "Mars has passed a tense angle with your Sun. The strain between action and self-expression may be easing. Is there a recent choice you see differently now?"

const MARS_SUN_FLOW_APPLYING_EN =
  "Mars is approaching an easy angle with your Sun. Taking initiative and showing what you want may become easier. Is there something you would like to start?"

const MARS_SUN_FLOW_SEPARATING_EN =
  "Mars has passed an easy angle with your Sun. The moment of greatest ease in taking initiative is behind you. Do you still notice a result of something you began?"

const MARS_SUN_CONJUNCTION_APPLYING_ES =
  'Marte se acerca a tu Sol esta semana, y tus ganas de actuar pueden unirse a cómo te muestras. Quizá tengas más iniciativa para hacer algo que te importa, aunque el encuentro aún no sea exacto. ¿Hay algún paso que quieras dar hoy?'

const MARS_SUN_CONJUNCTION_SEPARATING_ES =
  'Marte ya pasó por tu Sol, y el encuentro entre tus ganas de actuar y cómo te muestras quedó atrás. Puede que aún notes el efecto de una decisión reciente. ¿Hay algo que hiciste estos últimos días que ahora entiendas mejor?'

const MARS_SUN_OPPOSITION_APPLYING_ES =
  'Marte se acerca a la oposición con tu Sol, y tus ganas de actuar pueden encontrarse con una postura distinta a la tuya. Quizá notes más claramente un desacuerdo con otra persona, aunque el aspecto aún se esté formando. ¿Hay algún encuentro que te haga pensar esta semana?'

const MARS_SUN_OPPOSITION_SEPARATING_ES =
  'Marte ya pasó la oposición con tu Sol, y el posible desacuerdo entre tus ganas de actuar y lo que llegó de fuera puede estar bajando. Quizá todavía pienses en un encuentro reciente. ¿Te dejó algo más claro ese momento?'

const MARS_SUN_TENSION_APPLYING_ES =
  'Marte se acerca a una cuadratura con tu Sol, y tus ganas de actuar pueden chocar con cómo quieres mostrarte. Quizá sientas presión para moverte antes de tener claro el siguiente paso. ¿Has notado esa tensión esta semana?'

const MARS_SUN_TENSION_SEPARATING_ES =
  'Marte ya pasó la cuadratura con tu Sol, y la tensión entre tus ganas de actuar y cómo te muestras puede estar bajando. Puede que aún estés entendiendo una decisión de estos últimos días. ¿Hay algo que ahora harías de otra manera?'

const MARS_SUN_FLOW_APPLYING_ES =
  'Marte se acerca a un ángulo fluido con tu Sol, y tus ganas de actuar pueden encajar con cómo te muestras. Quizá te resulte más fácil tomar la iniciativa, aunque el aspecto aún se esté formando. ¿Hay algo que te apetezca empezar esta semana?'

const MARS_SUN_FLOW_SEPARATING_ES =
  'Marte ya pasó un ángulo fluido con tu Sol, y el momento de mayor facilidad para actuar quedó atrás. Puede que todavía notes el resultado de algo que empezaste hace unos días. ¿Hubo alguna iniciativa que te resultara más sencilla de lo habitual?'

const MARS_SUN_CONJUNCTION_APPLYING_CA =
  'L’ambient d’aquests dies porta Mart acostant-se al teu Sol aquesta setmana. El teu impuls, com empenys endavant, i com et mostres, la teva vitalitat, potser s’estan ajuntant tant que es mouen com un de sol. Pot sentir-se com una escalfor que va creixent, encara sense arribar al seu punt. Què sents que ja t’empeny avui, tot i que encara no sàpigues cap a on?'

const MARS_SUN_CONJUNCTION_SEPARATING_CA =
  'L’ambient d’aquests dies encara porta una mica d’aquella escalfor — Mart va creuar el teu Sol fa un dia o dos. El teu impuls, com empenys endavant, i com et mostres, la teva vitalitat, potser continuen repartint-se des d’aquella trobada, més calmats que abans. Pot sentir-se com una escalfor que es reparteix en lloc de pujar. Cap a què vas empènyer aquests últims dies sense haver-ho de pensar gaire?'

const MARS_SUN_OPPOSITION_APPLYING_CA =
  'L’ambient d’aquests dies porta Mart acostant-se a l’oposició amb el teu Sol aquesta setmana. El teu impuls, com empenys endavant, i com et mostres, la teva vitalitat, potser s’estan trobant amb alguna cosa de fora, cara a cara, sense fondre’s en una. Pot sentir-se com algú o alguna cosa plantant-te cara just on tu vols avançar. Qui o què sents que t’està posant a prova aquests dies, abans que ningú cedeixi?'

const MARS_SUN_OPPOSITION_SEPARATING_CA =
  'L’ambient d’aquests dies encara porta aquell cara a cara — Mart acaba de passar l’oposició amb el teu Sol fa un dia o dos. El teu impuls, com empenys endavant, i com et mostres, la teva vitalitat, potser s’estan assentant després d’aquella trobada, més tranquils que abans. Pot sentir-se com un enfrontament que ja va tenir el seu moment més fort. Contra què vas empènyer aquests últims dies que encara estàs acabant d’entendre?'

const MARS_SUN_TENSION_APPLYING_CA =
  'El cel diu que Mart s’acosta a una quadratura amb el teu Sol aquesta setmana. El teu impuls, com empenys endavant, i com et mostres, la teva vitalitat, potser estan estirant cadascú cap al seu costat, sumant tensió a mesura que avança la setmana. Pot sentir-se com el teu cos volent moure’s abans que la resta de tu ho hagi aprovat. Què està a punt el teu cos per defensar aquesta setmana, abans que la resta de tu ho hagi assimilat?'

const MARS_SUN_TENSION_SEPARATING_CA =
  'El silenci d’aquests dies sembla guardar l’última estirada d’una quadratura — Mart acaba de passar aquest angle amb el teu Sol. El teu impuls, com empenys endavant, i com et mostres, la teva vitalitat, potser encara guarden una mica d’aquella escalfor, assentant-se ara en lloc d’afilar-se. Pot sentir-se com una pregunta que ja vas respondre, encara que no de manera endreçada. Què s’ha mogut en tu aquesta setmana que encara busca el seu lloc?'

const MARS_SUN_FLOW_APPLYING_CA =
  'Alguna cosa en l’aire d’avui apunta a la calma — Mart s’acosta a un angle fàcil amb el teu Sol aquesta setmana. El teu impuls, com empenys endavant, i com et mostres, la teva vitalitat, potser s’estan movent amb facilitat, junts, amb menys fricció de l’habitual. Pot sentir-se com una porta que s’obre més fàcil del que esperaves, tan bon punt la toques. Què sents a punt per passar aquesta setmana, si fas aquest primer pas?'

const MARS_SUN_FLOW_SEPARATING_CA =
  'Alguna cosa en l’aire d’avui encara apunta a la calma — Mart acaba de passar aquell angle fàcil amb el teu Sol. El teu impuls, com empenys endavant, i com et mostres, la teva vitalitat, potser s’estan assentant després d’aquell tram més lleuger, més tranquils que en augment. Pot sentir-se com una facilitat que ha deixat de créixer però no ha marxat. Què vas aconseguir fer aquests últims dies sense gairebé haver-ho de forçar?'

const MARS_SUN_CONJUNCTION_APPLYING_PT_BR =
  'Marte se aproxima do seu Sol nesta semana. Sua vontade de agir pode aparecer mais no jeito como você se mostra, antes do encontro exato. Há algum passo que você quer dar hoje?'

const MARS_SUN_CONJUNCTION_SEPARATING_PT_BR =
  'Marte já passou pelo seu Sol. O encontro entre sua vontade de agir e o jeito como você se mostra ficou para trás. Você entende melhor alguma decisão que tomou nos últimos dias?'

const MARS_SUN_OPPOSITION_APPLYING_PT_BR =
  'Marte se aproxima da oposição com o seu Sol. Sua vontade de agir pode encontrar uma posição diferente da sua, antes do ponto exato. Há algum encontro que está fazendo você pensar nesta semana?'

const MARS_SUN_OPPOSITION_SEPARATING_PT_BR =
  'Marte já passou pela oposição com o seu Sol. Um possível desacordo entre sua vontade de agir e outra pessoa pode estar diminuindo. Há algo desse encontro que ficou mais claro para você?'

const MARS_SUN_TENSION_APPLYING_PT_BR =
  'Marte se aproxima de uma quadratura com o seu Sol. Sua vontade de agir pode entrar em conflito com o jeito como quer se mostrar, e essa tensão ainda pode crescer. Você percebeu esse conflito nesta semana?'

const MARS_SUN_TENSION_SEPARATING_PT_BR =
  'Marte já passou pela quadratura com o seu Sol. A tensão entre sua vontade de agir e o jeito como você se mostra pode estar diminuindo. Há alguma decisão recente que você vê de outro jeito agora?'

const MARS_SUN_FLOW_APPLYING_PT_BR =
  'Marte se aproxima de um ângulo fluido com o seu Sol. Pode ficar mais fácil tomar a iniciativa e mostrar o que você quer, embora o aspecto ainda esteja se formando. Há algo que gostaria de começar nesta semana?'

const MARS_SUN_FLOW_SEPARATING_PT_BR =
  'Marte já passou por um ângulo fluido com o seu Sol. O momento de maior facilidade para agir ficou para trás. Você ainda nota o resultado de alguma iniciativa recente?'

const TEMPLATE_BASE = {
  type: 'transit-aspect-to-natal' as const,
  windowClass: 'aspect' as const,
  weight: 0.6,
  cooldownDays: 14,
  transitPlanet: 'mars' as const,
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

export const transitAspectMarsSunConjunction: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-mars-sun-conjunction',
  aspect: 'conjunction',
  copy: buildPhasedCopy(
    MARS_SUN_CONJUNCTION_APPLYING_EN,
    MARS_SUN_CONJUNCTION_SEPARATING_EN,
    MARS_SUN_CONJUNCTION_APPLYING_ES,
    MARS_SUN_CONJUNCTION_SEPARATING_ES,
    MARS_SUN_CONJUNCTION_APPLYING_CA,
    MARS_SUN_CONJUNCTION_SEPARATING_CA,
    MARS_SUN_CONJUNCTION_APPLYING_PT_BR,
    MARS_SUN_CONJUNCTION_SEPARATING_PT_BR,
  ),
}

export const transitAspectMarsSunOpposition: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-mars-sun-opposition',
  aspect: 'opposition',
  copy: buildPhasedCopy(
    MARS_SUN_OPPOSITION_APPLYING_EN,
    MARS_SUN_OPPOSITION_SEPARATING_EN,
    MARS_SUN_OPPOSITION_APPLYING_ES,
    MARS_SUN_OPPOSITION_SEPARATING_ES,
    MARS_SUN_OPPOSITION_APPLYING_CA,
    MARS_SUN_OPPOSITION_SEPARATING_CA,
    MARS_SUN_OPPOSITION_APPLYING_PT_BR,
    MARS_SUN_OPPOSITION_SEPARATING_PT_BR,
  ),
}

export const transitAspectMarsSunSquare: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-mars-sun-square',
  aspect: 'square',
  copy: buildPhasedCopy(
    MARS_SUN_TENSION_APPLYING_EN,
    MARS_SUN_TENSION_SEPARATING_EN,
    MARS_SUN_TENSION_APPLYING_ES,
    MARS_SUN_TENSION_SEPARATING_ES,
    MARS_SUN_TENSION_APPLYING_CA,
    MARS_SUN_TENSION_SEPARATING_CA,
    MARS_SUN_TENSION_APPLYING_PT_BR,
    MARS_SUN_TENSION_SEPARATING_PT_BR,
  ),
}

export const transitAspectMarsSunSextile: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-mars-sun-sextile',
  aspect: 'sextile',
  copy: buildPhasedCopy(
    MARS_SUN_FLOW_APPLYING_EN,
    MARS_SUN_FLOW_SEPARATING_EN,
    MARS_SUN_FLOW_APPLYING_ES,
    MARS_SUN_FLOW_SEPARATING_ES,
    MARS_SUN_FLOW_APPLYING_CA,
    MARS_SUN_FLOW_SEPARATING_CA,
    MARS_SUN_FLOW_APPLYING_PT_BR,
    MARS_SUN_FLOW_SEPARATING_PT_BR,
  ),
}

export const transitAspectMarsSunTrine: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-mars-sun-trine',
  aspect: 'trine',
  copy: buildPhasedCopy(
    MARS_SUN_FLOW_APPLYING_EN,
    MARS_SUN_FLOW_SEPARATING_EN,
    MARS_SUN_FLOW_APPLYING_ES,
    MARS_SUN_FLOW_SEPARATING_ES,
    MARS_SUN_FLOW_APPLYING_CA,
    MARS_SUN_FLOW_SEPARATING_CA,
    MARS_SUN_FLOW_APPLYING_PT_BR,
    MARS_SUN_FLOW_SEPARATING_PT_BR,
  ),
}
