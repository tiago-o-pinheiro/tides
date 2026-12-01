import type { InnerPlanetInSignTemplate } from '../../types'

const M3_MERCURY_GEMINI_MINIMAL_EN =
  "With Mercury in Gemini affecting everyday conversations, your thoughts may move quickly. Has a brief exchange stayed with you this week?"

const M3_MERCURY_GEMINI_HALF_EN =
  "With Mercury in Gemini affecting everyday conversations, you may talk through several ideas at once. Is there one conversation you'd like to return to?"

const M6_MERCURY_VIRGO_MINIMAL_EN =
  "With Mercury in Virgo affecting daily routines, you may take extra care with words. Is there a message you'd like to read once more before sending?"

const M6_MERCURY_VIRGO_HALF_EN =
  "With Mercury in Virgo affecting daily routines, you may notice small gaps between what you meant and what you said. Is there something you'd like to explain more clearly?"

const TEMPLATE_BASE = {
  type: 'inner-planet-in-sign' as const,
  windowClass: 'cycle' as const,
  planet: 'mercury' as const,
  weight: 0.4,
  cooldownDays: 14,
}

const M3_MERCURY_GEMINI_MINIMAL_ES =
  'Esta semana puede que pases rápido de una idea a otra y necesites hablar para ordenarlas. ¿Hay alguna conversación que te ayude a pensar con más claridad?'

const M3_MERCURY_GEMINI_HALF_ES =
  'En ti, las ideas pueden llegar antes de que termines de explicar la anterior. Quizás te ayude elegir una y seguirla un poco más. ¿Hay algo que quieras pensar con calma esta semana?'

const M3_MERCURY_GEMINI_MINIMAL_CA =
  'El cel diu que els pensaments poden ramificar-se abans d’acabar una frase. Potser una idea a mig pensar et pesa tant com una idea sencera. A vegades alguna cosa que dius de passada es queda més temps del que esperaves. Què et volta pel cap aquesta setmana, sense trobar encara les paraules?'

const M3_MERCURY_GEMINI_HALF_CA =
  'El cel diu que el pensament pot anar més ràpid del que toca. La teva pròpia veu pot anar una mica més de pressa del que toca, per branques on abans es parava. Potser et sorprens a mitja frase, sense saber ben bé què anaves a dir. Quina de les converses lleugeres d’aquesta setmana es mereix que te la prenguis més seriosament del que sona?'

const M3_MERCURY_GEMINI_MINIMAL_PT_BR =
  "Nesta semana, talvez uma conversa leve leve você a outra ideia. Há alguma frase que ficou na sua cabeça?"

const M3_MERCURY_GEMINI_HALF_PT_BR =
  "Nesta semana, seus pensamentos podem mudar de direção rapidamente. Há alguma conversa que queira retomar com mais atenção?"

export const mercuryInGemini: InnerPlanetInSignTemplate = {
  ...TEMPLATE_BASE,
  id: 'inner-planet-mercury-in-gemini',
  sign: 'gemini',
  copy: {
    full: { default: { en: M3_MERCURY_GEMINI_MINIMAL_EN, es: M3_MERCURY_GEMINI_MINIMAL_ES, 'pt-br': M3_MERCURY_GEMINI_MINIMAL_PT_BR } },

  },
}

const M6_MERCURY_VIRGO_MINIMAL_ES =
  'Esta semana puede que prestes más atención a las palabras exactas y revises lo que vas a decir. ¿Hay algún mensaje que prefieras releer antes de enviarlo?'

const M6_MERCURY_VIRGO_HALF_ES =
  'En ti, pensar puede requerir más detalle de lo habitual. Quizás notes una diferencia entre lo que querías decir y lo que has dicho. ¿Hay alguna idea que quieras explicar mejor esta semana?'

const M6_MERCURY_VIRGO_MINIMAL_CA =
  'El cel diu que triar les paraules pot costar una mica més aquests dies. Potser busques la paraula exacta en lloc de la primera que et ve. A vegades una frase es queda sense enviar mentre la rellegeixes una vegada més. Quina cosa petita portes gairebé anomenant aquesta setmana, esperant la paraula justa?'

const M6_MERCURY_VIRGO_HALF_CA =
  'El cel diu que el pensament pot tornar-se especialment curós aquests dies. El teu propi pensament pot tornar-se més curós, menys dispers del que sol ser. A vegades notes quan volies dir una cosa i en dius una altra. Què et demana aquesta setmana que parlis més a poc a poc?'

const M6_MERCURY_VIRGO_MINIMAL_PT_BR =
  "Nesta semana, talvez você procure as palavras certas antes de falar. Há algo pequeno que queira dizer com clareza?"

