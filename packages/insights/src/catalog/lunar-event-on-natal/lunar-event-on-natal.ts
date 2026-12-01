import type { LunarEventOnNatalTemplate } from '../../types'

const NEW_MOON_ON_NATAL_SUN_EN =
  "Today's new moon meets your Sun, which relates to how you show up and what gives you energy. You may want to express a new side of yourself. What would you like to show this week?"

const NEW_MOON_ON_NATAL_SUN_ES =
  'Hoy la luna nueva coincide con tu Sol, relacionado con cómo te muestras y tu vitalidad. Puede que notes ganas de empezar a mostrarte de otra manera. ¿Hay algo de ti que quieras empezar a expresar esta semana?'

const NEW_MOON_ON_NATAL_SUN_PT_BR =
  "A lua nova se encontra com seu Sol, ligado à forma como você se mostra. Talvez você queira começar a se apresentar de outro jeito. O que está começando para você nesta semana?"

const FULL_MOON_ON_NATAL_SUN_EN =
  "Today's full moon reaches your Sun, which relates to how you show up and what gives you energy. You may see a familiar part of yourself more clearly. What have you noticed about how you present yourself this week?"

const FULL_MOON_ON_NATAL_SUN_ES =
  'Hoy la luna llena alcanza tu Sol, relacionado con cómo te muestras y tu vitalidad. Puede que veas con más claridad una parte de ti que ya conocías. ¿Has descubierto algo sobre cómo te muestras esta semana?'

const FULL_MOON_ON_NATAL_SUN_PT_BR =
  "A lua cheia ilumina seu Sol, ligado à forma como você se mostra. Talvez você veja com mais clareza algo sobre si. O que percebe nesta semana?"

const NEW_MOON_ON_NATAL_MOON_EN =
  "Today's new moon meets your Moon, which relates to how you feel. This happens about once a year. You may notice a feeling or need that wants your attention again. Is there something you would like to express this week?"

const NEW_MOON_ON_NATAL_MOON_ES =
  'Hoy la luna nueva coincide con tu Luna, relacionada con cómo te sientes. Este encuentro ocurre aproximadamente una vez al año. Puede que notes que una necesidad emocional vuelve a pedirte atención. ¿Hay algo que te gustaría empezar a expresar esta semana?'

const NEW_MOON_ON_NATAL_MOON_PT_BR =
  "A lua nova se encontra com sua Lua, ligada ao que você sente. Esse encontro acontece mais ou menos uma vez por ano. Há algum sentimento ao qual queira dar um novo começo?"

const FULL_MOON_ON_NATAL_MOON_EN =
  "Today's full moon reaches your Moon, which relates to how you feel. This happens about once a year. A feeling you have noticed for a while may become clearer. What do you understand better about it now?"

const FULL_MOON_ON_NATAL_MOON_ES =
  'Hoy la luna llena alcanza tu Luna, relacionada con cómo te sientes. Este encuentro ocurre aproximadamente una vez al año. Puede que identifiques mejor un sentimiento que llevabas tiempo notando. ¿Hay algo que ahora entiendas mejor sobre lo que sientes?'

const FULL_MOON_ON_NATAL_MOON_PT_BR =
  "A lua cheia ilumina sua Lua, ligada ao que você sente. Esse encontro acontece mais ou menos uma vez por ano. O que ficou mais claro para você?"

const NEW_MOON_ON_NATAL_MERCURY_EN =
  "Today's new moon meets your Mercury, which relates to thinking and communication. You may be starting to understand an idea that is still hard to explain. What would you like to think through or say differently?"

const NEW_MOON_ON_NATAL_MERCURY_ES =
  'Hoy la luna nueva coincide con tu Mercurio, relacionado con cómo piensas y te comunicas. Puede que estés empezando a entender una idea que aún no sabes explicar. ¿Hay algo que te gustaría pensar o decir de otra manera?'

const NEW_MOON_ON_NATAL_MERCURY_PT_BR =
  "A lua nova se encontra com seu Mercúrio, ligado ao pensamento e às palavras. Talvez uma ideia esteja começando a tomar forma. O que você gostaria de explorar?"

const FULL_MOON_ON_NATAL_MERCURY_EN =
  "Today's full moon reaches your Mercury, which relates to thinking and communication. Something you have said recently may make more sense now. Have you understood a recent conversation in a new way?"

const FULL_MOON_ON_NATAL_MERCURY_ES =
  'Hoy la luna llena alcanza tu Mercurio, relacionado con cómo piensas y te comunicas. Puede que una frase que has repetido últimamente cobre otro sentido. ¿Has entendido de otra manera algo que dijiste hace poco?'

