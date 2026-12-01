import { Models } from '@tides/models'

const { MOOD_INTENSITY } = Models
export type Station = keyof typeof MOOD_INTENSITY
export type Locale = 'en' | 'es' | 'pt-br'

export const STATION_WEIGHTS: Array<[Station, number]> = [
  ['calm', 0.22],
  ['steady', 0.34],
  ['restless', 0.24],
  ['heavy', 0.13],
  ['turbulent', 0.07],
]

export const DESCRIPTORS: Record<Locale, Record<Station, string>> = {
  en: {
    calm: 'Calm',
    steady: 'Steady',
    restless: 'Restless',
    heavy: 'Heavy',
    turbulent: 'Turbulent',
  },
  es: {
    calm: 'En calma',
    steady: 'Sereno',
    restless: 'Inquieto',
    heavy: 'Pesado',
    turbulent: 'Revuelto',
  },
  'pt-br': {
    calm: 'Em calma',
    steady: 'Estável',
    restless: 'Com inquietação',
    heavy: 'Com peso',
    turbulent: 'Com agitação',
  },
}

export const REFLECTIONS: Record<Locale, Record<Station, string[]>> = {
  en: {
    calm: [
      'Today felt calm.',
      'I had time to rest this morning.',
      'I felt comfortable without making big plans.',
      'I started the day without rushing.',
      'I had nothing urgent to sort out today.',
      'I enjoyed a quiet moment.',
    ],
    steady: [
      'It was a fairly steady day.',
      'I got on with my usual tasks.',
      'Nothing out of the ordinary happened.',
      'I felt like myself today.',
      'I could pay attention to the small things.',
      'I kept a steady pace today.',
    ],
    restless: [
      'I felt restless without knowing why.',
      'It was hard to focus.',
      'I wanted to get up and move around often.',
      'I wanted to do something different, but I was not sure what.',
      'I switched tasks several times.',
      'It took me a while to decide where to start.',
    ],
    heavy: [
      'Everything took a little more effort today.',
      'I moved more slowly than I wanted to.',
      'I had less energy than I needed.',
      'I still felt tired after resting.',
      'I did what I could today.',
      'It was a hard day, and I need to rest.',
    ],
    turbulent: [
      'I felt many different emotions today.',
      'My feelings changed several times.',
      'It was hard to find a calm moment.',
      'I reacted more strongly than usual.',
      'There were a lot of changes to deal with today.',
      'I did what I could to get through the day.',
    ],
  },
  es: {
    calm: [
      'Hoy he tenido un día tranquilo.',
      'He descansado un rato esta mañana.',
      'Me he sentido a gusto sin hacer grandes planes.',
      'He empezado la mañana sin prisas.',
      'Hoy no he tenido nada urgente que resolver.',
      'He disfrutado de un rato de calma.',
    ],
    steady: [
      'Ha sido un día bastante estable.',
      'He seguido con mis cosas sin muchos cambios.',
      'No ha pasado nada fuera de lo habitual.',
      'Hoy me he sentido bien.',
      'He podido prestar atención a los detalles.',
      'He mantenido mi ritmo durante el día.',
    ],
    restless: [
      'Hoy he sentido inquietud sin saber muy bien por qué.',
      'Me ha costado concentrarme.',
      'He tenido ganas de levantarme y moverme a menudo.',
      'He querido hacer algo distinto, aunque no sabía qué.',
      'He cambiado de tarea varias veces.',
      'Me ha costado decidir por dónde empezar.',
    ],
    heavy: [
      'Hoy todo me ha costado un poco más.',
      'He ido más despacio de lo que quería.',
      'He tenido menos fuerzas de las que necesitaba.',
      'He seguido con cansancio después de descansar.',
      'Hoy he hecho solo lo que he podido.',
      'He tenido un día difícil y necesito descansar.',
    ],
    turbulent: [
      'Hoy he tenido muchas emociones distintas.',
      'He pasado de una emoción a otra varias veces.',
      'Me ha costado encontrar un momento de calma.',
      'He reaccionado con más intensidad de la habitual.',
      'Ha sido un día de cambios difíciles de llevar.',
      'He hecho lo posible por terminar el día.',
    ],
  },
  'pt-br': {
    calm: [
      'Hoje tive um dia tranquilo.',
      'Consegui descansar um pouco pela manhã.',
      'Gostei de passar um tempo sem planos.',
      'Comecei o dia sem pressa.',
      'Não tive nada urgente para resolver hoje.',
      'Passei um tempo em calma.',
    ],
    steady: [
      'Foi um dia sem grandes mudanças.',
      'Segui com as minhas tarefas.',
      'Não aconteceu nada fora do comum.',
      'Hoje me senti bem.',
      'Consegui prestar atenção nos detalhes.',
      'Mantive meu ritmo durante o dia.',
    ],
    restless: [
      'Senti inquietação sem saber muito bem por quê.',
      'Tive dificuldade para me concentrar.',
      'Quis me levantar e me mexer várias vezes.',
      'Quis fazer algo diferente, mas não sabia o quê.',
      'Troquei de tarefa várias vezes.',
      'Demorei para decidir por onde começar.',
    ],
    heavy: [
      'Hoje tudo exigiu um pouco mais de mim.',
      'Fui mais devagar do que queria.',
      'Tive menos disposição do que precisava.',
      'Continuei com cansaço mesmo depois de descansar.',
      'Hoje fiz só o que consegui.',
      'Foi um dia difícil e preciso descansar.',
    ],
    turbulent: [
      'Senti muitas emoções diferentes hoje.',
      'Passei de uma emoção a outra várias vezes.',
      'Tive dificuldade para encontrar um momento de calma.',
      'Reagi com mais intensidade do que de costume.',
      'Foi difícil acompanhar as mudanças de hoje.',
      'Fiz o que pude para terminar o dia.',
    ],
  },
}