const M6_MERCURY_VIRGO_HALF_PT_BR =
  "Nesta semana, você pode notar detalhes na forma como pensa e fala. O que merece uma explicação mais cuidadosa?"

export const mercuryInVirgo: InnerPlanetInSignTemplate = {
  ...TEMPLATE_BASE,
  id: 'inner-planet-mercury-in-virgo',
  sign: 'virgo',
  copy: {
    full: { default: { en: M6_MERCURY_VIRGO_MINIMAL_EN, es: M6_MERCURY_VIRGO_MINIMAL_ES, 'pt-br': M6_MERCURY_VIRGO_MINIMAL_PT_BR } },

  },
}

const MERCURY_IN_ARIES_EN =
  "With Mercury in Aries, words may come before you've thought them through. Have you said anything quickly this week that you'd like to revisit?"

const MERCURY_IN_TAURUS_EN =
  "With Mercury in Taurus, you may take more time before speaking. Is there something you'd like to say once you're ready?"

const MERCURY_IN_CANCER_EN =
  "With Mercury in Cancer, feelings may come through in everyday conversation. Has a brief exchange meant more to you than expected?"

const MERCURY_IN_LEO_EN =
  "With Mercury in Leo, you may want your words to be heard. Is there something important you'd like to say clearly this week?"

const MERCURY_IN_LIBRA_EN =
  "With Mercury in Libra, you may consider another person's view before replying. Is there a conversation where careful wording could help?"

const MERCURY_IN_SCORPIO_EN =
  "With Mercury in Scorpio, you may choose what to share and what to keep private. Is there something you want more time to think through?"

const MERCURY_IN_SAGITTARIUS_EN =
  "With Mercury in Sagittarius, you may want to explain the bigger idea before the details. Is there a story you'd like to tell in full?"

const MERCURY_IN_CAPRICORN_EN =
  "With Mercury in Capricorn, you may prefer brief, practical words. Is there something you could say more simply?"

const MERCURY_IN_AQUARIUS_EN =
  "With Mercury in Aquarius, stepping back may help you notice a pattern in a conversation. Have you seen an idea repeat lately?"

const MERCURY_IN_PISCES_EN =
  "With Mercury in Pisces, you may know what you mean before you find the words. Is there an idea you'd like to give more time?"

const MERCURY_IN_ARIES_ES =
  'Esta semana puede que digas lo que piensas con rapidez. Quizás entiendas después por qué algo te importaba. ¿Has dicho algo que te haya sorprendido?'

const MERCURY_IN_TAURUS_ES =
  'Esta semana puede que necesites más tiempo para elegir las palabras. Quizás prefieras responder después de pensar. ¿Hay algo que quieras decir sin prisas?'

const MERCURY_IN_CANCER_ES =
  'Esta semana puede que tus palabras reflejen más de lo habitual lo que sientes. Una conversación breve podría afectarte más de lo esperado. ¿Hay algo que te gustaría explicar con cuidado?'

const MERCURY_IN_LEO_ES =
  'Esta semana puede que hables con más seguridad y te apetezca que te escuchen. ¿Hay alguna idea que quieras expresar ante los demás?'

const MERCURY_IN_LIBRA_ES =
  'Esta semana puede que elijas tus palabras pensando en cómo las recibirá otra persona. Quizás busques una forma de decirlas que tenga en cuenta a la otra persona. ¿Hay alguna conversación en la que quieras encontrar un acuerdo?'

const MERCURY_IN_SCORPIO_ES =
  'Esta semana puede que prefieras decir menos hasta entender mejor lo que piensas. Quizás haya un detalle que aún no quieras compartir. ¿Hay algo que necesites pensar por tu cuenta?'

const MERCURY_IN_SAGITTARIUS_ES =
  'Esta semana puede que quieras explicar el sentido de una idea antes de entrar en los detalles. ¿Hay algo que te apetezca contar desde una perspectiva más amplia?'

const MERCURY_IN_CAPRICORN_ES =
  'Esta semana puede que prefieras hablar de forma breve y concreta. Quizás releas una respuesta y quites lo que sobra. ¿Hay algo que puedas decir con menos palabras?'

const MERCURY_IN_AQUARIUS_ES =
  'Esta semana puede que observes una conversación con cierta distancia y reconozcas un patrón. ¿Has visto alguna idea repetirse últimamente?'

const MERCURY_IN_PISCES_ES =
  'Esta semana puede que sepas lo que quieres expresar, pero tardes en encontrar las palabras. ¿Hay alguna idea a la que quieras dar más tiempo?'

const MERCURY_IN_ARIES_CA =
  'El cel diu que les paraules poden sortir més ràpid del que es pensen. Potser dius el que penses abans d’acabar-ho de pensar. A vegades t’escoltes a mitja frase, ja més enllà d’on normalment et pararies. Què has dit aquesta setmana sense aturar-te a pensar per què?'

