import type { InnerPlanetInSignTemplate } from '../../types'

const R1_MARS_ARIES_MINIMAL_EN =
  "With Mars in Aries affecting how you present yourself, you may act quickly today. Has waiting felt harder than usual?"

const R1_MARS_ARIES_HALF_EN =
  "With Mars in Aries affecting how you present yourself, you may move before you've fully decided. What are you eager to start today?"

const R7_MARS_LIBRA_MINIMAL_EN =
  "With Mars in Libra affecting close relationships, you may check what someone else wants before acting. Has that happened today?"

const R7_MARS_LIBRA_HALF_EN =
  "With Mars in Libra affecting close relationships, you may wait for agreement before moving ahead. Is there a choice you want to discuss with someone?"

const R10_MARS_CAPRICORN_MINIMAL_EN =
  "With Mars in Capricorn affecting your work, steady effort may appeal more than a quick result. What feels worth working on today?"

const R10_MARS_CAPRICORN_HALF_EN =
  "With Mars in Capricorn affecting your work, small steps may help you make progress. Is there a task you can approach at your own pace?"

const R1_MARS_ARIES_MINIMAL_ES =
  'Estos días puede que te apetezca actuar antes de pensarlo del todo. Quizás te cueste esperar, incluso en asuntos pequeños. ¿Has notado hoy algún impulso que te gustaría mirar con calma?'

const R1_MARS_ARIES_HALF_ES =
  'En ti, las ganas de actuar pueden llegar antes de que hayas tomado una decisión. Quizás notes ese impulso en algo que te importa personalmente. ¿Hay algún paso que estés considerando dar hoy?'

const R7_MARS_LIBRA_MINIMAL_ES =
  'Estos días puede que prefieras buscar un acuerdo antes de actuar por tu cuenta. Quizás consultes una idea con alguien para saber cómo la ve. ¿Hay alguna decisión en la que estés teniendo en cuenta a otra persona?'

const R7_MARS_LIBRA_HALF_ES =
  'En ti, actuar puede depender más de lo habitual de cómo responden los demás. Quizás esperes una señal antes de dar el paso. ¿Hay alguna decisión en la que te gustaría hablar primero con alguien?'

const R10_MARS_CAPRICORN_MINIMAL_ES =
  'Estos días puede que prefieras avanzar con constancia en lugar de buscar resultados rápidos. Un paso pequeño puede ayudarte a seguir con algo importante. ¿Hay algo a lo que quieras dedicarle tiempo hoy?'

const R10_MARS_CAPRICORN_HALF_ES =
  'En ti, las ganas de actuar pueden centrarse en objetivos que requieren tiempo. Quizás te ayude avanzar poco a poco. ¿Hay algo que quieras construir con paciencia?'

const R1_MARS_ARIES_MINIMAL_CA =
  'Alguna cosa en l’aire d’avui apunta a actuar primer i pensar-ho després. Potser et mous abans d’haver acabat de decidir, amb poca paciència per al que et demana esperar. Contestes el missatge abans d’haver-lo rellegit. Hi ha res avui que esperar t’estigui costant més del normal?'

const R1_MARS_ARIES_HALF_CA =
  'Alguna cosa en l’aire d’avui apunta a actuar primer i pensar-ho després. En tu, això toca el teu propi impuls, i et mou abans d’haver sospesat el moment. Surts mig per la porta abans que la decisió t’atrapi. Cap a què t’estàs movent ja avui, abans d’haver-ho decidit?'

const R7_MARS_LIBRA_MINIMAL_CA =
  'Alguna cosa en l’aire d’avui apunta a actuar a través dels altres, més que en solitari. Potser necessites sentir un cert acord abans d’avançar, perquè el camí directe no sempre et convenç. De vegades consultes una idea amb algú altre abans d’estar-ne segur tu mateix. T’ha demanat avui que llegeixis l’ambient abans de moure’t?'

const R7_MARS_LIBRA_HALF_CA =
  'Alguna cosa en l’aire d’avui apunta a actuar a través dels altres, més que en solitari. En tu, això toca el teu propi impuls, i llegeixes l’ambient abans d’empènyer endavant. Potser et trobes esperant un gest, dit o no, abans de moure’t. Hi ha alguna cosa avui que sentis esperant el que decideixi algú altre?'

