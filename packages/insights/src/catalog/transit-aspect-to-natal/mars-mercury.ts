import type { TransitAspectToNatalTemplate } from '../../types'

const MARS_MERCURY_CONJUNCTION_APPLYING_EN =
  "Mars is approaching your Mercury. Your urge to act and your way of thinking may come together. Is there something you want to say more clearly this week?"

const MARS_MERCURY_CONJUNCTION_SEPARATING_EN =
  "Mars has passed your Mercury. You may still be thinking about something you said when you felt ready to act. What has stayed with you?"

const MARS_MERCURY_OPPOSITION_APPLYING_EN =
  "Mars is approaching an opposition to your Mercury. Your urge to act may meet a different opinion, especially in conversation. Is there a reply you want to give more thought?"

const MARS_MERCURY_OPPOSITION_SEPARATING_EN =
  "Mars has passed an opposition to your Mercury. A difference between what you wanted to do and what someone else said may be easing. Is a recent conversation clearer now?"

const MARS_MERCURY_TENSION_APPLYING_EN =
  "Mars is approaching a tense angle with your Mercury. You may want to act before you have found the right words, and that tension may grow. Have you felt an urge to answer quickly?"

const MARS_MERCURY_TENSION_SEPARATING_EN =
  "Mars has passed a tense angle with your Mercury. Any strain between action and words may be easing. Is there something you would say differently now?"

const MARS_MERCURY_FLOW_APPLYING_EN =
  "Mars is approaching an easy angle with your Mercury. It may become easier to turn an idea into words or action. What would you like to express this week?"

const MARS_MERCURY_FLOW_SEPARATING_EN =
  "Mars has passed an easy angle with your Mercury. A recent conversation may have felt simpler than usual. Is there one you still think about?"

const MARS_MERCURY_CONJUNCTION_APPLYING_ES =
  'Marte se acerca a tu Mercurio, y tu impulso para actuar puede unirse a tu forma de pensar y hablar. Quizá te resulte más fácil decir algo de manera directa, aunque el encuentro aún no sea exacto. ¿Hay algo que quieras expresar esta semana?'

const MARS_MERCURY_CONJUNCTION_SEPARATING_ES =
  'Marte ya pasó por tu Mercurio, y el encuentro entre tu impulso y tu forma de hablar quedó atrás. Puede que sigas pensando en algo que dijiste o estuviste a punto de decir. ¿Hay alguna conversación reciente que quieras recordar?'

const MARS_MERCURY_OPPOSITION_APPLYING_ES =
  'Marte se acerca al punto opuesto a tu Mercurio, y tu impulso puede encontrarse con la forma de pensar de otra persona. Quizá tengas ganas de responder con rapidez en una conversación. ¿Hay algún desacuerdo que te preocupe hoy?'

const MARS_MERCURY_OPPOSITION_SEPARATING_ES =
  'Marte ya pasó el punto opuesto a tu Mercurio, y el posible choque entre tu impulso y las palabras de otra persona puede estar bajando. Quizá sigas pensando en una conversación reciente. ¿Te ayudó a entender algo ese intercambio?'

const MARS_MERCURY_TENSION_APPLYING_ES =
  'Marte se acerca a una cuadratura con tu Mercurio, y tus ganas de actuar pueden chocar con tu manera de pensar y hablar. Puede que quieras responder antes de tener claro qué decir. ¿Has notado esa tensión esta semana?'

const MARS_MERCURY_TENSION_SEPARATING_ES =
  'Marte ya pasó la cuadratura con tu Mercurio, y la tensión entre tu impulso y tus palabras puede estar bajando. Quizá todavía estés pensando en algo que dijiste hace unos días. ¿Lo expresarías de otra manera ahora?'

const MARS_MERCURY_FLOW_APPLYING_ES =
  'Marte se acerca a un ángulo fluido con tu Mercurio, y tu impulso puede encajar con tu manera de pensar y hablar. Quizá te resulte más fácil expresar una idea, aunque el aspecto aún se esté formando. ¿Hay algo que te apetezca decir esta semana?'

const MARS_MERCURY_FLOW_SEPARATING_ES =
  'Marte ya pasó un ángulo fluido con tu Mercurio, y el momento de mayor facilidad entre tu impulso y tus palabras quedó atrás. Puede que aún recuerdes algo que dijiste con claridad. ¿Hubo alguna conversación reciente que te resultara más sencilla?'

const MARS_MERCURY_CONJUNCTION_APPLYING_CA =
  'L’ambient d’aquests dies porta més força darrere del que dius. Mart s’està acostant al teu Mercuri — el teu impuls, com empenys endavant, i les paraules, la teva manera de pensar, poden estar fonent-se en una sola veu, directa i sense embuts. Potser sents la mandíbula una mica tensa abans d’acabar la frase. Què estàs assajant per dir aquesta setmana, abans que hi hagi ningú a qui dir-ho?'

