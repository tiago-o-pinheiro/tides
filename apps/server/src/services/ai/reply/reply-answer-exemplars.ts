import type { SupportedLocale } from '@tides/translations'

export type ReplyAnswerExemplar = {
  entry: string
  reading: { title: string; paragraphs: readonly string[]; question: string | null }
  turnOne: { reply: string; answer: string | null }
  turnTwo: string
  labels?: readonly string[]
  earlier?: readonly { when: string; sentences: readonly string[] }[]
  observations?: readonly { statement: string; evidence: string }[]
  output: { kind: 'answer' | 'close'; text: string }
}

export const REPLY_ANSWER_EXEMPLARS: Record<SupportedLocale, readonly ReplyAnswerExemplar[]> = {
  es: [
    {
      entry: 'Me han ofrecido una plaza en Valencia. Mi pareja tiene ganas de ir. A mí me cuesta dejar el huerto de mi abuelo; los domingos voy a regarlo.',
      reading: {
        title: 'La plaza en Valencia y el huerto',
        paragraphs: ['Te han ofrecido una plaza en Valencia y tu pareja tiene ganas de ir. A ti te cuesta dejar el huerto de tu abuelo, donde riegas los domingos.'],
        question: '¿Quién podría ocuparse del huerto de tu abuelo?',
      },
      turnOne: {
        reply: 'No sé si el huerto lo puede llevar mi primo Hugo.',
        answer: 'Quizá Hugo, tu primo, pueda llevar el huerto de tu abuelo.',
      },
      turnTwo: '¿Qué me sugieres, con lo que ya me conoces?',
      labels: ['Hugo', 'el huerto'],
      output: {
        kind: 'answer',
        text: 'En tus palabras hay dos posibilidades: que Hugo lleve el huerto, como has apuntado hace un momento, o ir los domingos a regarlo. Cualquiera de las dos puede servir, o ninguna.',
      },
    },
    {
      entry: 'Hoy la reunión con Ana se ha ido alargando y no he dicho lo que quería decir sobre el reparto de tareas.',
      reading: {
        title: 'La reunión con Ana',
        paragraphs: ['La reunión con Ana se ha alargado y lo que querías decir sobre el reparto de tareas se ha quedado sin decir.'],
        question: '¿Qué querías decirle a Ana sobre el reparto de tareas?',
      },
      turnOne: {
        reply: 'Me habría gustado decirle que me toca demasiado de lo del cliente.',
        answer: 'Te habría gustado decirle a Ana que el cliente te toca demasiado.',
      },
      turnTwo: 'Dime qué hago con esto, tú que sabes cómo soy.',
      earlier: [{ when: 'hace dos semanas', sentences: ['No dije lo de las vacaciones.'] }],
      observations: [
        { statement: 'Últimamente, tus días parecen hablar menos de expresarte.', evidence: 'en 4 entradas, a lo largo de 2 lunas' },
      ],
      output: {
        kind: 'answer',
        text: 'Si te encaja, una posibilidad es decirle a Ana lo que has escrito en tu primera respuesta: que te toca demasiado de lo del cliente. También puedes dejarla.',
      },
    },
    {
      entry: 'Hoy la reunión con Ana se ha ido alargando y no he dicho lo que quería decir sobre el reparto de tareas.',
      reading: {
        title: 'La reunión con Ana',
        paragraphs: ['La reunión con Ana se ha alargado y lo que querías decir sobre el reparto de tareas se ha quedado sin decir.'],
        question: '¿Qué querías decirle a Ana sobre el reparto de tareas?',
      },
      turnOne: {
        reply: 'Me habría gustado decirle que me toca demasiado de lo del cliente.',
        answer: 'Te habría gustado decirle a Ana que el cliente te toca demasiado.',
      },
      turnTwo: 'Creo que lo hablo mañana.',
      output: { kind: 'close', text: 'Quizá mañana, lo que hoy se ha quedado sin decir en la reunión con Ana.' },
    },
  ],
  'pt-br': [
    {
      entry: 'Minha mãe faz setenta anos e eu não sei o que dar de presente. Ela gosta de plantas e de lembrar das viagens que fazia com meu pai.',
      reading: {
        title: 'O presente dos setenta anos',
        paragraphs: ['Sua mãe faz setenta anos e você não sabe o que dar de presente. Ela gosta de plantas e de lembrar das viagens que fazia com seu pai.'],
        question: 'Qual dessas viagens ela mais lembra?',
      },
      turnOne: {
        reply: 'Pensei numa foto da viagem a Paraty, mas não sei se ela ia gostar.',
        answer: 'Uma foto da viagem a Paraty talvez encaixe nas viagens que ela fazia com seu pai, se ela gostar.',
      },
      turnTwo: 'O que você sugere, com o que já sabe de mim?',
      earlier: [{ when: 'há duas semanas', sentences: ['Minha mãe sempre fala da casa de Paraty.'] }],
      observations: [
        { statement: 'Os dias que falam de cuidar dos outros costumam pesar mais.', evidence: 'em 5 registros, ao longo de 2 luas' },
      ],
      output: {
        kind: 'answer',
        text: 'Dá pra tirar duas possibilidades das suas palavras: a foto da viagem a Paraty, que você pensou na primeira resposta, ou uma planta, de que ela gosta, como você escreveu hoje. Podem ser as duas possibilidades, ou nenhuma.',
      },
    },
    {
      entry: 'Não consigo decidir se aceito o convite do Rafa pra passar o réveillon na praia. Tenho um jantar marcado com meus avós no dia 30.',
      reading: {
        title: 'O réveillon e o jantar do dia 30',
        paragraphs: ['O Rafa te convidou para passar o réveillon na praia, e no dia 30 você tem um jantar marcado com seus avós.'],
        question: 'Até quando você precisa responder ao Rafa?',
      },
      turnOne: {
        reply: 'Talvez dê pra viajar depois do jantar.',
        answer: 'Talvez dê pra viajar depois do jantar com seus avós no dia 30.',
      },
      turnTwo: 'Então o que você acha que eu devo fazer?',
      output: {
        kind: 'answer',
        text: 'Dá pra tirar duas possibilidades dessas palavras: viajar depois do jantar do dia 30, como você pensou, ou ir só ao jantar dos seus avós. Qualquer uma pode servir, ou nenhuma das duas.',
      },
    },
    {
      entry: 'Não consigo decidir se aceito o convite do Rafa pra passar o réveillon na praia. Tenho um jantar marcado com meus avós no dia 30.',
      reading: {
        title: 'O réveillon e o jantar do dia 30',
        paragraphs: ['O Rafa te convidou para passar o réveillon na praia, e no dia 30 você tem um jantar marcado com seus avós.'],
        question: 'Até quando você precisa responder ao Rafa?',
      },
      turnOne: {
        reply: 'Talvez dê pra viajar depois do jantar.',
        answer: 'Talvez dê pra viajar depois do jantar com seus avós no dia 30.',
      },
      turnTwo: 'Valeu, vou pensar.',
      output: { kind: 'close', text: 'O convite do Rafa e o jantar do dia 30, lado a lado, por hoje.' },
    },
  ],
  en: [
    {
      entry: "Haven't started the pottery course I paid for. Every Tuesday something comes up. Today it was a late train.",
      reading: {
        title: 'The pottery course, unstarted',
        paragraphs: ["You paid for the pottery course and haven't started it. Every Tuesday something comes up, and today it was a late train."],
        question: 'Which Tuesday was meant to be the first class?',
      },
      turnOne: {
        reply: 'Maybe I could go to the Thursday group instead.',
        answer: "Maybe the Thursday group is the pottery course that the Tuesdays don't get in the way of.",
      },
      turnTwo: 'What would you suggest, given what you know about me?',
      earlier: [{ when: 'a week ago', sentences: ["Missed Tuesday's swim."] }],
      observations: [
        { statement: 'Days that touch on choosing for yourself tend to feel heavier.', evidence: 'from 6 check-ins, across 2 moons' },
      ],
      output: {
        kind: 'answer',
        text: "One possibility is the Thursday group you named in your first reply, for the pottery course you wrote you haven't started on Tuesdays. It is yours to take or leave.",
      },
    },
    {
      entry: "My sister wants me to come for the whole of August. I'd like to go for part of it. Don't know how to say so.",
      reading: {
        title: "August at my sister's",
        paragraphs: ["Your sister wants you to come for the whole of August, and you'd like to go for part of it."],
        question: 'How much of August would feel right?',
      },
      turnOne: {
        reply: "Maybe ten days, if she'd be fine with that.",
        answer: "Ten days in August, if she'd be fine with that, could be the part you'd like to go for.",
      },
      turnTwo: 'Can you tell me what to say to her?',
      output: {
        kind: 'answer',
        text: "From your first reply, one wording is: \"I'd like to come for ten days in August, if you'd be fine with that.\" It is yours to use or leave.",
      },
    },
    {
      entry: "My sister wants me to come for the whole of August. I'd like to go for part of it. Don't know how to say so.",
      reading: {
        title: "August at my sister's",
        paragraphs: ["Your sister wants you to come for the whole of August, and you'd like to go for part of it."],
        question: 'How much of August would feel right?',
      },
      turnOne: {
        reply: "Maybe ten days, if she'd be fine with that.",
        answer: "Ten days in August, if she'd be fine with that, could be the part you'd like to go for.",
      },
      turnTwo: "Thanks, I'll think about the ten days.",
      output: { kind: 'close', text: "Ten days in August, at your sister's, still to think about." },
    },
  ],
}