const R10_MARS_CAPRICORN_MINIMAL_CA =
  'Alguna cosa en l’aire d’avui apunta al llarg recorregut, no a la victòria ràpida. Potser busques resistència més que velocitat, i el que comences ara tendeix a seguir avançant pel seu compte. És com sortir a caminar llarg, amb el pas mesurat des del primer moment. Hi ha alguna cosa avui que sentis feta per durar més que el moment que la va començar?'

const R10_MARS_CAPRICORN_HALF_CA =
  'Alguna cosa en l’aire d’avui apunta al llarg recorregut, no a la victòria ràpida. En tu, això toca el teu propi impuls, i s’instal·la en la línia llarga. Els passos petits i constants poden portar-te avui més lluny que una sola empenta grossa. Hi ha alguna cosa avui que sentis que demana un esforç lent i ferm?'

const R1_MARS_ARIES_MINIMAL_PT_BR =
  "Hoje talvez você queira agir antes de pensar até o fim. Há alguma decisão que merece mais um momento?"

const R1_MARS_ARIES_HALF_PT_BR =
  "Hoje seu impulso pode vir com força. Talvez você comece algo antes de decidir como quer continuar. Para onde deseja dirigir essa iniciativa?"

const R7_MARS_LIBRA_MINIMAL_PT_BR =
  "Hoje talvez você prefira conversar antes de agir. Há alguma decisão em que a opinião de outra pessoa importa?"

const R7_MARS_LIBRA_HALF_PT_BR =
  "Hoje seu impulso pode depender mais de um acordo com alguém. O que você precisa conversar antes de seguir?"

const R10_MARS_CAPRICORN_MINIMAL_PT_BR =
  "Hoje talvez você queira agir pensando no longo prazo. Qual esforço merece constância em vez de pressa?"

const R10_MARS_CAPRICORN_HALF_PT_BR =
  "Hoje sua vontade de agir pode ajudar num projeto que leva tempo. Que pequeno passo você conseguiria manter?"

const TEMPLATE_BASE = {
  type: 'inner-planet-in-sign' as const,
  windowClass: 'cycle' as const,
  planet: 'mars' as const,
  weight: 0.4,
  cooldownDays: 14,
}

export const marsInAries: InnerPlanetInSignTemplate = {
  ...TEMPLATE_BASE,
  id: 'inner-planet-mars-in-aries',
  sign: 'aries',
  copy: {
    full: { default: { en: R1_MARS_ARIES_MINIMAL_EN, es: R1_MARS_ARIES_MINIMAL_ES, 'pt-br': R1_MARS_ARIES_MINIMAL_PT_BR } },

  },
}

export const marsInLibra: InnerPlanetInSignTemplate = {
  ...TEMPLATE_BASE,
  id: 'inner-planet-mars-in-libra',
  sign: 'libra',
  copy: {
    full: { default: { en: R7_MARS_LIBRA_MINIMAL_EN, es: R7_MARS_LIBRA_MINIMAL_ES, 'pt-br': R7_MARS_LIBRA_MINIMAL_PT_BR } },

  },
  captionLine: {
    'pt-br': "Hoje talvez você prefira conversar antes de agir.",
  },
}

export const marsInCapricorn: InnerPlanetInSignTemplate = {
  ...TEMPLATE_BASE,
  id: 'inner-planet-mars-in-capricorn',
  sign: 'capricorn',
  copy: {
    full: { default: { en: R10_MARS_CAPRICORN_MINIMAL_EN, es: R10_MARS_CAPRICORN_MINIMAL_ES, 'pt-br': R10_MARS_CAPRICORN_MINIMAL_PT_BR } },

  },
}

const MARS_IN_TAURUS_EN =
  "With Mars in Taurus, you may prefer a steady pace once you get started. Has anything been easier to continue than to begin today?"

const MARS_IN_GEMINI_EN =
  "With Mars in Gemini, several small tasks may feel easier than one large one. Would breaking something into parts help today?"

const MARS_IN_CANCER_EN =
  "With Mars in Cancer, you may want to understand how you feel before acting. Is there a conversation you'd rather give more time?"

const MARS_IN_LEO_EN =
  "With Mars in Leo, you may want your effort to be seen. Is there something you'd like to do openly today?"