const MARS_MERCURY_CONJUNCTION_SEPARATING_CA =
  'L’ambient d’aquests dies porta l’última escalfor d’alguna cosa ja dita. Mart acaba de creuar el teu Mercuri — la fusió entre el teu impuls, com empenys endavant, i les paraules, la teva manera de pensar, ja ha tingut el seu punt més fort. Potser encara repeteixes alguna cosa que vas dir, o gairebé vas dir, l’últim dia o dos. Què vas dir aquesta setmana que va sortir amb més força de la que esperaves?'

const MARS_MERCURY_OPPOSITION_APPLYING_CA =
  'L’ambient d’aquests dies porta un debat que se t’acosta. Mart s’està acostant al punt oposat del teu Mercuri — aquest cop el teu impuls, com empenys endavant, pot estar xocant de front amb les paraules d’algú altre, la seva manera de pensar. Potser et trobes preparant-te per a un debat abans que ningú hagi dit res encara. Quina discussió sents que s’acosta avui, abans fins i tot que comenci?'

const MARS_MERCURY_OPPOSITION_SEPARATING_CA =
  'L’ambient d’aquests dies porta l’assentament d’un debat que ja ha passat. Mart acaba de creuar el punt oposat del teu Mercuri — el teu impuls, com empenys endavant, ja va xocar de front amb les paraules d’algú altre, la seva manera de pensar. Potser encara en sents un rastre en com de curós et mostres avui. Què et va deixar clar aquell encreuament, sense que hi haguessis d’afegir res?'

const MARS_MERCURY_TENSION_APPLYING_CA =
  'El cel diu que el teu cos pot estar a punt per parlar abans que la teva ment acabi de pensar-ho. Mart s’està acostant a una quadratura amb el teu Mercuri. El teu impuls, com empenys endavant, i les paraules, la teva manera de pensar, poden estar estirant cadascun cap al seu costat aquesta setmana. Potser ho notes primer com a tensió a la mandíbula. Què empeny el teu cos per dir aquesta setmana que la teva ment encara no té clar?'

const MARS_MERCURY_TENSION_SEPARATING_CA =
  'El silenci d’aquests dies sembla guardar l’últim frec entre el teu impuls, com empenys endavant, i les paraules, la teva manera de pensar. Mart acaba de passar la quadratura amb el teu Mercuri. No cal que endrecis el que vas dir, o gairebé vas dir, l’últim dia o dos — potser encara ho notes una mica a la mandíbula. Què t’ha deixat clar aquest frec sobre com parles aquesta setmana, allò que els dies tranquils amaguen?'

const MARS_MERCURY_FLOW_APPLYING_CA =
  'Alguna cosa en l’aire d’avui apunta a les paraules justes. Mart s’està acostant a un angle fàcil amb el teu Mercuri — el teu impuls, com empenys endavant, i les paraules, la teva manera de pensar, poden anar plegats aquesta setmana. Potser les paraules justes et arriben sense esforç, amb el pes exacte. Què sents a punt per dir aquesta setmana, allò que portes guardant en silenci?'

const MARS_MERCURY_FLOW_SEPARATING_CA =
  'Alguna cosa en l’aire d’avui apunta al que acaba d’assentar-se en calma. Mart acaba de passar l’angle fàcil amb el teu Mercuri — la calma entre el teu impuls, com empenys endavant, i les paraules, la teva manera de pensar, es va assentant ara. Potser alguna cosa que vas dir els últims dies encara et sona certa, sense necessitat de revisar-la. Què vas dir aquesta setmana que no va necessitar una segona versió?'

const MARS_MERCURY_CONJUNCTION_APPLYING_PT_BR =
  'Marte se aproxima do seu Mercúrio. Sua vontade de agir pode se juntar ao seu jeito de pensar e falar, antes do encontro exato. Há algo que você gostaria de dizer com mais clareza nesta semana?'

const MARS_MERCURY_CONJUNCTION_SEPARATING_PT_BR =
  'Marte já passou pelo seu Mercúrio. O encontro entre sua vontade de agir e seu jeito de falar ficou para trás. Você ainda pensa em algo que disse nos últimos dias?'

const MARS_MERCURY_OPPOSITION_APPLYING_PT_BR =
  'Marte se aproxima da oposição com o seu Mercúrio. Sua vontade de agir pode encontrar uma opinião diferente, antes do ponto exato. Há alguma conversa em que você está com vontade de responder depressa?'

const MARS_MERCURY_OPPOSITION_SEPARATING_PT_BR =
  'Marte já passou pela oposição com o seu Mercúrio. Um possível contraste entre sua vontade de agir e as palavras de outra pessoa pode estar diminuindo. Alguma conversa recente ficou mais clara para você?'

const MARS_MERCURY_TENSION_APPLYING_PT_BR =
  'Marte se aproxima de uma quadratura com o seu Mercúrio. Sua vontade de agir pode entrar em conflito com o que pensa e diz, e essa tensão ainda pode crescer. Você percebeu vontade de responder antes de escolher as palavras?'