const MERCURY_IN_TAURUS_CA =
  'El cel diu que les paraules poden prendre’s el seu temps per arribar. Potser trigues més a respondre, deixant que la resposta reposi abans de deixar-la anar. A vegades prefereixes deixar una frase a mitges abans de dir-la sense estar a punt. Què portes esperant per dir fins que ho sentis del tot teu, aquesta setmana?'

const MERCURY_IN_CANCER_CA =
  'El cel diu que pot colar-se una mica més de sentiment en les paraules. Potser dius més del que volies dir, o vols dir més del que dius. A vegades una xerrada petita pesa més del que esperaves, com si arribés més lluny del que toca. Què t’ha semblat més que una simple xerrada aquesta setmana?'

const MERCURY_IN_LEO_CA =
  'El cel diu que les paraules poden demanar que les escoltin, no només que les entenguin. Potser parles amb una mica més de pes del que toca aquests dies. A vegades el que dius sense pensar-hi arriba amb més presència, com si tota la sala escoltés. Què has estat intentant dir aquesta setmana, amb tot el cos al darrere?'

const MERCURY_IN_LIBRA_CA =
  'El cel diu que les frases poden sospesar-se abans de dir-les en veu alta. Potser suavitzes una paraula, o en tries una altra, quan notes qui t’escolta. A vegades trobes una frase més amable que la primera que se t’havia acudit. Què has estat suavitzant aquesta setmana, abans de dir-ho?'

const MERCURY_IN_SCORPIO_CA =
  'El cel diu que dir menys pot voler dir més aquests dies. Potser et deixes un detall fora a propòsit, més d’una vegada darrerament. A vegades et guardes una part de la història, deixant que la resta parli per si sola. Què t’has estat guardant per a tu aquesta setmana, a propòsit?'

const MERCURY_IN_SAGITTARIUS_CA =
  'El cel diu que el panorama complet pot arribar abans que el detall en si. Potser expliques tota la història abans de mencionar la dada concreta que algú et demanava. A vegades comences tres capítols enrere, fent voltes fins arribar al punt en lloc d’anar-hi directe. Quina història has estat mirant d’explicar sencera aquesta setmana, sense retallar-la?'

const MERCURY_IN_CAPRICORN_CA =
  'El cel diu que menys paraules poden bastar aquests dies. Potser retalles una frase fins a la part que realment serveix per a alguna cosa. A vegades esborres mitja resposta abans d’enviar-la, i et quedes només amb la frase que importa. Què has estat explicant amb més paraules de les que calien, aquesta setmana?'

const MERCURY_IN_AQUARIUS_CA =
  'El cel diu que el patró d’alguna cosa pot veure’s abans que el detall. Potser respons des d’una mica de distància, dient alguna cosa diferent del que la conversa esperava. A vegades notes la forma d’una conversa abans de notar de què tractava realment. Què has estat veient més clar aquesta setmana, des d’un pas enrere?'

const MERCURY_IN_PISCES_CA =
  'El cel diu que pot obrir-se una distància entre la paraula exacta i el que intentes dir. Potser intueixes el que intentes dir abans d’aconseguir dir-ho del tot. A vegades busques una paraula, notes que no encaixa del tot, i en busques una altra. Què has estat intuint aquesta setmana, que les paraules encara no han arribat a agafar?'

const MERCURY_IN_ARIES_PT_BR =
  "Nesta semana, talvez você fale antes de ter pensado em tudo. Há algo que queira rever depois de dizer?"

const MERCURY_IN_TAURUS_PT_BR =
  "Nesta semana, talvez você leve mais tempo para responder. Há alguma conversa que prefere esperar?"

const MERCURY_IN_CANCER_PT_BR =
  "Nesta semana, o que você sente pode influenciar suas palavras. Qual conversa teve mais peso do que esperava?"

const MERCURY_IN_LEO_PT_BR =
  "Nesta semana, talvez você queira que suas palavras sejam ouvidas. O que gostaria de dizer com clareza?"

const MERCURY_IN_LIBRA_PT_BR =
  "Nesta semana, talvez você considere a reação dos outros ao escolher as palavras. Há algo que prefere dizer de outro jeito?"

const MERCURY_IN_SCORPIO_PT_BR =
  "Nesta semana, talvez você guarde parte do que pensa. Há algum detalhe que prefere manter só para si?"

const MERCURY_IN_SAGITTARIUS_PT_BR =
  "Nesta semana, talvez você queira explicar o contexto inteiro antes de chegar ao ponto. Qual ideia merece mais espaço?"

const MERCURY_IN_CAPRICORN_PT_BR =
  "Nesta semana, talvez você prefira uma resposta breve e prática. O que dá para dizer de forma mais simples?"