const FULL_MOON_ON_NATAL_MERCURY_PT_BR =
  "A lua cheia ilumina seu Mercúrio, ligado ao pensamento e às palavras. Talvez você entenda melhor algo que tem dito. Que ideia ficou mais clara?"

const NEW_MOON_ON_NATAL_VENUS_EN =
  "Today's new moon meets your Venus, which relates to what you enjoy, value, and seek in relationships. A new interest may catch your attention. What would you like to explore?"

const NEW_MOON_ON_NATAL_VENUS_ES =
  'Hoy la luna nueva coincide con tu Venus, relacionada con lo que disfrutas, valoras y buscas en tus relaciones. Puede que empieces a interesarte por algo sin saber todavía por qué. ¿Hay algo que te esté apeteciendo explorar?'

const NEW_MOON_ON_NATAL_VENUS_PT_BR =
  "A lua nova se encontra com sua Vênus, ligada ao que você gosta e valoriza. Talvez um novo interesse chame sua atenção. O que você gostaria de conhecer melhor?"

const FULL_MOON_ON_NATAL_VENUS_EN =
  "Today's full moon reaches your Venus, which relates to what you enjoy, value, and seek in relationships. You may see a long-held wish more clearly. What have you wanted for a while?"

const FULL_MOON_ON_NATAL_VENUS_ES =
  'Hoy la luna llena alcanza tu Venus, relacionada con lo que disfrutas, valoras y buscas en tus relaciones. Puede que reconozcas con más claridad algo que llevas tiempo queriendo. ¿Has visto más claro qué deseas estos días?'

const FULL_MOON_ON_NATAL_VENUS_PT_BR =
  "A lua cheia ilumina sua Vênus, ligada ao que você gosta e valoriza. Talvez um desejo antigo fique mais claro. O que você percebe que quer?"

const NEW_MOON_ON_NATAL_MARS_EN =
  "Today's new moon meets your Mars, which relates to your drive to act. You may want to begin something before you have a full plan. What would you like to take a first step toward?"

const NEW_MOON_ON_NATAL_MARS_ES =
  'Hoy la luna nueva coincide con tu Marte, relacionado con tu impulso para actuar. Puede que notes ganas de empezar algo aunque todavía no sepas cómo. ¿Hay algo que te gustaría empezar a hacer esta semana?'

const NEW_MOON_ON_NATAL_MARS_PT_BR =
  "A lua nova se encontra com seu Marte, ligado à sua vontade de agir. Talvez você queira começar algo, mesmo sem ter um plano completo. O que merece um primeiro passo?"

const FULL_MOON_ON_NATAL_MARS_EN =
  "Today's full moon reaches your Mars, which relates to your drive to act. A direction you have been considering may become clearer. Is there something you now know you want to do, even if you have not started?"

const FULL_MOON_ON_NATAL_MARS_ES =
  'Hoy la luna llena alcanza tu Marte, relacionado con tu impulso para actuar. Puede que tengas más clara una dirección que llevabas tiempo considerando. ¿Hay algo que ahora sabes que quieres hacer, aunque aún no hayas dado el paso?'

const FULL_MOON_ON_NATAL_MARS_PT_BR =
  "A lua cheia ilumina seu Marte, ligado à sua vontade de agir. Talvez uma direção fique mais clara. O que você quer fazer com essa percepção?"

const NEW_MOON_ON_NATAL_SUN_WINDOW_EN =
  "These days, the new moon meets your Sun, which relates to how you show up and what gives you energy. You may want to express a new side of yourself. What would you like to show this week?"

const NEW_MOON_ON_NATAL_SUN_WINDOW_ES =
  'Estos días la luna nueva coincide con tu Sol, relacionado con cómo te muestras y tu vitalidad. Puede que notes ganas de empezar a mostrarte de otra manera. ¿Hay algo de ti que quieras empezar a expresar esta semana?'

const NEW_MOON_ON_NATAL_SUN_WINDOW_PT_BR =
  "Durante estes dias, a lua nova se encontra com seu Sol, ligado à forma como você se mostra. Talvez você queira começar a se apresentar de outro jeito. O que está começando para você?"

const FULL_MOON_ON_NATAL_SUN_WINDOW_EN =
  "These days, the full moon reaches your Sun, which relates to how you show up and what gives you energy. You may see a familiar part of yourself more clearly. What have you noticed about how you present yourself this week?"

