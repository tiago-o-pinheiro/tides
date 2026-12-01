import type { TransitAspectToNatalTemplate } from '../../types'

const SUN_VENUS_CONJUNCTION_APPLYING_EN =
  "The Sun is approaching your Venus this week. How you present yourself may come together with what you value. Is there something you enjoy and want to share?"

const SUN_VENUS_CONJUNCTION_SEPARATING_EN =
  "The Sun has passed your Venus. The meeting between how you presented yourself and what you value is behind you. Is there something from those days you still enjoy?"

const SUN_VENUS_OPPOSITION_APPLYING_EN =
  "The Sun is approaching an opposition to your Venus. How you present yourself may differ from what you want. Have you noticed that contrast this week?"

const SUN_VENUS_OPPOSITION_SEPARATING_EN =
  "The Sun has passed an opposition to your Venus. A mismatch between what you showed and what you wanted may be easing. Are your preferences any clearer now?"

const SUN_VENUS_FLOW_APPLYING_EN =
  "The Sun is approaching an easy angle with your Venus. It may become easier to show what you enjoy. Has anything pleasant caught your attention lately?"

const SUN_VENUS_FLOW_SEPARATING_EN =
  "The Sun has passed an easy angle with your Venus. The moment of greatest ease in showing what you enjoy is behind you. What simple pleasure do you remember from the last few days?"

const SUN_VENUS_CONJUNCTION_APPLYING_ES =
  'El Sol se acerca a tu Venus esta semana, y cómo te muestras puede empezar a coincidir con lo que valoras. Quizá te resulte más fácil mostrar tus gustos, aunque el encuentro aún no sea exacto. ¿Hay algo que disfrutes y quieras compartir estos días?'

const SUN_VENUS_CONJUNCTION_SEPARATING_ES =
  'El Sol cruzó tu Venus hace unos días, y el encuentro entre cómo te muestras y lo que valoras ya pasó. Puede que aún recuerdes algo que disfrutaste entonces. ¿Hay algo agradable de esos días que todavía tengas presente?'

const SUN_VENUS_OPPOSITION_APPLYING_ES =
  'El Sol se acerca a la oposición con tu Venus, y cómo te muestras puede contrastar con lo que deseas. Puede que te ofrezcan algo que parece bueno, pero que no encaja contigo. ¿Has notado esa diferencia esta semana?'

const SUN_VENUS_OPPOSITION_SEPARATING_ES =
  'El Sol ya pasó frente a tu Venus, y el contraste entre cómo te muestras y lo que deseas puede estar bajando. Quizá ahora tengas más claro lo que de verdad te gusta. ¿Te ha ayudado este contraste a reconocer alguna preferencia?'

const SUN_VENUS_FLOW_APPLYING_ES =
  'El Sol se acerca a un ángulo fluido con tu Venus, y quizá te resulte más fácil mostrar lo que disfrutas. Puede que notes con más facilidad algo que te gusta, aunque el aspecto aún se esté formando. ¿Hay algo agradable que te haya llamado la atención estos días?'

const SUN_VENUS_FLOW_SEPARATING_ES =
  'El Sol ya pasó un ángulo fluido con tu Venus, y el momento de mayor facilidad para mostrar lo que disfrutas quedó atrás. Puede que todavía recuerdes algo sencillo que te gustó entonces. ¿Hubo algo agradable en los últimos días que casi pasaste por alto?'

const SUN_VENUS_CONJUNCTION_APPLYING_CA =
  'L’ambient d’aquests dies porta el Sol acostant-se a la teva Venus aquesta setmana — el que mostres trobant-se amb el que gaudeixes, el que valores, encara sense coincidir del tot. Potser sents la teva vitalitat i el teu gust començant a voler el mateix. Un color que portes sempre pot començar a destacar de sobte. Què t’ha semblat bonic darrerament, gairebé sense adonar-te’n?'

const SUN_VENUS_CONJUNCTION_SEPARATING_CA =
  'L’ambient d’aquests dies encara porta alguna cosa de quan el Sol va creuar la teva Venus — el que mostres i el que gaudeixes, el que valores, havent-se trobat de prop fa uns dies. Potser encara sents el que et va semblar bonic llavors una mica més càlid del normal. Una cançó d’aquells dies pot continuar sonant-te al cap. Què et va semblar bonic aquesta setmana que encara t’acompanya?'

const SUN_VENUS_OPPOSITION_APPLYING_CA =
  'L’ambient d’aquests dies porta el Sol acostant-se al costat oposat de la teva Venus aquesta setmana — el que mostres trobant-se amb el que gaudeixes, el que valores, encara sense arribar al punt exacte. Potser notes que el que avui et donen no encaixa del tot amb el que realment vols, i això val la pena notar-ho sense arreglar-ho. Potser dius que no a alguna cosa que sobre el paper semblava bona. Què t’estan oferint aquesta setmana que no acaba d’encaixar amb el teu gust?'

const SUN_VENUS_OPPOSITION_SEPARATING_CA =
  'L’ambient d’aquests dies encara porta alguna cosa de quan el Sol, com et mostres, es va posar davant la teva Venus, el que gaudeixes, el que valores, fa uns dies — aquella trobada ja va tenir el seu moment, cara a cara. Potser ara tens més clar el que realment t’agrada, encara que no hagis decidit res. Què et va deixar més clar aquell desajust sobre el que realment vols?'

const SUN_VENUS_FLOW_APPLYING_CA =
  'Alguna cosa en l’aire d’avui apunta a una calma entre el Sol i la teva Venus — el que mostres i el que gaudeixes, el que valores, no estan discutint per un cop. Potser notar la bellesa et surt sense esforç aquests dies, sense necessitar cap motiu. De vegades una cosa petita et crida l’atenció abans que sàpigues per què. Què t’ha cridat l’atenció darrerament que encara no has explicat a ningú?'