const MARS_MERCURY_TENSION_SEPARATING_PT_BR =
  'Marte já passou pela quadratura com o seu Mercúrio. A tensão entre sua vontade de agir e suas palavras pode estar diminuindo. Há algo que você disse há poucos dias e hoje diria de outro jeito?'

const MARS_MERCURY_FLOW_APPLYING_PT_BR =
  'Marte se aproxima de um ângulo fluido com o seu Mercúrio. Pode ficar mais fácil transformar uma ideia em palavras e ação, embora o aspecto ainda esteja se formando. Há algo que você quer expressar nesta semana?'

const MARS_MERCURY_FLOW_SEPARATING_PT_BR =
  'Marte já passou por um ângulo fluido com o seu Mercúrio. A maior facilidade entre o que você pensou, disse e fez ficou para trás. Você se lembra de alguma conversa que foi mais simples nos últimos dias?'

const TEMPLATE_BASE = {
  type: 'transit-aspect-to-natal' as const,
  windowClass: 'aspect' as const,
  weight: 0.6,
  cooldownDays: 14,
  transitPlanet: 'mars' as const,
  natalTarget: 'mercury' as const,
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

export const transitAspectMarsMercuryConjunction: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-mars-mercury-conjunction',
  aspect: 'conjunction',
  copy: buildPhasedCopy(
    MARS_MERCURY_CONJUNCTION_APPLYING_EN,
    MARS_MERCURY_CONJUNCTION_SEPARATING_EN,
    MARS_MERCURY_CONJUNCTION_APPLYING_ES,
    MARS_MERCURY_CONJUNCTION_SEPARATING_ES,
    MARS_MERCURY_CONJUNCTION_APPLYING_CA,
    MARS_MERCURY_CONJUNCTION_SEPARATING_CA,
    MARS_MERCURY_CONJUNCTION_APPLYING_PT_BR,
    MARS_MERCURY_CONJUNCTION_SEPARATING_PT_BR,
  ),
}

export const transitAspectMarsMercuryOpposition: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-mars-mercury-opposition',
  aspect: 'opposition',
  copy: buildPhasedCopy(
    MARS_MERCURY_OPPOSITION_APPLYING_EN,
    MARS_MERCURY_OPPOSITION_SEPARATING_EN,
    MARS_MERCURY_OPPOSITION_APPLYING_ES,
    MARS_MERCURY_OPPOSITION_SEPARATING_ES,
    MARS_MERCURY_OPPOSITION_APPLYING_CA,
    MARS_MERCURY_OPPOSITION_SEPARATING_CA,
    MARS_MERCURY_OPPOSITION_APPLYING_PT_BR,
    MARS_MERCURY_OPPOSITION_SEPARATING_PT_BR,
  ),
}

export const transitAspectMarsMercurySquare: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-mars-mercury-square',
  aspect: 'square',
  copy: buildPhasedCopy(
    MARS_MERCURY_TENSION_APPLYING_EN,
    MARS_MERCURY_TENSION_SEPARATING_EN,
    MARS_MERCURY_TENSION_APPLYING_ES,
    MARS_MERCURY_TENSION_SEPARATING_ES,
    MARS_MERCURY_TENSION_APPLYING_CA,
    MARS_MERCURY_TENSION_SEPARATING_CA,
    MARS_MERCURY_TENSION_APPLYING_PT_BR,
    MARS_MERCURY_TENSION_SEPARATING_PT_BR,
  ),
}

export const transitAspectMarsMercurySextile: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-mars-mercury-sextile',
  aspect: 'sextile',
  copy: buildPhasedCopy(
    MARS_MERCURY_FLOW_APPLYING_EN,
    MARS_MERCURY_FLOW_SEPARATING_EN,
    MARS_MERCURY_FLOW_APPLYING_ES,
    MARS_MERCURY_FLOW_SEPARATING_ES,
    MARS_MERCURY_FLOW_APPLYING_CA,
    MARS_MERCURY_FLOW_SEPARATING_CA,
    MARS_MERCURY_FLOW_APPLYING_PT_BR,
    MARS_MERCURY_FLOW_SEPARATING_PT_BR,
  ),
}

export const transitAspectMarsMercuryTrine: TransitAspectToNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'transit-aspect-mars-mercury-trine',
  aspect: 'trine',
  copy: buildPhasedCopy(
    MARS_MERCURY_FLOW_APPLYING_EN,
    MARS_MERCURY_FLOW_SEPARATING_EN,
    MARS_MERCURY_FLOW_APPLYING_ES,
    MARS_MERCURY_FLOW_SEPARATING_ES,
    MARS_MERCURY_FLOW_APPLYING_CA,
    MARS_MERCURY_FLOW_SEPARATING_CA,
    MARS_MERCURY_FLOW_APPLYING_PT_BR,
    MARS_MERCURY_FLOW_SEPARATING_PT_BR,
  ),
}