const MARS_IN_VIRGO_EN =
  "With Mars in Virgo, you may focus on doing a small task carefully. Is there a detail you'd like to finish today?"

const MARS_IN_SCORPIO_EN =
  "With Mars in Scorpio, you may keep your plans private until you're ready. Is there something you're working toward quietly?"

const MARS_IN_SAGITTARIUS_EN =
  "With Mars in Sagittarius, you may want to act on a bigger goal. Is there a direction you'd like to explore today?"

const MARS_IN_AQUARIUS_EN =
  "With Mars in Aquarius, you may look for a different way to solve a problem. Is there an approach you want to try?"

const MARS_IN_PISCES_EN =
  "With Mars in Pisces, you may want to move at your own pace rather than force a plan. Is there something you're drawn to doing today?"

const MARS_IN_TAURUS_ES =
  'Estos días puede que te cueste empezar, pero una vez en marcha sigas con constancia. ¿Hay algo que ya hayas empezado y quieras continuar a tu ritmo?'

const MARS_IN_GEMINI_ES =
  'Estos días puede que repartas tus ganas de actuar entre varias tareas pequeñas. Quizás te resulte más fácil avanzar por partes. ¿Hay algo que hoy prefieras hacer paso a paso?'

const MARS_IN_CANCER_ES =
  'Estos días puede que quieras actuar, pero necesites entender antes lo que sientes. Quizás una conversación pendiente requiera más tiempo. ¿Hay algo que te gustaría hacer cuando lo tengas más claro?'

const MARS_IN_LEO_ES =
  'Estos días puede que te motive actuar en algo que te importa y que otros puedan ver. Quizás quieras mantener el interés más allá del entusiasmo inicial. ¿Hay algún proyecto al que quieras seguir dedicándole tiempo?'

const MARS_IN_VIRGO_ES =
  'Estos días puede que te apetezca avanzar cuidando los detalles. Quizás prefieras revisar una tarea antes que terminarla deprisa. ¿Hay algún detalle al que quieras dedicar más atención?'

const MARS_IN_SCORPIO_ES =
  'Estos días puede que concentres tus ganas de actuar en pocas cosas que te importan mucho. Quizás prefieras trabajar en privado antes de mostrar el resultado. ¿Hay algo a lo que te estés dedicando sin contarlo todavía?'

const MARS_IN_SAGITTARIUS_ES =
  'Estos días puede que te apetezca actuar pensando en algo más amplio que la tarea de hoy. Quizás quieras explorar una dirección nueva. ¿Hay algo que te gustaría probar aunque todavía no sepas adónde te llevará?'

const MARS_IN_AQUARIUS_ES =
  'Estos días puede que quieras cambiar la forma habitual de hacer las cosas. Quizás prefieras resolver el problema de fondo antes que un detalle aislado. ¿Hay algún método que te gustaría replantear?'

const MARS_IN_PISCES_ES =
  'Estos días puede que actúes más por intuición que por un plan claro. Quizás necesites tiempo para entender qué te mueve. ¿Hay algo que estés haciendo sin saber todavía por qué te importa?'

const MARS_IN_TAURUS_CA =
  'Alguna cosa en l’aire d’avui apunta a una embranzida que costa d’agafar però, un cop en marxa, no s’atura. El que comences ara pot seguir avançant pel seu propi pes, constant més que ràpid. És com una pedra que costa fer rodar i després rodola sola. Hi ha res avui que ja sentis avançant amb el seu propi impuls?'

const MARS_IN_GEMINI_CA =
  'Alguna cosa en l’aire d’avui apunta a moltes empentes petites en lloc d’una de grossa. Potser reparteixes la teva energia en coses petites del dia a dia abans que s’ajunti en alguna cosa més gran. Potser avui resols cinc tasques curtes en lloc d’una de llarga. Hi ha res avui que avanci millor a trossets que de cop?'

const MARS_IN_CANCER_CA =
  'Alguna cosa en l’aire d’avui apunta a un moviment de costat abans que en línia recta. El que vols fer pot estar barrejat amb un sentiment que guardes en silenci. Potser li dones voltes a una conversa durant dies abans de tenir-la per fi. Hi ha res avui que sentis esperant que el sentiment del voltant trobi el seu lloc?'

