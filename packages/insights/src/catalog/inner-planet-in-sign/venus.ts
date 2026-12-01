import type { InnerPlanetInSignTemplate } from '../../types'

const V2_VENUS_TAURUS_MINIMAL_EN =
  "With Venus in Taurus affecting your resources, a simple pleasure may matter more than a big plan. What would you like to enjoy at your own pace?"

const V2_VENUS_TAURUS_HALF_EN =
  "With Venus in Taurus affecting your resources, you may value comfort and what you already have. Is there something familiar you'd like more time to enjoy?"

const V7_VENUS_LIBRA_MINIMAL_EN =
  "With Venus in Libra affecting close relationships, someone's company may feel especially good. Who would you like to spend time with this week?"

const V7_VENUS_LIBRA_HALF_EN =
  "With Venus in Libra affecting close relationships, shared plans may appeal more than solo ones. Is there something you'd like to enjoy together?"

const V8_VENUS_SCORPIO_MINIMAL_EN =
  "With Venus in Scorpio affecting trust and intimacy, a private wish may be on your mind. Is there something you'd like to understand about it?"

const V8_VENUS_SCORPIO_HALF_EN =
  "With Venus in Scorpio affecting trust and intimacy, you may look more closely at what you want from a close relationship. Is there something you'd like to discuss?"

const V12_VENUS_PISCES_MINIMAL_EN =
  "With Venus in Pisces affecting your private life, a quiet moment may move you. Has something small felt meaningful lately?"

const V12_VENUS_PISCES_HALF_EN =
  "With Venus in Pisces affecting your private life, you may want space to understand a feeling or desire. Is there something you'd rather explore alone first?"

const V2_VENUS_TAURUS_MINIMAL_ES =
  'Estos días puede que disfrutes más de las cosas sencillas cuando te tomas tu tiempo. Quizás una comida o un momento tranquilo te siente especialmente bien. ¿Hay algo que te apetezca disfrutar sin prisas?'

const V2_VENUS_TAURUS_HALF_ES =
  'En ti, el deseo de ir despacio puede sentirse especialmente importante. Quizás prefieras un momento tranquilo a un plan lleno de actividades. ¿Hay algo que quieras disfrutar a tu ritmo?'

const V7_VENUS_LIBRA_MINIMAL_ES =
  'Estos días puede que disfrutes más de lo que compartes con otras personas. Una conversación o una comida en compañía podría gustarte especialmente. ¿Hay alguien con quien te apetezca pasar tiempo?'

const V7_VENUS_LIBRA_HALF_ES =
  'En ti, lo que valoras puede estar más ligado a tus relaciones cercanas. Quizás te apetezcan los planes compartidos. ¿Hay alguien con quien quieras recuperar un momento de calma?'

const V8_VENUS_SCORPIO_MINIMAL_ES =
  'Estos días puede que te interesen pocas cosas, pero con más intensidad. Quizás algo te atraiga sin que sepas todavía por qué. ¿Hay algo que te gustaría conocer mejor?'

const V8_VENUS_SCORPIO_HALF_ES =
  'En ti, el deseo puede centrarse en algo que te importa mucho, aunque aún no sepas nombrarlo. ¿Hay algo que quieras comprender mejor antes de hablar de ello?'

const V12_VENUS_PISCES_MINIMAL_ES =
  'Estos días quizás disfrutes más de la música o la luz que de un objeto. ¿Hay algún momento que te haya conmovido sin esperarlo?'

const V12_VENUS_PISCES_HALF_ES =
  'En ti, lo que deseas puede ser difícil de definir ahora mismo. Quizás un lugar o una canción te ayude a entenderlo. ¿Has notado algo que te atraiga sin saber bien por qué?'

const V2_VENUS_TAURUS_MINIMAL_CA =
  'L’ambient d’aquests dies porta un voler que s’ha anat alentint a poc a poc. Potser et ve de gust anar més a poc a poc amb alguna cosa senzilla, en lloc de passar de pressa pel dia. L’escalfor d’una tassa entre les mans et pot importar avui més que acabar la llista de tasques. T’ha demanat alguna cosa que anessis més a poc a poc aquesta setmana, en lloc de deixar-la passar de pressa?'

const V2_VENUS_TAURUS_HALF_CA =
  'L’ambient d’aquests dies porta un voler que s’ha anat alentint a poc a poc. A la teva pròpia carta, aquest alentiment pot anar més endins, més a prop del cos. Una hora tranquil·la i sense pressa et pot pesar més ara mateix que un pla gran. Hi ha alguna cosa que fa temps que vols gaudir al teu propi ritme aquesta setmana, en lloc del de l’agenda?'