const MERCURY_IN_AQUARIUS_PT_BR =
  "Nesta semana, talvez você perceba um padrão numa conversa antes de entender os detalhes. O que nota ao tomar distância?"

const MERCURY_IN_PISCES_PT_BR =
  "Nesta semana, talvez você sinta algo que ainda não consegue explicar bem. Há alguma palavra que se aproxima?"

export const mercuryInAries: InnerPlanetInSignTemplate = {
  ...TEMPLATE_BASE,
  id: 'inner-planet-mercury-in-aries',
  sign: 'aries',
  copy: {
    full: { default: { en: MERCURY_IN_ARIES_EN, es: MERCURY_IN_ARIES_ES, 'pt-br': MERCURY_IN_ARIES_PT_BR } },

  },
}

export const mercuryInTaurus: InnerPlanetInSignTemplate = {
  ...TEMPLATE_BASE,
  id: 'inner-planet-mercury-in-taurus',
  sign: 'taurus',
  copy: {
    full: { default: { en: MERCURY_IN_TAURUS_EN, es: MERCURY_IN_TAURUS_ES, 'pt-br': MERCURY_IN_TAURUS_PT_BR } },

  },
}

export const mercuryInCancer: InnerPlanetInSignTemplate = {
  ...TEMPLATE_BASE,
  id: 'inner-planet-mercury-in-cancer',
  sign: 'cancer',
  copy: {
    full: { default: { en: MERCURY_IN_CANCER_EN, es: MERCURY_IN_CANCER_ES, 'pt-br': MERCURY_IN_CANCER_PT_BR } },

  },
}

export const mercuryInLeo: InnerPlanetInSignTemplate = {
  ...TEMPLATE_BASE,
  id: 'inner-planet-mercury-in-leo',
  sign: 'leo',
  copy: {
    full: { default: { en: MERCURY_IN_LEO_EN, es: MERCURY_IN_LEO_ES, 'pt-br': MERCURY_IN_LEO_PT_BR } },

  },
}

export const mercuryInLibra: InnerPlanetInSignTemplate = {
  ...TEMPLATE_BASE,
  id: 'inner-planet-mercury-in-libra',
  sign: 'libra',
  copy: {
    full: { default: { en: MERCURY_IN_LIBRA_EN, es: MERCURY_IN_LIBRA_ES, 'pt-br': MERCURY_IN_LIBRA_PT_BR } },

  },
}

export const mercuryInScorpio: InnerPlanetInSignTemplate = {
  ...TEMPLATE_BASE,
  id: 'inner-planet-mercury-in-scorpio',
  sign: 'scorpio',
  copy: {
    full: { default: { en: MERCURY_IN_SCORPIO_EN, es: MERCURY_IN_SCORPIO_ES, 'pt-br': MERCURY_IN_SCORPIO_PT_BR } },

  },
}

export const mercuryInSagittarius: InnerPlanetInSignTemplate = {
  ...TEMPLATE_BASE,
  id: 'inner-planet-mercury-in-sagittarius',
  sign: 'sagittarius',
  copy: {
    full: { default: { en: MERCURY_IN_SAGITTARIUS_EN, es: MERCURY_IN_SAGITTARIUS_ES, 'pt-br': MERCURY_IN_SAGITTARIUS_PT_BR } },

  },
}

export const mercuryInCapricorn: InnerPlanetInSignTemplate = {
  ...TEMPLATE_BASE,
  id: 'inner-planet-mercury-in-capricorn',
  sign: 'capricorn',
  copy: {
    full: { default: { en: MERCURY_IN_CAPRICORN_EN, es: MERCURY_IN_CAPRICORN_ES, 'pt-br': MERCURY_IN_CAPRICORN_PT_BR } },

  },
}

export const mercuryInAquarius: InnerPlanetInSignTemplate = {
  ...TEMPLATE_BASE,
  id: 'inner-planet-mercury-in-aquarius',
  sign: 'aquarius',
  copy: {
    full: { default: { en: MERCURY_IN_AQUARIUS_EN, es: MERCURY_IN_AQUARIUS_ES, 'pt-br': MERCURY_IN_AQUARIUS_PT_BR } },

  },
}

export const mercuryInPisces: InnerPlanetInSignTemplate = {
  ...TEMPLATE_BASE,
  id: 'inner-planet-mercury-in-pisces',
  sign: 'pisces',
  copy: {
    full: { default: { en: MERCURY_IN_PISCES_EN, es: MERCURY_IN_PISCES_ES, 'pt-br': MERCURY_IN_PISCES_PT_BR } },

  },
  captionLine: {
    'pt-br': "Nesta semana, talvez você sinta algo que ainda não consegue explicar bem.",
  },
}