const MARS_IN_LEO_CA =
  'Alguna cosa en l’aire d’avui apunta al que et sembla prou important. Potser vols mantenir-te encès en lloc de brillar i apagar-te de seguida. També potser vols que els altres vegin el que estàs construint, no només tu. Segueixes amb alguna cosa molt després que la primera espurna s’hauria apagat. Hi ha res avui que estigui a punt de moure’s al seu propi ritme, en un lloc on puguis ser vist?'

const MARS_IN_VIRGO_CA =
  'Alguna cosa en l’aire d’avui apunta a passos petits i acurats, en lloc d’una pressa grossa. Potser trobes més satisfacció en cuidar el detall que en acabar ràpid. Potser reescrius un paràgraf tres vegades en lloc d’escriure’n cinc de descurats. Hi ha alguna cosa petita avui que demani quedar ben feta?'

const MARS_IN_SCORPIO_CA =
  'Alguna cosa en l’aire d’avui apunta a moure’s a ràfegues i gairebé mai ensenyar les cartes. Potser vols comprometre’t del tot amb menys coses, guardant la teva energia a prop fins que estigui a punt de mostrar-se. És com l’aigua que corre sota terra, invisible fins que apareix en un altre lloc completament diferent. Hi ha alguna cosa avui que es movia en tu abans que estiguessis a punt de mostrar-la?'

const MARS_IN_SAGITTARIUS_CA =
  'Alguna cosa en l’aire d’avui apunta a arribar lluny i moure’s en arcs, no en línia recta. Potser empenys cap a la sala llunyana, no la propera, agafant embranzida des de més enllà del límit d’avui. És com apuntar més enllà de la diana que realment pots veure. Hi ha alguna cosa avui que t’estigui estirant cap a un lloc que encara no veus?'

const MARS_IN_AQUARIUS_CA =
  'Alguna cosa en l’aire d’avui apunta a actuar a una certa distància del que és evident. Potser empenys cap al que canviaria el patró sencer, no només cap a arreglar el que tens al davant. És com recablejar tot el sistema en lloc de pegar la peça trencada. Hi ha alguna cosa avui que t’hagi semblat més gran que el moment que la va provocar?'

const MARS_IN_PISCES_CA =
  'Alguna cosa en l’aire d’avui apunta a moure’s més per instint que per una línia clara. Potser et trobes anant ja cap a algun lloc abans de saber per què, sentint alguna cosa abans de poder anomenar-la. Corre com corre l’aigua, voltant el que és sòlid en lloc de travessar-lo. Hi ha alguna cosa avui que ja es mogués en tu, en una direcció que encara no té nom?'

const MARS_IN_TAURUS_PT_BR =
  "Hoje talvez você demore a começar, mas queira continuar depois. Há algo que já ganhou ritmo próprio?"

const MARS_IN_GEMINI_PT_BR =
  "Hoje talvez você distribua sua iniciativa entre várias tarefas pequenas. Qual delas realmente precisa de atenção?"

const MARS_IN_CANCER_PT_BR =
  "Hoje talvez um sentimento influencie a forma como você age. Há alguma conversa que precisa acontecer antes do próximo passo?"

const MARS_IN_LEO_PT_BR =
  "Hoje talvez você queira mostrar o que está fazendo. Qual projeto merece sua atenção mesmo sem receber elogios?"

const MARS_IN_VIRGO_PT_BR =
  "Hoje talvez você prefira cuidar de um detalhe a fazer tudo depressa. Qual pequena tarefa merece esse cuidado?"

const MARS_IN_SCORPIO_PT_BR =
  "Hoje talvez você queira guardar sua iniciativa até saber onde aplicá-la. Há algo que prefere desenvolver em particular?"

const MARS_IN_SAGITTARIUS_PT_BR =
  "Hoje talvez você queira agir em direção a algo maior que a tarefa imediata. Qual possibilidade gostaria de explorar?"

const MARS_IN_AQUARIUS_PT_BR =
  "Hoje talvez você queira mudar um padrão, além de resolver um problema isolado. Qual mudança faz sentido para você?"

const MARS_IN_PISCES_PT_BR =
  "Hoje talvez você aja mais pela intuição do que por um plano definido. Há algo que queira entender antes de seguir?"