const V7_VENUS_LIBRA_MINIMAL_CA =
  'L’ambient d’aquests dies porta un voler que es torna més relacional, atent a l’altra banda d’un intercanvi. Potser la bellesa t’arriba menys com una cosa que trobes i més com una cosa que encaixa amb el que té al voltant. Un àpat compartit et pot pesar avui més que menjar sol. Qui fa temps que vols tenir a prop aquesta setmana, encara que sigui en silenci?'

const V7_VENUS_LIBRA_HALF_CA =
  'L’ambient d’aquests dies porta un voler que es torna més relacional, atent a l’altra banda d’un intercanvi. A la teva pròpia carta, aquest gir pot acostar-se més al que realment valores. Potser aquesta setmana et venen més de gust els plans compartits que els solitaris. Hi ha alguna calma, amb algú proper, que fa temps que vols tornar a sentir?'

const V8_VENUS_SCORPIO_MINIMAL_CA =
  'L’ambient d’aquests dies porta un voler que s’estreny i va més endins. Potser et trobes desitjant menys coses, però desitjant-les més. Alguna cosa avui et pot cridar l’atenció sense que sàpigues explicar ben bé per què. Què t’estira en silenci aquests dies, d’una manera que no saps anomenar?'

const V8_VENUS_SCORPIO_HALF_CA =
  'L’ambient d’aquests dies porta un voler que s’estreny i va més endins. A la teva pròpia carta, aquesta fondària pot buscar alguna cosa concreta, sense tenir-ne encara un nom. Potser notes que fa una estona que voltes al voltant d’alguna cosa, encara abans de saber anomenar-la. Què et demana el teu voler aquesta setmana, per sota de la resposta fàcil?'

const V12_VENUS_PISCES_MINIMAL_CA =
  'L’ambient d’aquests dies porta un voler que perd part de la seva forma definida. Potser el plaer t’arriba menys pels objectes i més pel que se sent al voltant. La manera com la llum es mou per una habitació et pot commoure avui més que qualsevol cosa que hi hagi dins. Què t’ha estat tocant darrerament que no té una forma clara?'

const V12_VENUS_PISCES_HALF_CA =
  'L’ambient d’aquests dies porta un voler que perd part de la seva forma definida. A la teva pròpia carta, aquesta manca de forma pot anar més enllà de qualsevol objecte concret, més a prop de l’ambient que de la cosa en si. Potser una llum o una cançó t’acosta més al que vols que l’objecte mateix. Cap a on ha anat el teu desig aquesta setmana, més enllà del que sabries anomenar?'

const V2_VENUS_TAURUS_MINIMAL_PT_BR =
  "Nesta semana, talvez você queira aproveitar as coisas simples sem pressa. Qual momento gostaria de prolongar?"

const V2_VENUS_TAURUS_HALF_PT_BR =
  "Nesta semana, o prazer de ir no seu ritmo pode importar mais para você. O que gostaria de aproveitar com calma?"

const V7_VENUS_LIBRA_MINIMAL_PT_BR =
  "Nesta semana, talvez você goste mais de fazer planos com alguém. Com quem gostaria de passar tempo?"

const V7_VENUS_LIBRA_HALF_PT_BR =
  "Nesta semana, compartilhar tempo com alguém pode combinar com o que você valoriza. Qual encontro faria bem?"

const V8_VENUS_SCORPIO_MINIMAL_PT_BR =
  "Nesta semana, talvez você queira menos coisas, mas se importe mais com elas. O que tem atraído sua atenção?"

const V8_VENUS_SCORPIO_HALF_PT_BR =
  "Nesta semana, talvez você perceba com mais clareza o que valoriza numa relação. O que gostaria de entender melhor?"

const V12_VENUS_PISCES_MINIMAL_PT_BR =
  "Nesta semana, talvez uma música ou um ambiente agrade mais que um objeto. O que tem feito bem a você?"

const V12_VENUS_PISCES_HALF_PT_BR =
  "Nesta semana, seus gostos podem ser difíceis de definir. Que experiência gostaria de repetir?"

const TEMPLATE_BASE = {
  type: 'inner-planet-in-sign' as const,
  windowClass: 'cycle' as const,
  planet: 'venus' as const,
  weight: 0.4,
  cooldownDays: 14,
}

export const venusInTaurus: InnerPlanetInSignTemplate = {
  ...TEMPLATE_BASE,
  id: 'inner-planet-venus-in-taurus',
  sign: 'taurus',
  copy: {
    full: { default: { en: V2_VENUS_TAURUS_MINIMAL_EN, es: V2_VENUS_TAURUS_MINIMAL_ES, 'pt-br': V2_VENUS_TAURUS_MINIMAL_PT_BR } },

  },
}

