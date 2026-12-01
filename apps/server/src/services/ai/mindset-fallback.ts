import type { SupportedLocale } from '@tides/translations'
import type { AiInsightResult } from './parse-ai-json'

type TimeOfDay = 'morning' | 'afternoon' | 'evening' | 'night'

export const mindsetFallback: Record<
  TimeOfDay,
  Record<SupportedLocale, AiInsightResult>
> = {
  morning: {
    en: {
      title: 'At the start of the day',
      body: "You recorded how you feel this morning without writing more. That's okay. You don't have to explain anything right now.",
    },
    es: {
      title: 'Al empezar el día',
      body: 'Esta mañana has registrado cómo te sientes sin escribir más. Está bien dejarlo así. No tienes que explicar nada si no te apetece.',
    },
    'pt-br': {
      title: 'No começo do dia',
      body: 'Você registrou como se sente nesta manhã sem escrever mais. Tudo bem deixar assim. Não precisa explicar nada agora.',
    },
  },
  afternoon: {
    en: {
      title: 'In the afternoon',
      body: "You recorded how you feel without adding details. That's enough for now. You can carry on with your afternoon at your own pace.",
    },
    es: {
      title: 'A mitad del día',
      body: 'Has registrado cómo te sientes sin dar más detalles. Con eso basta por ahora. Puedes seguir con tu tarde sin tener que explicar nada.',
    },
    'pt-br': {
      title: 'O meio do dia',
      body: 'Você registrou como se sente sem dar mais detalhes. Isso basta por enquanto. Pode seguir com a tarde no seu ritmo.',
    },
  },
  evening: {
    en: {
      title: 'At the end of the day',
      body: "You recorded how you feel without writing more. This moment still counts without an explanation.",
    },
    es: {
      title: 'Al final de la tarde',
      body: 'Hoy has registrado cómo te sientes sin escribir mucho más. No hace falta encontrar las palabras para que este momento cuente.',
    },
    'pt-br': {
      title: 'No fim da tarde',
      body: 'Você registrou como se sente sem escrever mais. Este momento conta mesmo sem uma explicação.',
    },
  },
  night: {
    en: {
      title: 'Tonight',
      body: "You recorded how you feel without saying much more. That's enough for today. The rest can wait.",
    },
    es: {
      title: 'Esta noche',
      body: 'Has registrado cómo te sientes sin decir mucho más. Con eso basta por hoy. Puedes dejar el resto para otro momento.',
    },
    'pt-br': {
      title: 'Nesta noite',
      body: 'Você registrou como se sente sem dizer muito mais. Isso basta por hoje. O resto pode ficar para outro momento.',
    },
  },
}

export type MindsetFallbackInput = {
  locale: SupportedLocale
  timeOfDay: TimeOfDay
}

export const buildMindsetFallback = (input: MindsetFallbackInput): AiInsightResult =>
  mindsetFallback[input.timeOfDay][input.locale]
