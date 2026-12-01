import type { TransitAspectToNatalTemplate } from '../../types'

const MARS_MC_AXIS_APPLYING_EN =
  "Mars is approaching your Midheaven, which relates to work and public life. You may want to take initiative in a visible responsibility. Is there a step you would like to take this week?"

const MARS_MC_AXIS_SEPARATING_EN =
  "Mars has passed your Midheaven. You may still notice the result of a recent action at work. Is there a decision you want to look at again?"

const MARS_MC_MIRROR_APPLYING_EN =
  "Mars is approaching the point opposite your Midheaven, linked to home and private life. You may want to act at home before turning to work. What needs attention there this week?"

const MARS_MC_MIRROR_SEPARATING_EN =
  "Mars has passed the point opposite your Midheaven. A change you made at home may still matter. Has anything shifted in your private life?"

const MARS_MC_TENSION_APPLYING_EN =
  "Mars is approaching a tense angle with your Midheaven. Your urge to act may clash with a work responsibility, and that tension may grow. Have you noticed a conflict this week?"

const MARS_MC_TENSION_SEPARATING_EN =
  "Mars has passed a tense angle with your Midheaven. A conflict between what you wanted to do and what work required may be easing. Do you see it differently now?"

const MARS_MC_FLOW_APPLYING_EN =
  "Mars is approaching an easy angle with your Midheaven. A work responsibility may become easier to move forward. Is there a step that feels simpler now?"

const MARS_MC_FLOW_SEPARATING_EN =
  "Mars has passed an easy angle with your Midheaven. The moment of greatest ease in your work is behind you. Do you still see the result of a recent step?"

const MARS_MC_AXIS_APPLYING_ES =
  'Marte se acerca a tu Medio Cielo, tu rumbo en la vida pública. Puede que tengas más ganas de tomar la iniciativa en el trabajo o en una responsabilidad visible. ¿Hay algún paso que te apetezca dar esta semana?'

const MARS_MC_AXIS_SEPARATING_ES =
  'Marte ya pasó por tu Medio Cielo, tu rumbo en la vida pública. Puede que todavía estés viendo el resultado de algo que hiciste en el trabajo estos últimos días. ¿Hay alguna decisión reciente que quieras revisar con calma?'

const MARS_MC_MIRROR_APPLYING_ES =
  'Marte se acerca al punto opuesto a tu Medio Cielo, que se relaciona con el hogar y la vida privada. Puede que tengas ganas de actuar en casa antes que en el trabajo. ¿Hay algo en tu vida privada que quieras atender esta semana?'

const MARS_MC_MIRROR_SEPARATING_ES =
  'Marte ya pasó el punto opuesto a tu Medio Cielo, que se relaciona con el hogar y la vida privada. Puede que aún notes el efecto de algo que hiciste en casa hace unos días. ¿Hay algún cambio privado que siga presente para ti?'

const MARS_MC_TENSION_APPLYING_ES =
  'Marte se acerca a una cuadratura con tu Medio Cielo, tu rumbo en la vida pública. Puede que tus ganas de actuar no encajen del todo con una responsabilidad del trabajo. ¿Has notado esa tensión esta semana?'

const MARS_MC_TENSION_SEPARATING_ES =
  'Marte ya pasó la cuadratura con tu Medio Cielo, tu rumbo en la vida pública. Puede que todavía estés pensando en alguna dificultad reciente entre lo que querías hacer y lo que el trabajo pedía. ¿Lo ves de otra manera ahora?'

const MARS_MC_FLOW_APPLYING_ES =
  'Marte se acerca a un ángulo fluido con tu Medio Cielo, tu rumbo en la vida pública. Puede que te resulte más fácil avanzar en el trabajo, aunque el aspecto aún se esté formando. ¿Hay algún paso que ahora te parezca más sencillo?'

const MARS_MC_FLOW_SEPARATING_ES =
  'Marte ya pasó un ángulo fluido con tu Medio Cielo, tu rumbo en la vida pública. Puede que aún notes el resultado de un avance reciente en el trabajo. ¿Hubo algo que pudiste hacer con menos esfuerzo del habitual?'

const MARS_MC_AXIS_APPLYING_CA =
  'L’ambient d’aquests dies porta una càrrega que apunta cap a la feina. Mart s’està acostant al teu Mig Cel, el teu rumb — el teu impuls, com empenys endavant, s’hi va acumulant també, abans que hagis decidit actuar. Potser et trobes parlant abans del que pensaves. Què estàs buscant ja a la feina, abans d’haver-li donat el sí?'