export const venusInLibra: InnerPlanetInSignTemplate = {
  ...TEMPLATE_BASE,
  id: 'inner-planet-venus-in-libra',
  sign: 'libra',
  copy: {
    full: { default: { en: V7_VENUS_LIBRA_MINIMAL_EN, es: V7_VENUS_LIBRA_MINIMAL_ES, 'pt-br': V7_VENUS_LIBRA_MINIMAL_PT_BR } },

  },
  captionLine: {
    en: 'You may pay more attention to what you want in a close relationship.',
    es: 'Estos días quizás disfrutes más de los planes compartidos.',
    'pt-br': "Nesta semana, talvez você goste mais de fazer planos com alguém.",
  },
}

export const venusInScorpio: InnerPlanetInSignTemplate = {
  ...TEMPLATE_BASE,
  id: 'inner-planet-venus-in-scorpio',
  sign: 'scorpio',
  copy: {
    full: { default: { en: V8_VENUS_SCORPIO_MINIMAL_EN, es: V8_VENUS_SCORPIO_MINIMAL_ES, 'pt-br': V8_VENUS_SCORPIO_MINIMAL_PT_BR } },

  },
}

export const venusInPisces: InnerPlanetInSignTemplate = {
  ...TEMPLATE_BASE,
  id: 'inner-planet-venus-in-pisces',
  sign: 'pisces',
  copy: {
    full: { default: { en: V12_VENUS_PISCES_MINIMAL_EN, es: V12_VENUS_PISCES_MINIMAL_ES, 'pt-br': V12_VENUS_PISCES_MINIMAL_PT_BR } },

  },
}

const VENUS_IN_ARIES_EN =
  "With Venus in Aries, you may know what you want quickly. Is there something you'd like to ask for this week?"

const VENUS_IN_GEMINI_EN =
  "With Venus in Gemini, several interests may catch your attention. Is there one you'd like to spend more time with?"

const VENUS_IN_CANCER_EN =
  "With Venus in Cancer, familiar people or comforts may appeal. Is there something you'd like to return to this week?"

const VENUS_IN_LEO_EN =
  "With Venus in Leo, you may want to share what you enjoy more openly. Is there a pleasure you'd like to make room for?"

const VENUS_IN_VIRGO_EN =
  "With Venus in Virgo, a small thoughtful detail may matter more than a grand gesture. Has anything modest made you feel cared for?"

const VENUS_IN_SAGITTARIUS_EN =
  "With Venus in Sagittarius, a new idea, place, or experience may appeal. What would you like to explore beyond your usual routine?"

const VENUS_IN_CAPRICORN_EN =
  "With Venus in Capricorn, something you've built slowly may feel satisfying. What has been worth your steady effort?"

const VENUS_IN_AQUARIUS_EN =
  "With Venus in Aquarius, an unexpected interest may catch your attention. Has anything surprised you lately?"

const VENUS_IN_ARIES_ES =
  'Estos días puede que pidas lo que quieres con más rapidez de la habitual. Quizás prefieras decirlo sin esperar el momento perfecto. ¿Has notado algún deseo que te apetezca expresar?'

const VENUS_IN_GEMINI_ES =
  'Estos días puede que te interesen varias cosas a la vez y te apetezca hablar de ellas. ¿Hay algo que te gustaría explorar antes de pasar a lo siguiente?'

const VENUS_IN_CANCER_ES =
  'Estos días puede que vuelvas a buscar los placeres que ya conoces. Quizás algo familiar te siente mejor que una novedad. ¿Hay algo a lo que te apetezca volver?'

const VENUS_IN_LEO_ES =
  'Estos días puede que te apetezca mostrar lo que disfrutas en lugar de guardártelo. ¿Hay algo que quieras compartir con los demás?'

const VENUS_IN_VIRGO_ES =
  'Estos días puede que valores especialmente las cosas hechas con cuidado. Quizás un pequeño detalle te guste más que algo llamativo. ¿Ha habido algún detalle que te haya alegrado?'

const VENUS_IN_SAGITTARIUS_ES =
  'Estos días puede que te atraigan lugares, ideas o experiencias fuera de lo habitual. ¿Hay algo nuevo que te gustaría conocer?'

const VENUS_IN_CAPRICORN_ES =
  'Estos días puede que valores más lo que has construido con tiempo y esfuerzo. ¿Hay algo que siga mereciendo tu atención?'