const FULL_MOON_ON_NATAL_SUN_WINDOW_ES =
  'Estos días la luna llena alcanza tu Sol, relacionado con cómo te muestras y tu vitalidad. Puede que veas con más claridad una parte de ti que ya conocías. ¿Has descubierto algo sobre cómo te muestras esta semana?'

const FULL_MOON_ON_NATAL_SUN_WINDOW_PT_BR =
  "Durante estes dias, a lua cheia ilumina seu Sol, ligado à forma como você se mostra. Talvez você veja com mais clareza algo sobre si. O que percebe agora?"

const NEW_MOON_ON_NATAL_MOON_WINDOW_EN =
  "These days, the new moon meets your Moon, which relates to how you feel. This happens about once a year. You may notice a feeling or need that wants your attention again. Is there something you would like to express this week?"

const NEW_MOON_ON_NATAL_MOON_WINDOW_ES =
  'Estos días la luna nueva coincide con tu Luna, relacionada con cómo te sientes. Este encuentro ocurre aproximadamente una vez al año. Puede que notes que una necesidad emocional vuelve a pedirte atención. ¿Hay algo que te gustaría empezar a expresar esta semana?'

const NEW_MOON_ON_NATAL_MOON_WINDOW_PT_BR =
  "Durante estes dias, a lua nova se encontra com sua Lua, ligada ao que você sente. Esse encontro acontece mais ou menos uma vez por ano. Há algum sentimento ao qual queira dar um novo começo?"

const FULL_MOON_ON_NATAL_MOON_WINDOW_EN =
  "These days, the full moon reaches your Moon, which relates to how you feel. This happens about once a year. A feeling you have noticed for a while may become clearer. What do you understand better about it now?"

const FULL_MOON_ON_NATAL_MOON_WINDOW_ES =
  'Estos días la luna llena alcanza tu Luna, relacionada con cómo te sientes. Este encuentro ocurre aproximadamente una vez al año. Puede que identifiques mejor un sentimiento que llevabas tiempo notando. ¿Hay algo que ahora entiendas mejor sobre lo que sientes?'

const FULL_MOON_ON_NATAL_MOON_WINDOW_PT_BR =
  "Durante estes dias, a lua cheia ilumina sua Lua, ligada ao que você sente. Esse encontro acontece mais ou menos uma vez por ano. O que ficou mais claro para você?"

const NEW_MOON_ON_NATAL_MERCURY_WINDOW_EN =
  "These days, the new moon meets your Mercury, which relates to thinking and communication. You may be starting to understand an idea that is still hard to explain. What would you like to think through or say differently?"

const NEW_MOON_ON_NATAL_MERCURY_WINDOW_ES =
  'Estos días la luna nueva coincide con tu Mercurio, relacionado con cómo piensas y te comunicas. Puede que estés empezando a entender una idea que aún no sabes explicar. ¿Hay algo que te gustaría pensar o decir de otra manera?'

const NEW_MOON_ON_NATAL_MERCURY_WINDOW_PT_BR =
  "Durante estes dias, a lua nova se encontra com seu Mercúrio, ligado ao pensamento e às palavras. Talvez uma ideia esteja começando a tomar forma. O que você gostaria de explorar?"

const FULL_MOON_ON_NATAL_MERCURY_WINDOW_EN =
  "These days, the full moon reaches your Mercury, which relates to thinking and communication. Something you have said recently may make more sense now. Have you understood a recent conversation in a new way?"

const FULL_MOON_ON_NATAL_MERCURY_WINDOW_ES =
  'Estos días la luna llena alcanza tu Mercurio, relacionado con cómo piensas y te comunicas. Puede que una frase que has repetido últimamente cobre otro sentido. ¿Has entendido de otra manera algo que dijiste hace poco?'

const FULL_MOON_ON_NATAL_MERCURY_WINDOW_PT_BR =
  "Durante estes dias, a lua cheia ilumina seu Mercúrio, ligado ao pensamento e às palavras. Talvez você entenda melhor algo que tem dito. Que ideia ficou mais clara?"

const NEW_MOON_ON_NATAL_VENUS_WINDOW_EN =
  "These days, the new moon meets your Venus, which relates to what you enjoy, value, and seek in relationships. A new interest may catch your attention. What would you like to explore?"

const NEW_MOON_ON_NATAL_VENUS_WINDOW_ES =
  'Estos días la luna nueva coincide con tu Venus, relacionada con lo que disfrutas, valoras y buscas en tus relaciones. Puede que empieces a interesarte por algo sin saber todavía por qué. ¿Hay algo que te esté apeteciendo explorar?'