const MARS_MC_AXIS_SEPARATING_CA =
  'L’ambient d’aquests dies porta el que queda d’una empenta cap a la feina. Mart acaba de creuar el teu Mig Cel, el teu rumb — l’empenta darrere el teu impuls, com empenys endavant, ja ha tingut el seu moment. Allò per què vas empènyer, o contra què vas empènyer, aquests últims dies pot seguir assentant-se, més tranquil que abans. En els últims dies, quin pas vas fer que feia temps que esperava?'

const MARS_MC_MIRROR_APPLYING_CA =
  'L’ambient d’aquests dies porta un impuls que es gira cap a casa. Mart s’està acostant al punt oposat del teu Mig Cel, el teu rumb — aquest cop el teu impuls, com empenys endavant, vol moure’s a casa en lloc de a la feina. Potser et trobes amb ganes de moure alguna cosa a casa, sense saber ben bé per què. Què demana empenta a la teva vida privada aquesta setmana, encara que per fora tot segueixi igual?'

const MARS_MC_MIRROR_SEPARATING_CA =
  'L’ambient d’aquests dies porta l’assentament d’alguna cosa que es va remoure a casa. Mart acaba de creuar el punt oposat del teu Mig Cel, el teu rumb — el teu impuls, com empenys endavant, ja ha tingut el seu moment a casa, portes endins. Potser continues recollint alguna cosa que va començar com un petit frec a casa. En els últims dies, què va canviar a la teva vida privada que encara no s’ha acabat d’assentar?'

const MARS_MC_TENSION_APPLYING_CA =
  'El cel diu que potser alguna cosa en tu vol moure’s més ràpid del que la feina està preparada per aguantar. Mart s’està acostant a una quadratura amb el teu Mig Cel, el teu rumb. El teu impuls, com empenys endavant, i el teu rumb a la feina poden estar estirant cadascun cap al seu costat aquesta setmana. Alguna cosa a la feina es pot sentir una mica descol·locada, encara que res vagi realment malament. Què t’està demanant el teu impuls que encara no t’has permès fer?'

const MARS_MC_TENSION_SEPARATING_CA =
  'El silenci d’aquests dies sembla guardar el que queda d’un frec entre el teu impuls, com empenys endavant, i el teu rumb. Mart acaba de passar la quadratura amb el teu Mig Cel. Allò per què vas empènyer, o contra què vas empènyer, a la feina aquests dies no cal deixar-ho endreçat — potser encara notes una mica de tensió quan ho recordes. Què t’ha ensenyat aquest frec sobre cap a on estàs disposat a anar, fins i tot quan no és fàcil?'

const MARS_MC_FLOW_APPLYING_CA =
  'Alguna cosa en l’aire d’avui apunta a la facilitat a la feina. Mart s’està acostant a un angle més fàcil amb el teu Mig Cel, el teu rumb — el teu impuls, com empenys endavant, potser troba el camí gairebé sense resistència. El primer pas continua sent teu, però pot arribar amb menys esforç del que esperes. Què s’està movent ja en el teu rumb que tu anaves frenant?'

const MARS_MC_FLOW_SEPARATING_CA =
  'Alguna cosa en l’aire d’avui apunta al que acaba d’afluixar-se a la feina. Mart acaba de passar l’angle més fàcil amb el teu Mig Cel, el teu rumb — el teu impuls, com empenys endavant, va trobar aquell tram d’avançar sense forçar, i ara es va assentant més callat. Potser continues acabant alguna cosa que vas començar amb una facilitat que et va sorprendre. En els últims dies, què vas fer que el camí semblava estar esperant?'

const MARS_MC_AXIS_APPLYING_PT_BR =
  'Marte se aproxima do seu Meio do Céu, ligado ao seu rumo no trabalho e na vida pública. Você pode sentir mais vontade de tomar a iniciativa em uma responsabilidade visível, antes do encontro exato. Há algum passo que gostaria de dar nesta semana?'

const MARS_MC_AXIS_SEPARATING_PT_BR =
  'Marte já passou pelo seu Meio do Céu, ligado ao seu rumo no trabalho e na vida pública. Você ainda pode notar o resultado de algo que fez nos últimos dias. Há alguma decisão que gostaria de rever com calma?'

const MARS_MC_MIRROR_APPLYING_PT_BR =
  'Marte se aproxima do ponto oposto ao seu Meio do Céu, ligado ao lar e à vida privada. Você pode ter mais vontade de agir em casa do que no trabalho, antes do ponto exato. Há algo da sua vida privada que quer cuidar nesta semana?'

const MARS_MC_MIRROR_SEPARATING_PT_BR =
  'Marte já passou pelo ponto oposto ao seu Meio do Céu, ligado ao lar e à vida privada. Você ainda pode notar o efeito de algo que fez em casa há poucos dias. Alguma mudança nesse espaço continua importante para você?'