export const marsInTaurus: InnerPlanetInSignTemplate = {
  ...TEMPLATE_BASE,
  id: 'inner-planet-mars-in-taurus',
  sign: 'taurus',
  copy: {
    full: { default: { en: MARS_IN_TAURUS_EN, es: MARS_IN_TAURUS_ES, 'pt-br': MARS_IN_TAURUS_PT_BR } },

  },
  captionLine: {
    es: 'Estos días puede que te cueste empezar, pero una vez en marcha sigas con constancia.',
  },
}

export const marsInGemini: InnerPlanetInSignTemplate = {
  ...TEMPLATE_BASE,
  id: 'inner-planet-mars-in-gemini',
  sign: 'gemini',
  copy: {
    full: { default: { en: MARS_IN_GEMINI_EN, es: MARS_IN_GEMINI_ES, 'pt-br': MARS_IN_GEMINI_PT_BR } },

  },
}

export const marsInCancer: InnerPlanetInSignTemplate = {
  ...TEMPLATE_BASE,
  id: 'inner-planet-mars-in-cancer',
  sign: 'cancer',
  copy: {
    full: { default: { en: MARS_IN_CANCER_EN, es: MARS_IN_CANCER_ES, 'pt-br': MARS_IN_CANCER_PT_BR } },

  },
}

export const marsInLeo: InnerPlanetInSignTemplate = {
  ...TEMPLATE_BASE,
  id: 'inner-planet-mars-in-leo',
  sign: 'leo',
  copy: {
    full: { default: { en: MARS_IN_LEO_EN, es: MARS_IN_LEO_ES, 'pt-br': MARS_IN_LEO_PT_BR } },

  },
}

export const marsInVirgo: InnerPlanetInSignTemplate = {
  ...TEMPLATE_BASE,
  id: 'inner-planet-mars-in-virgo',
  sign: 'virgo',
  copy: {
    full: { default: { en: MARS_IN_VIRGO_EN, es: MARS_IN_VIRGO_ES, 'pt-br': MARS_IN_VIRGO_PT_BR } },

  },
  captionLine: {
    'pt-br': "Hoje talvez você prefira passos pequenos e cuidadosos à pressa.",
  },
}

export const marsInScorpio: InnerPlanetInSignTemplate = {
  ...TEMPLATE_BASE,
  id: 'inner-planet-mars-in-scorpio',
  sign: 'scorpio',
  copy: {
    full: { default: { en: MARS_IN_SCORPIO_EN, es: MARS_IN_SCORPIO_ES, 'pt-br': MARS_IN_SCORPIO_PT_BR } },

  },
  captionLine: {
    'pt-br': "Hoje talvez você guarde sua iniciativa até saber onde aplicá-la.",
  },
}

export const marsInSagittarius: InnerPlanetInSignTemplate = {
  ...TEMPLATE_BASE,
  id: 'inner-planet-mars-in-sagittarius',
  sign: 'sagittarius',
  copy: {
    full: { default: { en: MARS_IN_SAGITTARIUS_EN, es: MARS_IN_SAGITTARIUS_ES, 'pt-br': MARS_IN_SAGITTARIUS_PT_BR } },

  },
  captionLine: {
    'pt-br': "Hoje talvez você queira agir em direção a algo maior que a tarefa imediata.",
  },
}

export const marsInAquarius: InnerPlanetInSignTemplate = {
  ...TEMPLATE_BASE,
  id: 'inner-planet-mars-in-aquarius',
  sign: 'aquarius',
  copy: {
    full: { default: { en: MARS_IN_AQUARIUS_EN, es: MARS_IN_AQUARIUS_ES, 'pt-br': MARS_IN_AQUARIUS_PT_BR } },

  },
}

export const marsInPisces: InnerPlanetInSignTemplate = {
  ...TEMPLATE_BASE,
  id: 'inner-planet-mars-in-pisces',
  sign: 'pisces',
  copy: {
    full: { default: { en: MARS_IN_PISCES_EN, es: MARS_IN_PISCES_ES, 'pt-br': MARS_IN_PISCES_PT_BR } },

  },
  captionLine: {
    'pt-br': "Hoje talvez você aja mais pela intuição do que por um plano definido.",
  },
}