const VENUS_IN_AQUARIUS_ES =
  'Estos días puede que te guste algo que no encaja con tus gustos habituales. ¿Hay alguna sorpresa que te apetezca explorar?'

const VENUS_IN_ARIES_CA =
  'L’ambient d’aquests dies porta un voler que no té paciència per esperar el moment perfecte. Potser et trobes anant a buscar el que vols abans de pensar-t’ho del tot. Potser dius que sí abans de tenir temps de suavitzar-ho. Hi ha hagut alguna cosa aquesta setmana que has demanat de seguida, sense esperar el moment adequat?'

const VENUS_IN_GEMINI_CA =
  'L’ambient d’aquests dies porta un voler que no para de mirar cap al que ve després. Potser et ve de gust parlar d’un plaer gairebé tant com gaudir-ne. Potser saltes a la cosa següent abans d’haver gaudit del tot d’aquesta. Hi ha alguna cosa que t’ha cridat l’atenció aquesta setmana que encara no t’has permès gaudir?'

const VENUS_IN_CANCER_CA =
  'L’ambient d’aquests dies porta un voler que es gira cap al que ja et resulta familiar. Potser els plaers coneguts pesen més que els nous aquests dies. Potser vas cap a la mateixa comoditat de sempre, en lloc d’alguna cosa diferent. Hi ha alguna cosa familiar que et fa ganes de tornar-hi aquesta setmana?'

const VENUS_IN_LEO_CA =
  'L’ambient d’aquests dies porta un voler que es fa més lluminós, amb menys ganes de quedar-se callat. Potser et ve de gust que es noti el que vols, en lloc de guardar-t’ho. Potser et trobes anant a buscar la versió més visible d’un plaer, en comptes de la de sempre. Com seria voler alguna cosa en veu alta aquesta setmana, en lloc de fer-ho en silenci?'

const VENUS_IN_VIRGO_CA =
  'L’ambient d’aquests dies porta un voler que es gira cap al que és petit i ben fet. Potser vols alguna cosa per la cura amb què està feta, més que per la seva mida. Un detall petit i cuidat et pot arribar més que una cosa gran. T’ha importat aquesta setmana alguna cosa modesta més del que la seva mida feia pensar?'

const VENUS_IN_SAGITTARIUS_CA =
  'L’ambient d’aquests dies porta un voler que arriba més lluny del que és habitual, atret pel que és en una altra banda. Potser el plaer et demana una mica de distància, un horitzó més ampli. Un lloc on mai no has estat et pot estirar avui més que qualsevol cosa coneguda. Què fa temps que et crida des de fora del teu dia a dia aquesta setmana?'

const VENUS_IN_CAPRICORN_CA =
  'L’ambient d’aquests dies porta un voler que es gira cap al que dura, més que cap al que és ràpid. Potser t’atrau el que ha costat un esforç real, més que el que arriba fàcil. Alguna cosa que fa temps que construeixes a poc a poc et pot satisfer avui més que una victòria ràpida. Què t’ha semblat que val el camí llarg aquesta setmana?'

const VENUS_IN_AQUARIUS_CA =
  'L’ambient d’aquests dies porta un voler que pot arribar de costat, agafant-te per sorpresa. Potser et trobes volent alguna cosa que normalment no diries que és el teu gust. Un plaer pot aparèixer avui des d’un angle que no esperaves, en lloc de venir de cara. Què t’ha anat agradant darrerament que t’ha sorprès fins i tot a tu?'

const VENUS_IN_ARIES_PT_BR =
  "Nesta semana, talvez você vá atrás do que quer sem esperar muito. Houve algo que pediu de forma direta?"

const VENUS_IN_GEMINI_PT_BR =
  "Nesta semana, talvez você tenha vontade de falar sobre o que gosta. Há algo que chamou sua atenção e ainda não experimentou?"

const VENUS_IN_CANCER_PT_BR =
  "Nesta semana, talvez você procure o conforto de algo conhecido. A que gostaria de voltar?"

const VENUS_IN_LEO_PT_BR =
  "Nesta semana, talvez você queira mostrar o que gosta em vez de guardar para si. O que gostaria de compartilhar?"

const VENUS_IN_VIRGO_PT_BR =
  "Nesta semana, talvez você valorize o cuidado com os detalhes. Que coisa simples agradou você?"

const VENUS_IN_SAGITTARIUS_PT_BR =
  "Nesta semana, talvez você se interesse pelo que está fora da rotina. Qual lugar ou experiência desperta sua curiosidade?"