const NEW_MOON_ON_NATAL_VENUS_WINDOW_PT_BR =
  "Durante estes dias, a lua nova se encontra com sua Vênus, ligada ao que você gosta e valoriza. Talvez um novo interesse chame sua atenção. O que você gostaria de conhecer melhor?"

const FULL_MOON_ON_NATAL_VENUS_WINDOW_EN =
  "These days, the full moon reaches your Venus, which relates to what you enjoy, value, and seek in relationships. You may see a long-held wish more clearly. What have you wanted for a while?"

const FULL_MOON_ON_NATAL_VENUS_WINDOW_ES =
  'Estos días la luna llena alcanza tu Venus, relacionada con lo que disfrutas, valoras y buscas en tus relaciones. Puede que reconozcas con más claridad algo que llevas tiempo queriendo. ¿Has visto más claro qué deseas estos días?'

const FULL_MOON_ON_NATAL_VENUS_WINDOW_PT_BR =
  "Durante estes dias, a lua cheia ilumina sua Vênus, ligada ao que você gosta e valoriza. Talvez um desejo antigo fique mais claro. O que você percebe que quer?"

const NEW_MOON_ON_NATAL_MARS_WINDOW_EN =
  "These days, the new moon meets your Mars, which relates to your drive to act. You may want to begin something before you have a full plan. What would you like to take a first step toward?"

const NEW_MOON_ON_NATAL_MARS_WINDOW_ES =
  'Estos días la luna nueva coincide con tu Marte, relacionado con tu impulso para actuar. Puede que notes ganas de empezar algo aunque todavía no sepas cómo. ¿Hay algo que te gustaría empezar a hacer esta semana?'

const NEW_MOON_ON_NATAL_MARS_WINDOW_PT_BR =
  "Durante estes dias, a lua nova se encontra com seu Marte, ligado à sua vontade de agir. Talvez você queira começar algo, mesmo sem ter um plano completo. O que merece um primeiro passo?"

const FULL_MOON_ON_NATAL_MARS_WINDOW_EN =
  "These days, the full moon reaches your Mars, which relates to your drive to act. A direction you have been considering may become clearer. Is there something you now know you want to do, even if you have not started?"

const FULL_MOON_ON_NATAL_MARS_WINDOW_ES =
  'Estos días la luna llena alcanza tu Marte, relacionado con tu impulso para actuar. Puede que tengas más clara una dirección que llevabas tiempo considerando. ¿Hay algo que ahora sabes que quieres hacer, aunque aún no hayas dado el paso?'

const FULL_MOON_ON_NATAL_MARS_WINDOW_PT_BR =
  "Durante estes dias, a lua cheia ilumina seu Marte, ligado à sua vontade de agir. Talvez uma direção fique mais clara. O que você quer fazer com essa percepção?"

const TEMPLATE_BASE = {
  type: 'lunar-event-on-natal' as const,
  windowClass: 'lunar' as const,
  weight: 0.5,
  cooldownDays: 14,
}

export const lunarEventNewMoonOnNatalSun: LunarEventOnNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'lunar-event-new-moon-on-natal-sun',
  event: 'new-moon',
  natalTarget: 'sun',
  copy: {
    full: { default: { en: NEW_MOON_ON_NATAL_SUN_EN, es: NEW_MOON_ON_NATAL_SUN_ES, 'pt-br': NEW_MOON_ON_NATAL_SUN_PT_BR }, window: { en: NEW_MOON_ON_NATAL_SUN_WINDOW_EN, es: NEW_MOON_ON_NATAL_SUN_WINDOW_ES, 'pt-br': NEW_MOON_ON_NATAL_SUN_WINDOW_PT_BR } },


  },
  captionLine: {
    en: "A new moon is meeting your Sun today — how you show up, your vitality, not the day's mood.",
    es: 'La luna nueva coincide con tu Sol y puede señalar un comienzo en cómo te muestras.',
    'pt-br':
      "A lua nova se encontra com seu Sol, ligado à forma como você se mostra.",
  },
}