const SUN_VENUS_FLOW_SEPARATING_CA =
  'Alguna cosa en l’aire d’aquests últims dies apuntava a una calma entre el Sol i la teva Venus — aquella ratxa en què com et mostres i el que gaudeixes, el que valores, anaven de bracet ja ha quedat enrere. Alguna cosa que et va semblar bonica en aquells dies pot continuar sent certa, encara que ningú més s’hi fixés. De vegades era una cosa senzilla que normalment passaries de llarg. Què et va cridar l’atenció els últims dies que gairebé se t’escapa?'

const SUN_VENUS_CONJUNCTION_APPLYING_PT_BR =
  'O Sol se aproxima da sua Vênus nesta semana. O jeito como você se mostra pode começar a combinar com o que valoriza, antes do encontro exato. Há algo de que você gosta e gostaria de compartilhar nestes dias?'

const SUN_VENUS_CONJUNCTION_SEPARATING_PT_BR =
  'O Sol já passou pela sua Vênus. O encontro entre o jeito como você se mostra e o que valoriza ficou para trás. Você ainda se lembra de algo de que gostou naqueles dias?'

const SUN_VENUS_OPPOSITION_APPLYING_PT_BR =
  'O Sol se aproxima da oposição com a sua Vênus. O jeito como você se mostra pode contrastar com o que deseja, antes do ponto exato. Você percebeu alguma diferença entre essas duas coisas nesta semana?'

const SUN_VENUS_OPPOSITION_SEPARATING_PT_BR =
  'O Sol já passou pela oposição com a sua Vênus. O contraste entre o jeito como você se mostra e o que deseja pode estar diminuindo. Você reconhece alguma preferência com mais clareza agora?'

const SUN_VENUS_FLOW_APPLYING_PT_BR =
  'O Sol se aproxima de um ângulo fluido com a sua Vênus. Pode ficar mais fácil mostrar o que você aprecia, embora o aspecto ainda esteja se formando. Alguma coisa agradável chamou sua atenção nestes dias?'

const SUN_VENUS_FLOW_SEPARATING_PT_BR =
  'O Sol já passou por um ângulo fluido com a sua Vênus. O momento de maior facilidade para mostrar o que você aprecia ficou para trás. Você se lembra de algo simples de que gostou nos últimos dias?'

const TEMPLATE_BASE = {
  type: 'transit-aspect-to-natal' as const,
  windowClass: 'aspect' as const,
  weight: 0.6,
  cooldownDays: 14,
  transitPlanet: 'sun' as const,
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

export const transitAspectSunVenusConjunction: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-sun-venus-conjunction',
  aspect: 'conjunction',
  copy: buildPhasedCopy(
    SUN_VENUS_CONJUNCTION_APPLYING_EN,
    SUN_VENUS_CONJUNCTION_SEPARATING_EN,
    SUN_VENUS_CONJUNCTION_APPLYING_ES,
    SUN_VENUS_CONJUNCTION_SEPARATING_ES,
    SUN_VENUS_CONJUNCTION_APPLYING_CA,
    SUN_VENUS_CONJUNCTION_SEPARATING_CA,
    SUN_VENUS_CONJUNCTION_APPLYING_PT_BR,
    SUN_VENUS_CONJUNCTION_SEPARATING_PT_BR,
  ),
}

export const transitAspectSunVenusOpposition: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-sun-venus-opposition',
  aspect: 'opposition',
  copy: buildPhasedCopy(
    SUN_VENUS_OPPOSITION_APPLYING_EN,
    SUN_VENUS_OPPOSITION_SEPARATING_EN,
    SUN_VENUS_OPPOSITION_APPLYING_ES,
    SUN_VENUS_OPPOSITION_SEPARATING_ES,
    SUN_VENUS_OPPOSITION_APPLYING_CA,
    SUN_VENUS_OPPOSITION_SEPARATING_CA,
    SUN_VENUS_OPPOSITION_APPLYING_PT_BR,
    SUN_VENUS_OPPOSITION_SEPARATING_PT_BR,
  ),
}

export const transitAspectSunVenusSquare: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-sun-venus-square',
  aspect: 'square',
  copy: {},
}

export const transitAspectSunVenusSextile: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-sun-venus-sextile',
  aspect: 'sextile',
  copy: buildPhasedCopy(
    SUN_VENUS_FLOW_APPLYING_EN,
    SUN_VENUS_FLOW_SEPARATING_EN,
    SUN_VENUS_FLOW_APPLYING_ES,
    SUN_VENUS_FLOW_SEPARATING_ES,
    SUN_VENUS_FLOW_APPLYING_CA,
    SUN_VENUS_FLOW_SEPARATING_CA,
    SUN_VENUS_FLOW_APPLYING_PT_BR,
    SUN_VENUS_FLOW_SEPARATING_PT_BR,
  ),
}

export const transitAspectSunVenusTrine: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-sun-venus-trine',
  aspect: 'trine',
  copy: buildPhasedCopy(
    SUN_VENUS_FLOW_APPLYING_EN,
    SUN_VENUS_FLOW_SEPARATING_EN,
    SUN_VENUS_FLOW_APPLYING_ES,
    SUN_VENUS_FLOW_SEPARATING_ES,
    SUN_VENUS_FLOW_APPLYING_CA,
    SUN_VENUS_FLOW_SEPARATING_CA,
    SUN_VENUS_FLOW_APPLYING_PT_BR,
    SUN_VENUS_FLOW_SEPARATING_PT_BR,
  ),
}