const VENUS_IN_CAPRICORN_PT_BR =
  "Nesta semana, talvez você valorize algo construído com paciência. O que tem valido o tempo investido?"

const VENUS_IN_AQUARIUS_PT_BR =
  "Nesta semana, talvez você descubra um gosto que surpreende até você. O que foi diferente do esperado?"

export const venusInAries: InnerPlanetInSignTemplate = {
  ...TEMPLATE_BASE,
  id: 'inner-planet-venus-in-aries',
  sign: 'aries',
  copy: {
    full: { default: { en: VENUS_IN_ARIES_EN, es: VENUS_IN_ARIES_ES, 'pt-br': VENUS_IN_ARIES_PT_BR } },

  },
  captionLine: {
    es: 'Estos días puede que pidas lo que quieres sin esperar el momento perfecto.',
  },
}

export const venusInGemini: InnerPlanetInSignTemplate = {
  ...TEMPLATE_BASE,
  id: 'inner-planet-venus-in-gemini',
  sign: 'gemini',
  copy: {
    full: { default: { en: VENUS_IN_GEMINI_EN, es: VENUS_IN_GEMINI_ES, 'pt-br': VENUS_IN_GEMINI_PT_BR } },

  },
}

export const venusInCancer: InnerPlanetInSignTemplate = {
  ...TEMPLATE_BASE,
  id: 'inner-planet-venus-in-cancer',
  sign: 'cancer',
  copy: {
    full: { default: { en: VENUS_IN_CANCER_EN, es: VENUS_IN_CANCER_ES, 'pt-br': VENUS_IN_CANCER_PT_BR } },

  },
}

export const venusInLeo: InnerPlanetInSignTemplate = {
  ...TEMPLATE_BASE,
  id: 'inner-planet-venus-in-leo',
  sign: 'leo',
  copy: {
    full: { default: { en: VENUS_IN_LEO_EN, es: VENUS_IN_LEO_ES, 'pt-br': VENUS_IN_LEO_PT_BR } },

  },
  captionLine: {
    en: 'You may want to share what you enjoy more openly.',
    es: 'Estos días puede que te apetezca mostrar lo que disfrutas en lugar de guardártelo.',
    'pt-br': "Nesta semana, talvez você queira mostrar o que gosta em vez de guardar para si.",
  },
}

export const venusInVirgo: InnerPlanetInSignTemplate = {
  ...TEMPLATE_BASE,
  id: 'inner-planet-venus-in-virgo',
  sign: 'virgo',
  copy: {
    full: { default: { en: VENUS_IN_VIRGO_EN, es: VENUS_IN_VIRGO_ES, 'pt-br': VENUS_IN_VIRGO_PT_BR } },

  },
  captionLine: {
    en: 'Small, thoughtful details may matter more to you these days.',
  },
}

export const venusInSagittarius: InnerPlanetInSignTemplate = {
  ...TEMPLATE_BASE,
  id: 'inner-planet-venus-in-sagittarius',
  sign: 'sagittarius',
  copy: {
    full: { default: { en: VENUS_IN_SAGITTARIUS_EN, es: VENUS_IN_SAGITTARIUS_ES, 'pt-br': VENUS_IN_SAGITTARIUS_PT_BR } },

  },
  captionLine: {
    en: 'A new place or experience may appeal to you these days.',
    es: 'Estos días puede que te atraigan lugares, ideas o experiencias fuera de lo habitual.',
    'pt-br': "Nesta semana, talvez você se interesse pelo que está fora da rotina.",
  },
}

export const venusInCapricorn: InnerPlanetInSignTemplate = {
  ...TEMPLATE_BASE,
  id: 'inner-planet-venus-in-capricorn',
  sign: 'capricorn',
  copy: {
    full: { default: { en: VENUS_IN_CAPRICORN_EN, es: VENUS_IN_CAPRICORN_ES, 'pt-br': VENUS_IN_CAPRICORN_PT_BR } },

  },
  captionLine: {
    en: 'You may value what lasts more than a quick result.',
    es: 'Estos días puede que valores más lo que has construido con tiempo y esfuerzo.',
    'pt-br': "Nesta semana, talvez você valorize algo construído com paciência.",
  },
}

export const venusInAquarius: InnerPlanetInSignTemplate = {
  ...TEMPLATE_BASE,
  id: 'inner-planet-venus-in-aquarius',
  sign: 'aquarius',
  copy: {
    full: { default: { en: VENUS_IN_AQUARIUS_EN, es: VENUS_IN_AQUARIUS_ES, 'pt-br': VENUS_IN_AQUARIUS_PT_BR } },

  },
}