export const lunarEventFullMoonOnNatalSun: LunarEventOnNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'lunar-event-full-moon-on-natal-sun',
  event: 'full-moon',
  natalTarget: 'sun',
  copy: {
    full: { default: { en: FULL_MOON_ON_NATAL_SUN_EN, es: FULL_MOON_ON_NATAL_SUN_ES, 'pt-br': FULL_MOON_ON_NATAL_SUN_PT_BR }, window: { en: FULL_MOON_ON_NATAL_SUN_WINDOW_EN, es: FULL_MOON_ON_NATAL_SUN_WINDOW_ES, 'pt-br': FULL_MOON_ON_NATAL_SUN_WINDOW_PT_BR } },


  },
  captionLine: {
    en: "A full moon has reached your Sun today — how you show up, your vitality, not the day's mood.",
    es: 'La luna llena alcanza tu Sol y puede ayudarte a ver con más claridad cómo te muestras.',
    'pt-br': "A lua cheia ilumina seu Sol, ligado à forma como você se mostra.",
  },
}

export const lunarEventNewMoonOnNatalMoon: LunarEventOnNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'lunar-event-new-moon-on-natal-moon',
  event: 'new-moon',
  natalTarget: 'moon',
  copy: {
    full: { default: { en: NEW_MOON_ON_NATAL_MOON_EN, es: NEW_MOON_ON_NATAL_MOON_ES, 'pt-br': NEW_MOON_ON_NATAL_MOON_PT_BR }, window: { en: NEW_MOON_ON_NATAL_MOON_WINDOW_EN, es: NEW_MOON_ON_NATAL_MOON_WINDOW_ES, 'pt-br': NEW_MOON_ON_NATAL_MOON_WINDOW_PT_BR } },


  },
  captionLine: {
    en: 'A new moon is meeting your Moon — how you feel, your inner weather, what settles you.',
    es: 'La luna nueva coincide con tu Luna y puede señalar un cambio en cómo te sientes.',
    'pt-br': "A lua nova se encontra com sua Lua, ligada ao que você sente.",
  },
}

export const lunarEventFullMoonOnNatalMoon: LunarEventOnNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'lunar-event-full-moon-on-natal-moon',
  event: 'full-moon',
  natalTarget: 'moon',
  copy: {
    full: { default: { en: FULL_MOON_ON_NATAL_MOON_EN, es: FULL_MOON_ON_NATAL_MOON_ES, 'pt-br': FULL_MOON_ON_NATAL_MOON_PT_BR }, window: { en: FULL_MOON_ON_NATAL_MOON_WINDOW_EN, es: FULL_MOON_ON_NATAL_MOON_WINDOW_ES, 'pt-br': FULL_MOON_ON_NATAL_MOON_WINDOW_PT_BR } },


  },
  captionLine: {
    en: 'A full moon has reached your Moon — how you feel, your inner weather, at its clearest.',
    es: 'La luna llena alcanza tu Luna y puede ayudarte a entender mejor lo que sientes.',
    'pt-br': "A lua cheia ilumina sua Lua, ligada ao que você sente.",
  },
}

export const lunarEventNewMoonOnNatalMercury: LunarEventOnNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'lunar-event-new-moon-on-natal-mercury',
  event: 'new-moon',
  natalTarget: 'mercury',
  copy: {
    full: { default: { en: NEW_MOON_ON_NATAL_MERCURY_EN, es: NEW_MOON_ON_NATAL_MERCURY_ES, 'pt-br': NEW_MOON_ON_NATAL_MERCURY_PT_BR }, window: { en: NEW_MOON_ON_NATAL_MERCURY_WINDOW_EN, es: NEW_MOON_ON_NATAL_MERCURY_WINDOW_ES, 'pt-br': NEW_MOON_ON_NATAL_MERCURY_WINDOW_PT_BR } },


  },
  captionLine: {
    en: 'A new moon is meeting your Mercury — words, the way you think, the small everyday things.',
    es: 'La luna nueva coincide con tu Mercurio y puede traer otra forma de pensar o hablar.',
    'pt-br': "A lua nova se encontra com seu Mercúrio, ligado ao pensamento e às palavras.",
  },
}

export const lunarEventFullMoonOnNatalMercury: LunarEventOnNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'lunar-event-full-moon-on-natal-mercury',
  event: 'full-moon',
  natalTarget: 'mercury',
  copy: {
    full: { default: { en: FULL_MOON_ON_NATAL_MERCURY_EN, es: FULL_MOON_ON_NATAL_MERCURY_ES, 'pt-br': FULL_MOON_ON_NATAL_MERCURY_PT_BR }, window: { en: FULL_MOON_ON_NATAL_MERCURY_WINDOW_EN, es: FULL_MOON_ON_NATAL_MERCURY_WINDOW_ES, 'pt-br': FULL_MOON_ON_NATAL_MERCURY_WINDOW_PT_BR } },


  },
  captionLine: {
    en: 'A full moon has reached your Mercury — words, the way you think, the small everyday things.',
    es: 'La luna llena alcanza tu Mercurio y puede aclarar algo que has pensado o dicho.',
    'pt-br': "A lua cheia ilumina seu Mercúrio, ligado ao pensamento e às palavras.",
  },
}