const MARS_MC_TENSION_APPLYING_PT_BR =
  'Marte se aproxima de uma quadratura com o seu Meio do Céu, ligado ao seu rumo no trabalho e na vida pública. Sua vontade de agir pode entrar em conflito com uma responsabilidade, e a tensão ainda pode crescer. Você percebeu isso nesta semana?'

const MARS_MC_TENSION_SEPARATING_PT_BR =
  'Marte já passou pela quadratura com o seu Meio do Céu, ligado ao seu rumo no trabalho e na vida pública. Uma dificuldade entre o que queria fazer e o que o trabalho pedia pode estar diminuindo. Você vê essa situação de outro jeito agora?'

const MARS_MC_FLOW_APPLYING_PT_BR =
  'Marte se aproxima de um ângulo fluido com o seu Meio do Céu, ligado ao seu rumo no trabalho e na vida pública. Pode ficar mais fácil avançar em uma responsabilidade, embora o aspecto ainda esteja se formando. Há algum passo que agora parece mais simples?'

const MARS_MC_FLOW_SEPARATING_PT_BR =
  'Marte já passou por um ângulo fluido com o seu Meio do Céu, ligado ao seu rumo no trabalho e na vida pública. O momento de maior facilidade para avançar ficou para trás. Você ainda nota o resultado de algum passo recente?'

const TEMPLATE_BASE = {
  type: 'transit-aspect-to-natal' as const,
  windowClass: 'aspect' as const,
  weight: 0.6,
  cooldownDays: 14,
  transitPlanet: 'mars' as const,
  natalTarget: 'mc' as const,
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

export const transitAspectMarsMcConjunction: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-mars-mc-conjunction',
  aspect: 'conjunction',
  copy: buildPhasedCopy(
    MARS_MC_AXIS_APPLYING_EN,
    MARS_MC_AXIS_SEPARATING_EN,
    MARS_MC_AXIS_APPLYING_ES,
    MARS_MC_AXIS_SEPARATING_ES,
    MARS_MC_AXIS_APPLYING_CA,
    MARS_MC_AXIS_SEPARATING_CA,
    MARS_MC_AXIS_APPLYING_PT_BR,
    MARS_MC_AXIS_SEPARATING_PT_BR,
  ),
}

export const transitAspectMarsMcOpposition: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-mars-mc-opposition',
  aspect: 'opposition',
  copy: buildPhasedCopy(
    MARS_MC_MIRROR_APPLYING_EN,
    MARS_MC_MIRROR_SEPARATING_EN,
    MARS_MC_MIRROR_APPLYING_ES,
    MARS_MC_MIRROR_SEPARATING_ES,
    MARS_MC_MIRROR_APPLYING_CA,
    MARS_MC_MIRROR_SEPARATING_CA,
    MARS_MC_MIRROR_APPLYING_PT_BR,
    MARS_MC_MIRROR_SEPARATING_PT_BR,
  ),
}

export const transitAspectMarsMcSquare: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-mars-mc-square',
  aspect: 'square',
  copy: buildPhasedCopy(
    MARS_MC_TENSION_APPLYING_EN,
    MARS_MC_TENSION_SEPARATING_EN,
    MARS_MC_TENSION_APPLYING_ES,
    MARS_MC_TENSION_SEPARATING_ES,
    MARS_MC_TENSION_APPLYING_CA,
    MARS_MC_TENSION_SEPARATING_CA,
    MARS_MC_TENSION_APPLYING_PT_BR,
    MARS_MC_TENSION_SEPARATING_PT_BR,
  ),
}

export const transitAspectMarsMcSextile: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-mars-mc-sextile',
  aspect: 'sextile',
  copy: buildPhasedCopy(
    MARS_MC_FLOW_APPLYING_EN,
    MARS_MC_FLOW_SEPARATING_EN,
    MARS_MC_FLOW_APPLYING_ES,
    MARS_MC_FLOW_SEPARATING_ES,
    MARS_MC_FLOW_APPLYING_CA,
    MARS_MC_FLOW_SEPARATING_CA,
    MARS_MC_FLOW_APPLYING_PT_BR,
    MARS_MC_FLOW_SEPARATING_PT_BR,
  ),
}

export const transitAspectMarsMcTrine: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-mars-mc-trine',
  aspect: 'trine',
  copy: buildPhasedCopy(
    MARS_MC_FLOW_APPLYING_EN,
    MARS_MC_FLOW_SEPARATING_EN,
    MARS_MC_FLOW_APPLYING_ES,
    MARS_MC_FLOW_SEPARATING_ES,
    MARS_MC_FLOW_APPLYING_CA,
    MARS_MC_FLOW_SEPARATING_CA,
    MARS_MC_FLOW_APPLYING_PT_BR,
    MARS_MC_FLOW_SEPARATING_PT_BR,
  ),
}
