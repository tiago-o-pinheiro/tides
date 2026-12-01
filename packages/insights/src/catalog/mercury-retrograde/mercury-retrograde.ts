import type { MercuryRetrogradeTemplate } from '../../types'

const PRE_SHADOW_EN =
  "Mercury has not turned retrograde yet, but this may be a time to pay closer attention to your words. You might reread a message before sending it. Is there something you'd like to express more carefully today?"

const PRE_SHADOW_ES =
  'El ambiente de estos días puede invitarte a prestar más atención a lo que dices. Mercurio aún no ha empezado a retrogradar. Puede que releas un mensaje antes de enviarlo. ¿Hay algo que quieras expresar con más cuidado hoy?'

const PRE_SHADOW_CA =
  'L’ambient d’aquests dies porta una mica més d’atenció del que és habitual. Encara no ha canviat res — és només el preludi tranquil. Potser et trobes rellegint un missatge abans d’enviar-lo. Hi ha alguna cosa avui que et demana una mica més de cura en com ho dius?'

const PRE_SHADOW_PT_BR =
  "Nestes dias, talvez você preste mais atenção às palavras antes de falar. Nada mudou ainda; este é o começo do período de revisão. Há alguma mensagem que queira reler antes de enviar?"

const STATIONING_RX_EN =
  "Mercury is beginning to move retrograde, a period for review. You may pause before responding. Is there something you would rather think through first?"

const STATIONING_RX_ES =
  'Mercurio empieza a retrogradar. Durante este período de repaso, puede que hagas una pausa antes de responder. ¿Hay algo que prefieras pensar un poco más?'

const STATIONING_RX_CA =
  'El cel diu que les paraules poden costar una mica més aquests dies. Potser et quedes amb alguna cosa a mig dir, just abans de deixar-la anar. Quines paraules sents que no acaben de sortir ara mateix?'

const STATIONING_RX_PT_BR =
  "Mercúrio está começando a retrogradar, um período de revisão. Talvez você precise de uma pausa antes de responder. Há algo que prefere pensar mais um pouco?"

const MID_RX_EN =
  "Mercury is retrograde, a period for review. An old conversation may come to mind. Is there something you understand differently now?"

const MID_RX_ES =
  'El ambiente de estos días puede traer a la memoria conversaciones pasadas. Mercurio sigue retrógrado, un período de repaso. Puede que recuerdes algo que alguien dijo hace tiempo y lo entiendas de otra manera. ¿Hay alguna conversación a la que hayas vuelto estos días?'

const MID_RX_CA =
  'El silenci d’aquests dies sembla guardar converses antigues, les que creies ja tancades. És un període de repàs. Potser un nom en què feia temps que no pensaves et ve al cap del no-res. Quina veu t’ha estat tornant aquests dies, sense que l’hagis cridada?'

const MID_RX_PT_BR =
  "Mercúrio está retrógrado, um período de revisão. Uma conversa antiga pode voltar à sua cabeça. Há algo nela que você entende de outro jeito agora?"

const STATIONING_DIRECT_EN =
  "Mercury is starting to move forward again. You may feel ready to resume a conversation, slowly. What would you like to return to today?"

const STATIONING_DIRECT_ES =
  'El cielo sugiere que puede ser más fácil retomar una conversación con calma. Mercurio está dejando de retrogradar y el período de repaso empieza a terminar. Quizás envíes un mensaje que habías dejado pendiente. ¿Hay algo que te apetezca retomar hoy?'

const STATIONING_DIRECT_CA =
  'El cel diu que les coses poden començar a moure’s altre cop, encara que amb cautela al principi. És el gir d’aquest període de repàs. Potser per fi envies aquell missatge que tenies guardat. De tot el que has tingut en pausa, què sents que està a punt per moure’s avui?'

const STATIONING_DIRECT_PT_BR =
  "Mercúrio está voltando ao movimento direto. Talvez você consiga retomar uma conversa aos poucos. O que parece pronto para continuar?"

const POST_SHADOW_EN =
  "Mercury is moving forward through part of the zodiac it recently crossed. You may return to a familiar conversation with a different view. Has the way you express yourself changed?"

const POST_SHADOW_ES =
  'El ambiente de estos días puede resultarte familiar. Mercurio ya avanza de nuevo por una parte del zodiaco que recorrió antes. Puede que ahora digas algo de otra manera, después de haberlo pensado. ¿Ha cambiado algo en cómo expresas lo que sientes estos días?'

const POST_SHADOW_CA =
  'L’ambient d’aquests dies porta un retorn a terreny conegut. L’etapa més lenta i cautelosa ja ha quedat enrere. Potser comences la mateixa frase que vas començar el mes passat, i aquesta vegada surt diferent. Què hi ha a la teva pròpia veu que darrerament et sona diferent?'

const POST_SHADOW_PT_BR =
  "O período de revisão está acabando. Talvez você volte a uma conversa conhecida com outra perspectiva. O que mudou no seu jeito de dizer isso?"

const TEMPLATE_BASE = {
  type: 'mercury-retrograde' as const,
  windowClass: 'retrograde' as const,
  weight: 0.3,
  cooldownDays: 14,
}

export const mercuryRetrogradePreShadow: MercuryRetrogradeTemplate = {
  ...TEMPLATE_BASE,
  id: 'mercury-retrograde-pre-shadow',
  station: 'pre-shadow',
  copy: {
    full: { default: { en: PRE_SHADOW_EN, es: PRE_SHADOW_ES, 'pt-br': PRE_SHADOW_PT_BR } },


  },
  captionLine: {
    en: 'You may pay closer attention to your words these days.',
    es: 'Estos días puede que prestes más atención a lo que dices.',
    'pt-br': "Nestes dias, talvez você preste mais atenção às palavras antes de falar.",
  },
}

export const mercuryRetrogradeStationingRx: MercuryRetrogradeTemplate = {
  ...TEMPLATE_BASE,
  id: 'mercury-retrograde-stationing-rx',
  station: 'stationing-rx',
  copy: {
    full: { default: { en: STATIONING_RX_EN, es: STATIONING_RX_ES, 'pt-br': STATIONING_RX_PT_BR } },


  },
}

export const mercuryRetrogradeMidRx: MercuryRetrogradeTemplate = {
  ...TEMPLATE_BASE,
  id: 'mercury-retrograde-mid-rx',
  station: 'mid-rx',
  copy: {
    full: { default: { en: MID_RX_EN, es: MID_RX_ES, 'pt-br': MID_RX_PT_BR } },


  },
  captionLine: {
    en: 'An old conversation may come to mind these days.',
  },
}

export const mercuryRetrogradeStationingDirect: MercuryRetrogradeTemplate = {
  ...TEMPLATE_BASE,
  id: 'mercury-retrograde-stationing-direct',
  station: 'stationing-direct',
  copy: {
    full: { default: { en: STATIONING_DIRECT_EN, es: STATIONING_DIRECT_ES, 'pt-br': STATIONING_DIRECT_PT_BR } },


  },
}

export const mercuryRetrogradePostShadow: MercuryRetrogradeTemplate = {
  ...TEMPLATE_BASE,
  id: 'mercury-retrograde-post-shadow',
  station: 'post-shadow',
  copy: {
    full: { default: { en: POST_SHADOW_EN, es: POST_SHADOW_ES, 'pt-br': POST_SHADOW_PT_BR } },


  },
}