export const lunarEventNewMoonOnNatalVenus: LunarEventOnNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'lunar-event-new-moon-on-natal-venus',
  event: 'new-moon',
  natalTarget: 'venus',
  copy: {
    full: { default: { en: NEW_MOON_ON_NATAL_VENUS_EN, es: NEW_MOON_ON_NATAL_VENUS_ES, 'pt-br': NEW_MOON_ON_NATAL_VENUS_PT_BR }, window: { en: NEW_MOON_ON_NATAL_VENUS_WINDOW_EN, es: NEW_MOON_ON_NATAL_VENUS_WINDOW_ES, 'pt-br': NEW_MOON_ON_NATAL_VENUS_WINDOW_PT_BR } },


  },
  captionLine: {
    en: 'A new moon is meeting your Venus — what you enjoy, what you value, who you return to.',
    es: 'La luna nueva coincide con tu Venus y puede despertar un interés nuevo.',
    'pt-br': "A lua nova se encontra com sua Vênus, ligada ao que você gosta e valoriza.",
  },
}

export const lunarEventFullMoonOnNatalVenus: LunarEventOnNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'lunar-event-full-moon-on-natal-venus',
  event: 'full-moon',
  natalTarget: 'venus',
  copy: {
    full: { default: { en: FULL_MOON_ON_NATAL_VENUS_EN, es: FULL_MOON_ON_NATAL_VENUS_ES, 'pt-br': FULL_MOON_ON_NATAL_VENUS_PT_BR }, window: { en: FULL_MOON_ON_NATAL_VENUS_WINDOW_EN, es: FULL_MOON_ON_NATAL_VENUS_WINDOW_ES, 'pt-br': FULL_MOON_ON_NATAL_VENUS_WINDOW_PT_BR } },


  },
  captionLine: {
    en: 'A full moon has reached your Venus — what you enjoy, what you value, who you return to.',
    es: 'La luna llena alcanza tu Venus y puede aclarar lo que deseas o valoras.',
    'pt-br': "A lua cheia ilumina sua Vênus, ligada ao que você gosta e valoriza.",
  },
}

export const lunarEventNewMoonOnNatalMars: LunarEventOnNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'lunar-event-new-moon-on-natal-mars',
  event: 'new-moon',
  natalTarget: 'mars',
  copy: {
    full: { default: { en: NEW_MOON_ON_NATAL_MARS_EN, es: NEW_MOON_ON_NATAL_MARS_ES, 'pt-br': NEW_MOON_ON_NATAL_MARS_PT_BR }, window: { en: NEW_MOON_ON_NATAL_MARS_WINDOW_EN, es: NEW_MOON_ON_NATAL_MARS_WINDOW_ES, 'pt-br': NEW_MOON_ON_NATAL_MARS_WINDOW_PT_BR } },


  },
  captionLine: {
    en: 'A new moon is meeting your Mars today — your drive, how you push forward.',
    es: 'La luna nueva coincide con tu Marte y puede despertar ganas de actuar.',
    'pt-br': "A lua nova se encontra com seu Marte, ligado à vontade de agir.",
  },
}

export const lunarEventFullMoonOnNatalMars: LunarEventOnNatalTemplate = {
  ...TEMPLATE_BASE,
  id: 'lunar-event-full-moon-on-natal-mars',
  event: 'full-moon',
  natalTarget: 'mars',
  copy: {
    full: { default: { en: FULL_MOON_ON_NATAL_MARS_EN, es: FULL_MOON_ON_NATAL_MARS_ES, 'pt-br': FULL_MOON_ON_NATAL_MARS_PT_BR }, window: { en: FULL_MOON_ON_NATAL_MARS_WINDOW_EN, es: FULL_MOON_ON_NATAL_MARS_WINDOW_ES, 'pt-br': FULL_MOON_ON_NATAL_MARS_WINDOW_PT_BR } },


  },
  captionLine: {
    en: 'A full moon has reached your Mars today — your drive, how you push forward.',
    es: 'La luna llena alcanza tu Marte y puede aclarar hacia dónde quieres actuar.',
    'pt-br': "A lua cheia ilumina seu Marte, ligado à vontade de agir.",
  },
}
