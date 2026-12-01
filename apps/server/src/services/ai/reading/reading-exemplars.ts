import type { SupportedLocale } from '@tides/translations'
import { momentLine, wordLine, type MomentForPrompt } from '../daily-prompt-lines'

export type ReadingExemplar = {
  moment: MomentForPrompt
  descriptor: string
  intensity: number
  size: 'short' | 'medium' | 'long'
  entry: string
  earlier?: { letter: string; when: string; sentences: readonly string[] }
  reading: string
}

export const READING_EARLIER_HEADER =
  'Earlier, in their words (picked because they share something with today; you decide whether it is the same matter):'

const READING_EXEMPLARS: Record<SupportedLocale, readonly ReadingExemplar[]> = {
  es: [
    {
      moment: { weekday: 'tuesday', partOfDay: 'night', localTime: '22:15', minutesFromSunrise: null, minutesFromSunset: null },
      descriptor: 'dividido',
      intensity: 4,
      size: 'medium',
      entry: `Marta me ha invitado a su casa de Cadaqués el fin de semana del 15 y me apetece muchísimo, llevo meses sin salir de Madrid. Pero ese sábado se muda mi hermana y le dije que iría a ayudarla con las cajas. Todavía no le he dicho nada de lo de Marta. Ella dice que con el coche de Raúl se las apaña. Lo de las cajas toca con algo más, pero no sé con qué.`,
      reading: `{"care": false, "strands": ["toca con algo más", "le dije que iría", "con el coche de Raúl se las apaña"], "title": "Cadaqués el 15, mudanza el sábado", "paragraphs": ["Tu hermana dice que con el coche de Raúl se las apaña.", "Puede que ese «algo más» tenga que ver con lo que le dijiste: que ella se las apañe con las cajas no cambia que le dijiste que irías."], "echo": null, "question": "¿Lo que le dijiste dependía de que necesitara ayuda con las cajas?"}`,
    },
    {
      moment: { weekday: 'thursday', partOfDay: 'afternoon', localTime: '18:40', minutesFromSunrise: null, minutesFromSunset: null },
      descriptor: 'pensativo',
      intensity: 3,
      size: 'medium',
      entry: `Hoy he llamado a mi padre. No hemos hablado del piso, solo de su rodilla. Al colgar me he quedado un rato con el teléfono en la mano. Me ha contado que el fisio le ha dado cita para el jueves.`,
      earlier: { letter: 'A', when: 'hace tres semanas', sentences: [`Mi padre quiere vender el piso de la abuela y no sé cómo decirle que no quiero.`, `Dejé el teléfono sobre la mesa y no lo llamé.`] },
      reading: `{"care": false, "strands": ["he llamado a mi padre", "no hemos hablado del piso", "el teléfono en la mano"], "title": "La llamada, sin el piso", "paragraphs": ["Hoy has hablado por teléfono con tu padre.", "Ahora la llamada ya está hecha, y en ella no habéis hablado del piso ni de si quieres venderlo."], "echo": {"same": "la llamada a tu padre por el piso de la abuela", "ref": "A2", "lead": "Hace tres semanas, tu padre quería vender el piso de la abuela.", "after": 1}, "question": "¿Lo que querías decir del piso sigue siendo que no quieres venderlo?"}`,
    },
    {
      moment: { weekday: 'sunday', partOfDay: 'night', localTime: '21:50', minutesFromSunrise: null, minutesFromSunset: null },
      descriptor: 'contento',
      intensity: 4,
      size: 'medium',
      entry: `Hoy he terminado de pintar la estantería, verde salvia, y la he puesto junto a la ventana. Los libros ya caben. He cenado en el suelo, mirándola. Lo de pintarla me ha llevado tres tardes seguidas.`,
      reading: `{"care": false, "strands": ["terminado de pintar la estantería", "los libros ya caben", "cenado en el suelo"], "title": "La estantería verde junto a la ventana", "paragraphs": ["Has terminado de pintar la estantería de verde salvia y la has puesto junto a la ventana. Los libros ya caben, y has cenado en el suelo, mirándola."], "echo": null, "question": "El verde salvia, ¿cómo lo has elegido?"}`,
    },
    {
      moment: { weekday: 'wednesday', partOfDay: 'afternoon', localTime: '17:30', minutesFromSunrise: null, minutesFromSunset: null },
      descriptor: 'tranquilo',
      intensity: 2,
      size: 'short',
      entry: `Día de lluvia. He comido en casa.`,
      reading: `{"care": false, "strands": ["día de lluvia", "comido en casa"], "title": "Lluvia y comida en casa", "paragraphs": ["Día de lluvia, y has comido en casa."], "echo": null, "question": null}`,
    },
  ],
  'pt-br': [
    {
      moment: { weekday: 'wednesday', partOfDay: 'night', localTime: '21:30', minutesFromSunrise: null, minutesFromSunset: null },
      descriptor: 'dividido',
      intensity: 4,
      size: 'medium',
      entry: `Os vizinhos me pediram pra assumir a administração do prédio e eu disse que ia pensar até sexta. Gosto de saber que confiam em mim. Só de imaginar reunião de condomínio, porém, já me dá preguiça. Tem alguma coisa nesse convite que ainda não entendi.`,
      reading: `{"care": false, "strands": ["gosto de saber que confiam em mim", "reunião de condomínio", "alguma coisa nesse convite"], "title": "A administração do prédio", "paragraphs": ["Os vizinhos te pediram pra assumir a administração do prédio.", "Talvez essa «alguma coisa nesse convite» seja que a confiança deles já veio com o pedido; as reuniões só viriam com o sim."], "echo": null, "question": "O que fica por decidir até sexta, se a confiança deles já veio com o pedido?"}`,
    },
    {
      moment: { weekday: 'sunday', partOfDay: 'afternoon', localTime: '16:20', minutesFromSunrise: null, minutesFromSunset: null },
      descriptor: 'aliviado',
      intensity: 3,
      size: 'medium',
      entry: `Escrevi uma frase do discurso da Bia: "A Bia chegava antes de todo mundo." Gostei dela. O resto não veio. A Bia me mandou mensagem perguntando como vai o discurso e eu só respondi com um emoji.`,
      earlier: { letter: 'A', when: 'há duas semanas', sentences: [`Falta um mês pro casamento da Bia e eu ainda não escrevi uma linha do discurso.`, `Abri o caderno, olhei pra página em branco e fechei.`] },
      reading: `{"care": false, "strands": ["uma frase do discurso da Bia", "Gostei dela", "O resto não veio"], "title": "Uma frase pro discurso da Bia", "paragraphs": ["Você escreveu uma frase do discurso da Bia e gostou dela.", "A página já não está em branco; na sua resposta à Bia, essa frase ainda não apareceu."], "echo": {"same": "o discurso do casamento da Bia", "ref": "A2", "lead": "Há duas semanas faltava um mês pro casamento da Bia.", "after": 1}, "question": "O que a Bia sabe dessa frase?"}`,
    },
    {
      moment: { weekday: 'saturday', partOfDay: 'afternoon', localTime: '17:10', minutesFromSunrise: null, minutesFromSunset: null },
      descriptor: 'leve',
      intensity: 4,
      size: 'medium',
      entry: `Fui de bicicleta até a feira, comprei manga e pastel e encontrei a dona Neide, que me deu uma muda de manjericão. Almocei na varanda com o sol batendo nos pés. Voltei pra casa com as sacolas penduradas no guidão.`,
      reading: `{"care": false, "strands": ["uma muda de manjericão", "almocei na varanda", "o sol batendo nos pés"], "title": "A feira e a muda de manjericão", "paragraphs": ["Bicicleta até a feira, manga e pastel, e a dona Neide te deu uma muda de manjericão. Depois, almoço na varanda, com o sol batendo nos pés."], "echo": null, "question": "Onde vai ficar a muda de manjericão?"}`,
    },
    {
      moment: { weekday: 'tuesday', partOfDay: 'night', localTime: '20:40', minutesFromSunrise: null, minutesFromSunset: null },
      descriptor: 'cansado',
      intensity: 3,
      size: 'short',
      entry: `Dia corrido. Cheguei tarde.`,
      reading: `{"care": false, "strands": ["dia corrido", "cheguei tarde"], "title": "Dia corrido, chegando tarde", "paragraphs": ["Dia corrido, e você chegou tarde."], "echo": null, "question": null}`,
    },
  ],
  en: [
    {
      moment: { weekday: 'thursday', partOfDay: 'night', localTime: '21:05', minutesFromSunrise: null, minutesFromSunset: null },
      descriptor: 'hopeful',
      intensity: 4,
      size: 'medium',
      entry: `Went by the shelter and met a grey dog called Pepper. I keep thinking about her. My lease says no pets, and the landlord is always travelling; I've never met him. I haven't asked anyone anything.`,
      reading: `{"care": false, "strands": ["I keep thinking about her", "my lease says no pets", "haven't asked anyone anything"], "title": "Pepper and the lease", "paragraphs": ["Your lease says no pets.", "Maybe the lease's no and an answer from the landlord are not the same thing; you haven't asked him about Pepper, so his answer is still unknown."], "echo": null, "question": "Would an answer from the landlord settle anything the lease hasn't already settled?"}`,
    },
    {
      moment: { weekday: 'wednesday', partOfDay: 'evening', localTime: '19:30', minutesFromSunrise: null, minutesFromSunset: null },
      descriptor: 'unsure',
      intensity: 3,
      size: 'medium',
      entry: `Joss texted: "coffee Thursday?" I said yes. Didn't mention the argument, and neither did she. She suggested six o'clock, and I said that works. The whole exchange took about two minutes, while sitting on the bus. I don't know what saying yes has settled.`,
      earlier: { letter: 'A', when: 'a week ago', sentences: [`Haven't heard from Joss since the argument at her birthday.`, `Typed a message, deleted it, put the phone in a drawer.`] },
      reading: `{"care": false, "strands": ["what saying yes has settled", "I said yes", "neither did she"], "title": "Coffee with Joss on Thursday", "paragraphs": ["You've said yes to coffee with Joss on Thursday.", "Maybe your «what saying yes has settled» goes as far as Thursday at six; neither of you has mentioned the argument."], "echo": {"same": "Joss and the argument at her birthday", "ref": "A2", "lead": "A week ago you hadn't heard from Joss since the argument at her birthday.", "after": 1}, "question": "Does saying yes settle only the coffee, or also something about the argument?"}`,
    },
    {
      moment: { weekday: 'sunday', partOfDay: 'night', localTime: '20:15', minutesFromSunrise: null, minutesFromSunset: null },
      descriptor: 'content',
      intensity: 4,
      size: 'medium',
      entry: `Rain all morning so I stayed in and made lentil soup, with too much cumin and it was perfect. Rang Gran; she told me the story of the red bicycle again and I let her. Slept with the window open.`,
      reading: `{"care": false, "strands": ["lentil soup, with too much cumin", "the story of the red bicycle", "I let her"], "title": "Lentil soup and Gran's bicycle", "paragraphs": ["Rain all morning, so you stayed in and made lentil soup, with too much cumin, and it was perfect.", "Gran told you the story of the red bicycle again, and you let her."], "echo": null, "question": "How does the story of the red bicycle start?"}`,
    },
    {
      moment: { weekday: 'monday', partOfDay: 'evening', localTime: '19:05', minutesFromSunrise: null, minutesFromSunset: null },
      descriptor: 'flat',
      intensity: 2,
      size: 'short',
      entry: `Long meeting. Home by seven.`,
      reading: `{"care": false, "strands": ["long meeting", "home by seven"], "title": "A long meeting, home by seven", "paragraphs": ["A long meeting, and home by seven."], "echo": null, "question": null}`,
    },
  ],
}

const renderExemplar = (locale: SupportedLocale, exemplar: ReadingExemplar): string => {
  const header = [
    momentLine(exemplar.moment, locale),
    wordLine(exemplar.descriptor, exemplar.intensity),
    `Size: ${exemplar.size}`,
  ].filter((line): line is string => line !== null)
  const blocks = [header.join('\n'), `Today they wrote:\n<<<\n${exemplar.entry}\n>>>`]
  if (exemplar.earlier) {
    const { letter, when, sentences } = exemplar.earlier
    blocks.push(
      [
        READING_EARLIER_HEADER,
        `[${letter}] ${when}`,
        ...sentences.map((sentence, index) => `${letter}${index + 1} "${sentence}"`),
      ].join('\n'),
    )
  }
  return `Input:\n${blocks.join('\n\n')}\nReading: ${exemplar.reading}`
}

export const readingExemplarsFor = (locale: SupportedLocale): string =>
  READING_EXEMPLARS[locale].map((exemplar) => renderExemplar(locale, exemplar)).join('\n\n')

export const readingExemplarData = (locale: SupportedLocale): readonly ReadingExemplar[] => READING_EXEMPLARS[locale]
