import { describe, expect, it } from 'vitest'
import { hypotheticalDropped, invalidTextRules, timePurposeAdded, ungroundedContentWords } from './reply-guards'
import { unsupportedContent } from './reply-grounding'
import { parseReplyJson } from './parse-reply-json'
import { REPLY_EXEMPLARS } from './reply-prompt-text'

const failures = [
  {
    locale: 'es',
    entry: 'Hoy he pasado la mañana en el jardín botánico. Me ha gustado el paseo y he vuelto a casa a comer.',
    replyNow: 'Las dalias estaban abiertas y he visto una tortuga junto al estanque. Ha sido un buen día.',
    text: 'Las dalias que viste abiertas en el jardín botánico siguen sin aparecer en tu paseo de hoy.',
  },
  {
    locale: 'es',
    entry: 'Ayer Leire me trajo una caja de libros. No le dije cuándo podría devolvérsela.',
    replyNow: 'Me habría gustado decirle que necesito hasta el viernes. No le dije nada.',
    text: 'Le dijiste a Leire que necesitas la caja hasta el viernes.',
  },
  {
    locale: 'en',
    entry: "I talked to my brother today about Gran's flat. He wants to sell it now and I'm not sure I'm ready for it to go.",
    replyNow: 'That I need a couple more months.',
    text: "You need a couple more months to deal with the sale.",
  },
  {
    locale: 'pt-br',
    entry: 'Hoje falei com meu irmão sobre o apartamento da vó. Ele quer vender logo e eu não sei se estou pronto pra isso.',
    replyNow: 'Que preciso de uns dois meses.',
    text: 'Você precisa de uns dois meses para lidar com a venda do apartamento da vó.',
  },
  {
    locale: 'pt-br',
    entry: 'Vi uma vaga na aula de marcenaria de sábado. Ainda não escrevi para a oficina.',
    replyNow: 'Talvez eu escreva para a oficina na terça, se eu tiver coragem.',
    text: 'A vaga na aula de marcenaria de sábado ainda está esperando seu contato com a oficina.',
  },
  {
    locale: 'pt-br',
    entry: 'Minha chefe me pediu pra liderar o projeto de Recife. Falei que sim na hora e agora não tenho certeza.',
    replyNow: 'Não sei, sinceramente.',
    text: 'Você falou que sim para liderar o projeto de Recife e agora não sabe o que mudaria essa resposta.',
  },
] as const

const goodV8 = [
  {
    locale: 'es',
    entry: 'He visto que hay plazas en el coro de los jueves. Todavía no he escrito para preguntar.',
    replyNow: 'Quizá escriba al coro el martes, si me atrevo.',
    text: 'Quizá escribas al coro el martes, si te atreves.',
  },
  {
    locale: 'es',
    entry: 'Estoy agotada. Esta semana he dormido poco y mi compañera Irene me ha dejado el informe a medias.',
    replyNow: 'Falta la parte de las cifras. ¿Tú qué harías, se lo pido a Irene o lo termino yo?',
    text: 'Falta la parte de las cifras en el informe que te dejó Irene.',
  },
  {
    locale: 'es',
    entry: 'No encuentro la entrada del concierto. He mirado en el abrigo.',
    replyNow: 'He mirado en la mochila, no sé dónde más puede estar.',
    text: 'Has mirado en la mochila sin encontrar la entrada del concierto, tras mirar en el abrigo.',
  },
  {
    locale: 'pt-br',
    entry: 'Ontem a Renata trouxe uma caixa de discos. Não falei nada sobre quando devolver.',
    replyNow: 'Gostaria de ter dito que preciso ficar com ela até sexta. Não falei nada pra Renata.',
    text: 'Você gostaria de ter dito para a Renata que precisa ficar com a caixa de discos até sexta.',
  },
  {
    locale: 'pt-br',
    entry: 'Estou esgotada. Dormi pouco a semana toda e minha colega Irene deixou o relatório pela metade.',
    replyNow: 'Falta a parte dos números. O que você faria, peço pra Irene ou termino eu?',
    text: 'Falta a parte dos números no relatório que a Irene deixou pela metade.',
  },
  {
    locale: 'en',
    entry: "I saw a notice for a Saturday swimming group. I haven't contacted them.",
    replyNow: "Maybe I'll email the swimming group on Tuesday, if I dare.",
    text: 'You might email the Saturday swimming group on Tuesday, if you dare.',
  },
  {
    locale: 'en',
    entry: "Yesterday Quinn brought over a box of maps. I didn't say when I could return it.",
    replyNow: "I would have liked to say I need it until Friday. I didn't tell Quinn anything.",
    text: 'You would have liked to say you need the box of maps until Friday.',
  },
  {
    locale: 'en',
    entry: "I can't find my library card. I've looked in my coat pocket.",
    replyNow: "I've checked my backpack, I don't know where else it could be.",
    text: "You've checked your backpack after looking in your coat pocket and still can't find the library card.",
  },
] as const

describe('[ungrounded-content] recorded failures and supported answers', () => {
  it.each(failures)('rejects $locale invention: $text', ({ locale, entry, replyNow, text }) => {
    expect(invalidTextRules(text, replyNow, locale, entry)).toContain('ungrounded-content')
    expect(parseReplyJson(JSON.stringify({ text }), { locale, entry, replyNow })).toBeNull()
  })

  it.each(goodV8)('serves supported $locale v8 answer: $text', ({ locale, entry, replyNow, text }) => {
    expect(invalidTextRules(text, replyNow, locale, entry)).toEqual([])
    expect(parseReplyJson(JSON.stringify({ text }), { locale, entry, replyNow })).toBe(text)
  })

  it.each(['es', 'pt-br', 'en'] as const)('accepts every current %s exemplar', (locale) => {
    for (const { entry, replyNow, text } of REPLY_EXEMPLARS[locale]) {
      expect(invalidTextRules(text, replyNow, locale, entry)).toEqual([])
    }
  })
})

describe('[ungrounded-content] lexical boundary', () => {
  it.each([
    ['es', 'NÚRIA necesita 123456 días.', 'Núria necesito 123456 días.'],
    ['pt-br', 'Você precisa de 123456 dias com João.', 'Preciso de 123456 dias com João.'],
    ['en', "You've checked 123456 maps with Quinn.", "I've checked 123456 maps with Quinn."],
  ] as const)('folds %s accents and person, preserves names and numbers', (locale, text, replyNow) => {
    expect(invalidTextRules(text.normalize('NFD'), replyNow, locale)).toEqual([])
    expect(invalidTextRules(text.replace('123456', '123457'), replyNow, locale)).toContain('ungrounded-content')
  })

  it.each([
    ['es', 'La mochila trae claridad.', 'He mirado en la mochila.'],
    ['pt-br', 'A caixa oferece clareza.', 'Olhei na caixa.'],
    ['en', 'Your backpack brings clarity.', 'I checked my backpack.'],
    ['es', 'Encuentras la entrada.', 'He mirado la mochila.'],
    ['en', 'You check the Reading-only archive.', 'I checked my backpack.'],
  ] as const)('rejects unlicensed %s content: %s', (locale, text, replyNow) => {
    expect(invalidTextRules(text, replyNow, locale)).toContain('ungrounded-content')
  })

  it.each([
    ['es', 'Tu mochila y tus llaves, todavía.', 'Mi mochila y mis llaves.'],
    ['pt-br', 'Sua caixa e seus discos, ainda.', 'Minha caixa e meus discos.'],
    ['en', 'Your box and your maps, still.', 'My box and my maps.'],
  ] as const)('allows %s possessives and linking words', (locale, text, replyNow) => {
    expect(invalidTextRules(text, replyNow, locale)).toEqual([])
  })
})

describe('[ungrounded-content] grammatical recombination', () => {
  it.each([
    ['es', 'Necesitas unos días para devolver la caja.', 'Necesito unos días.', 'Voy a devolver la caja.'],
    ['es', 'Necesitas unos días antes de que tu hermana venda la casa.', 'Necesito unos días.', 'Mi hermana venda la casa antes de que vuelva.'],
    ['pt-br', 'Você precisa de dois meses para lidar com a venda.', 'Preciso de dois meses.', 'Para lidar com a venda.'],
    ['en', 'You need two months before the flat is sold.', 'I need two months.', 'Before the flat is sold.'],
    ['en', 'You need two months to deal with the sale.', 'I need two months.', 'To deal with the sale.'],
    ['es', 'Para devolver la caja necesitas un mes.', 'Necesito un mes.', 'Para devolver la caja.'],
    ['pt-br', 'Você precisa de um mês para lidar com a venda.', 'Preciso de um mês.', 'Para lidar com a venda.'],
    ['en', 'Before the flat is sold, you need two months.', 'I need two months.', 'Before the flat is sold.'],
  ] as const)('rejects a %s purpose link the reply never supplied, even when the entry has the words: %s', (locale, text, replyNow, entry) => {
    expect(invalidTextRules(text, replyNow, locale, entry)).toContain('ungrounded-content')
  })

  it.each([
    ['es', 'Necesitas unos días para devolver la caja.', 'Necesito unos días para devolver la caja.'],
    ['es', 'Necesitas unos días antes de que venda la casa.', 'Necesito unos días antes de que venda la casa.'],
    ['pt-br', 'Você precisa de dois meses para lidar com a venda.', 'Preciso de dois meses para lidar com a venda.'],
    ['en', 'You need two months to deal with the sale.', 'I need two months to deal with the sale.'],
    ['en', 'You need two months before the flat is sold.', 'I need two months before the flat is sold.'],
    ['es', 'Para devolver la caja necesitas un mes.', 'Para devolver la caja necesito un mes.'],
    ['en', 'Before the flat is sold, you need two months.', 'Before the flat is sold, I need two months.'],
    ['es', 'Te habría gustado decir que necesitas hasta el viernes.', 'Me habría gustado decir que necesito hasta el viernes.'],
    ['pt-br', 'Você gostaria de ter dito que precisa até sexta.', 'Gostaria de ter dito que preciso até sexta.'],
    ['en', 'You would have liked to say you need it until Friday.', 'I would have liked to say I need it until Friday.'],
  ] as const)('preserves an explicitly stated %s relation: %s', (locale, text, replyNow) => {
    expect(invalidTextRules(text, replyNow, locale)).toEqual([])
  })
})

describe('[ungrounded-content] two token classes', () => {
  it.each([
    ['es', 'La carta ofrece claridad.', 'La carta.'],
    ['pt-br', 'A carta oferece clareza.', 'A carta.'],
    ['en', 'The letter offers clarity.', 'The letter.'],
    ['es', 'Quemaste la carta.', 'La carta está en la mesa.'],
    ['es', 'Siempre dejas la carta en la mesa.', 'La carta está en la mesa.'],
    ['pt-br', 'Você queimou a carta.', 'A carta está na mesa.'],
    ['pt-br', 'Você sempre deixa a carta na mesa.', 'A carta está na mesa.'],
    ['en', 'You burned the letter.', 'The letter is on the table.'],
    ['en', 'You always leave the letter on the table.', 'The letter is on the table.'],
  ] as const)('rejects even one unsupported %s content word: %s', (locale, text, replyNow) => {
    expect(ungroundedContentWords(text, replyNow, locale).length).toBeGreaterThan(0)
    expect(invalidTextRules(text, replyNow, locale)).toContain('ungrounded-content')
  })

  it.each([
    ['es', 'Encaja y conecta con el sitio.', 'El sitio.', 2],
    ['pt-br', 'Encaixa e conecta com o lugar.', 'O lugar.', 2],
    ['en', 'It fits and connects to the room.', 'The room.', 2],
  ] as const)('allows up to two relational %s tokens: %s', (locale, text, replyNow, count) => {
    const unsupported = ungroundedContentWords(text, replyNow, locale)
    expect(unsupported.length).toBeGreaterThanOrEqual(1)
    expect(unsupported.length).toBeLessThanOrEqual(count)
    expect(invalidTextRules(text, replyNow, locale)).toEqual([])
  })

  it.each([
    ['es', 'Te mencionó la casa.', 'La casa.'],
    ['pt-br', 'Você mencionou a casa.', 'A casa.'],
    ['en', 'The answer is the house.', 'The house.'],
    ['es', 'Tu respuesta es la casa.', 'La casa.'],
    ['en', 'Your entry holds the house.', 'The house.'],
  ] as const)('rejects a meta word even as the only unsupported token in %s: %s', (locale, text, replyNow) => {
    expect(invalidTextRules(text, replyNow, locale)).toContain('ungrounded-content')
  })

  it.each([
    ['es', 'Encaja con el proyecto.', 'El proyecto.'],
    ['es', 'Conecta con el proyecto, combinaría con él.', 'El proyecto.'],
    ['es', 'Cambiaría el proyecto.', 'El proyecto.'],
    ['pt-br', 'Encaixa no projeto, combina com ele.', 'O projeto.'],
    ['pt-br', 'Mudaria o projeto.', 'O projeto.'],
    ['en', 'It fits the project, rather than changing it.', 'The project.'],
    ['en', 'The project connects and matches.', 'The project.'],
  ] as const)('treats connective verbs as relational, not factual, in %s: %s', (locale, text, replyNow) => {
    const unsupported = unsupportedContent(text, replyNow, locale)
    expect(unsupported.factual).toEqual([])
    expect(unsupported.relational.length).toBeGreaterThan(0)
  })

  it('rejects a third relational token and counts occurrences, not lemmas', () => {
    expect(invalidTextRules('Encaja con el hueco, conecta con él, combina con todo.', 'Un hueco.', 'es')).toContain('ungrounded-content')
    expect(invalidTextRules('Encaja, encaja, encaja.', 'Nada.', 'es')).toContain('ungrounded-content')
  })

  it('leaves personification to the prompt instead of recognizing fixture nouns', () => {
    const text = 'The envelope accompanies you.'
    expect(ungroundedContentWords(text, 'The envelope accompanies me.', 'en')).toEqual([])
    expect(invalidTextRules(text, 'The envelope accompanies me.', 'en')).toEqual([])
  })
})

const auxiliaryParadigms = [
  ['es', 'ser', 'soy eres es somos sois son era eramos fui fuiste fueron sere seriamos sea seais fueran fuese fuere siendo sido sed'],
  ['es', 'estar', 'estoy estas estan estaba estuve estuvieron estare estaria este estemos estuviera estuviese estuviere estando estado estad'],
  ['es', 'haber', 'he has ha hemos habeis han habia hube hubisteis hubieron habre habria haya hayamos hubieras hubiese hubiere habiendo habido habed'],
  ['es', 'tener', 'tengo tienes tiene tenemos teneis tienen tenia tuve tuvimos tuvieron tendre tendriamos tenga tuvieramos tuvieses tuviere ten tened teniendo tenido'],
  ['es', 'ir', 'voy vas va vamos vais van iba ibamos fui fueron ire iriais vaya vayais fueran fuere ve id yendo ido'],
  ['es', 'hacer', 'hago haces hace hacemos haceis hacen hacia hice hiciste hizo hicieron hare hariais haga hiciera hiciese hiciere haz haced haciendo hecho'],
  ['es', 'poder', 'puedo puedes puede podemos podeis pueden podia pude pudimos pudieron podre podriamos pueda podamos podais pudieran pudiesen pudiere poded pudiendo podido'],
  ['es', 'querer', 'quiero quieres quiere queremos quereis quieren queria quise quisiste quisieron querre querriais quiera queramos querais quisieran quisiese quisiere quered queriendo querido'],
  ['es', 'deber', 'debo debes debe debemos debeis deben debia debi debiste debio debieron debere deberiamos deba debieramos debiese debiere debed debiendo debido'],
  ['pt-br', 'ser', 'sou es e somos sois sao era eramos fui foste foi foram fora foramos serei seriamos seja sejais fosse fossem for formos sede sendo sido'],
  ['pt-br', 'estar', 'estou estas esta estamos estais estao estava estive esteve estiveram estivera estarei estariamos esteja estejamos estivesse estiver estando estado estai estares'],
  ['pt-br', 'ter', 'tenho tens tem temos tendes tinha tive tiveste teve tiveram tivera terei teriamos tenha tenhais tivesse tiver tendo tido tende teres'],
  ['pt-br', 'ir', 'vou vais vai vamos ides vao ia iamos fui foste foi foram fora irei iriamos va vades fosse for ide indo ido ires'],
  ['pt-br', 'fazer', 'faco fazes faz fazemos fazeis fazem fazia fiz fizeste fez fizeram fizera farei fariamos faca facais fizesse fizer faze fazei fazendo feito fazeres'],
  ['pt-br', 'poder', 'posso podes pode podemos podeis podem podia pude pudeste puderam pudera poderei poderiamos possa possais pudesse puder podendo podido poderes'],
  ['pt-br', 'querer', 'quero queres quer queremos quereis querem queria quis quiseste quiseram quisera quererei quereriamos queira queirais quisesse quiser quere querei querendo querido quereres'],
  ['en', 'auxiliaries', "am is are was were be been being have has had having do does did done doing can cannot will would could should might shall may must won't wouldn't shouldn't couldn't mightn't"],
] as const

describe('[ungrounded-content] grammar rather than topic vocabulary', () => {
  it.each(auxiliaryParadigms)('recognizes %s auxiliary forms of %s', (locale, _infinitive, forms) => {
    expect(ungroundedContentWords(forms, '', locale)).toEqual([])
  })

  it.each([
    ['es', 'nadas', 'nadando'],
    ['es', 'saltaste', 'saltar'],
    ['es', 'debatiste', 'debatir'],
    ['pt-br', 'pulou', 'pular'],
    ['pt-br', 'andei', 'andando'],
    ['pt-br', 'vendeu', 'vender'],
    ['en', 'baked', 'baking'],
    ['en', 'studies', 'studied'],
    ['en', 'stopped', 'stopping'],
    ['en', 'shared', 'sharing'],
  ] as const)('grounds unseen regular %s verb forms %s / %s', (locale, text, replyNow) => {
    expect(ungroundedContentWords(text, replyNow, locale)).toEqual([])
  })

  it.each([
    ['es', 'Mas pocos de aquellos pueden hacerlo, aunque ninguno quiera.', ''],
    ['pt-br', 'Alguns de voces poderiam fazer isso, mas ninguem quer.', ''],
    ['en', 'Most of you could do this, although nobody should have to.', ''],
    ['es', 'Ninguno de aquellos podria hacerlo, ni deberia.', ''],
    ['pt-br', 'Nenhum de voces poderia fazer isso, nem deveria.', ''],
    ['en', "Nobody should've or could've done this, and neither would've.", ''],
  ] as const)('recognizes %s quantifiers, conjunctions, pronouns and auxiliaries', (locale, text, replyNow) => {
    expect(ungroundedContentWords(text, replyNow, locale)).toEqual([])
  })
})

describe('[ungrounded-content] precise grounding context', () => {
  const esEntry = 'Hoy he hablado con mi hermana sobre la casa de mis padres. Quiere venderla ya y yo no sé si estoy listo para que se venda.'
  const esReply = 'Que necesito un par de meses más antes de decidir. Ella tiene prisa por lo del notario.'
  const enEntry = "I talked to my brother about Gran's flat. He wants to sell it now."
  const enReply = 'That I need a couple more months before deciding. He is in a hurry because of the solicitor.'
  const boxEntry = 'Ayer Leire me trajo una caja. No le dije cuándo podría devolverla.'
  const boxReply = 'Me habría gustado decirle que necesito hasta el viernes. No le dije nada.'

  it.each([
    ['es', 'Necesitas un par de meses más antes de decidir sobre la casa de tus padres.', esReply, esEntry],
    ['pt-br', 'Você precisa de uns dois meses antes de decidir sobre o apartamento da vó, mesmo que ele esteja com pressa por causa do cartório.', 'Que preciso de uns dois meses antes de decidir. Ele está com pressa por causa do cartório.', 'Hoje falei com meu irmão sobre o apartamento da vó.'],
    ['en', "You need a couple more months before deciding about Gran's flat, while your brother is in a hurry because of the solicitor.", enReply, enEntry],
    ['en', "You need a couple more months before deciding about Gran's flat.", enReply, enEntry],
    ['es', 'Que necesitas la caja hasta el viernes no se lo dijiste a Leire.', boxReply, boxEntry],
    ['es', 'Necesitas hasta el viernes.', boxReply, boxEntry],
    ['pt-br', 'Você precisa até sexta.', 'Gostaria de ter dito que preciso até sexta.', ''],
    ['en', 'You need it until Friday.', 'I would have liked to say I need it until Friday.', ''],
  ] as const)('serves faithful %s answer: %s', (locale, text, replyNow, entry) => {
    expect(invalidTextRules(text, replyNow, locale, entry)).toEqual([])
    expect(parseReplyJson(JSON.stringify({ text }), { locale, entry, replyNow })).toBe(text)
  })

  it.each([
    ['es', 'Necesitas hasta el viernes para devolver la caja que te trajo Leire.', boxReply, boxEntry],
    ['es', 'Necesitas unos días para devolver la caja.', 'Necesito unos días.', 'Voy a devolver la caja.'],
  ] as const)('rejects a purpose taken from the entry: %s', (locale, text, replyNow, entry) => {
    expect(invalidTextRules(text, replyNow, locale, entry)).toContain('ungrounded-content')
  })

  it.each([
    ['es', 'Te habría gustado decirle a tu hermana que necesitas un par de meses más antes de decidir sobre la casa de tus padres.', esReply, esEntry],
    ['pt-br', 'Você teria dito para a Marta que sente muito pela última discussão.', "I would have told Tomás I'm sorry about the last argument.", 'Hoje falei com o Tomás.'],
    ['en', "You don't know what would change your answer about leading the Seville project.", "I don't know, honestly.", 'My boss asked me about leading the Seville project. I said yes at once.'],
    ['es', 'Te habría gustado decirle que necesitas más tiempo.', 'Que necesito más tiempo.', ''],
  ] as const)('no longer lets the reading question or a reply language switch license %s words: %s', (locale, text, replyNow, entry) => {
    expect(invalidTextRules(text, replyNow, locale, entry)).toContain('ungrounded-content')
  })

  it.each([
    ['es', 'Un par de meses más es lo que necesitas para la venta de la casa de tus padres.', 'Que necesito un par de meses más.', esEntry, 'ungrounded-content'],
    ['en', 'You need a couple more months to deal with the sale.', 'That I need a couple more months.', enEntry, 'ungrounded-content'],
    ['es', 'Le dijiste a Leire que necesitas la caja hasta el viernes.', boxReply, boxEntry, 'ungrounded-content'],
    ['es', 'Te habría gustado decirle a Tomás que sientes lo del último argumento.', "I would have liked to tell Tomás I'm sorry about the last argument.", 'Hoy hablé con Tomás.', 'quarrel-calque'],
    ['es', 'Las dalias que viste abiertas en el jardín botánico siguen sin aparecer en tu paseo de hoy.', failures[0].replyNow, failures[0].entry, 'ungrounded-content'],
  ] as const)('rejects defective %s answer: %s', (locale, text, replyNow, entry, rule) => {
    expect(invalidTextRules(text, replyNow, locale, entry)).toContain(rule)
    expect(parseReplyJson(JSON.stringify({ text }), { locale, entry, replyNow })).toBeNull()
  })

  it.each([
    ['es', 'Necesitas dos meses sobre la venta.', 'Necesito dos meses.'],
    ['es', 'Necesitas dos meses por la venta.', 'Necesito dos meses.'],
    ['en', 'You need two months about the sale.', 'I need two months.'],
    ['en', 'You need two months for the sale.', 'I need two months.'],
  ] as const)('does not treat non-purpose %s prepositions as links: %s', (locale, text, replyNow) => {
    expect(ungroundedContentWords(text, replyNow, locale)).toHaveLength(1)
    expect(timePurposeAdded(text, replyNow, locale)).toBe(false)
  })

  it('still rejects a translated reply answered in the wrong locale', () => {
    expect(parseReplyJson(JSON.stringify({ text: 'You need two months before deciding about the argument.' }), {
      locale: 'es', entry: '', replyNow: 'I need two months before deciding about the argument.',
    })).toBeNull()
  })

  it.each([
    ['es', 'dijiste', 'dije'],
    ['es', 'dijo', 'dije'],
    ['es', 'contaste', 'conté'],
    ['pt-br', 'disse', 'disse'],
    ['pt-br', 'falou', 'falei'],
    ['pt-br', 'contou', 'contei'],
    ['en', 'told', 'told'],
    ['en', 'said', 'said'],
    ['en', "you've told", 'told'],
  ] as const)('catches only asserted %s speech with %s', (locale, speech, sourceSpeech) => {
    const frame = { es: 'Me habría gustado decir.', 'pt-br': 'Gostaria de ter dito.', en: 'I would have liked to say.' }[locale]
    const negation = { es: 'no', 'pt-br': 'não', en: 'not' }[locale]
    const replyNow = `${frame} ${sourceSpeech} Marta.`
    expect(hypotheticalDropped(`Marta ${speech}.`, replyNow, locale)).toBe(true)
    expect(hypotheticalDropped(`Marta ${negation} ${speech}.`, replyNow, locale)).toBe(false)
  })

  it.each([
    ['es', 'para'], ['es', 'antes de'], ['es', 'antes de que'],
    ['pt-br', 'para'], ['pt-br', 'pra'], ['pt-br', 'antes de'],
    ['en', 'to'], ['en', 'to deal with'], ['en', 'in order to'], ['en', 'before'], ['en', 'so that'],
  ] as const)('checks both novelty conditions for %s purpose marker %s', (locale, marker) => {
    const need = { es: 'Necesito dos meses.', 'pt-br': 'Preciso de dois meses.', en: 'I need two months.' }[locale]
    const linked = { es: 'conectar', 'pt-br': 'conectar', en: 'connect' }[locale]
    const text = `${need} ${marker} ${linked}.`
    expect(invalidTextRules(text, need, locale)).toContain('ungrounded-content')
    expect(invalidTextRules(text, `${need} ${marker} ${linked}`, locale)).toEqual([])
    expect(invalidTextRules(text, need, locale, `${marker} ${linked}`)).toContain('ungrounded-content')
  })

  it.each([
    ['es', 'La discusión con Andrés fue por quién firma el contrato, y él habla encima.', 'Discutí con Andrés por lo del alquiler. Me quedé con la sensación de que él no me escucha.', 'En realidad no fue por dinero, fue por quién firma el contrato. Y no es que no me escuche, es que habla encima.'],
    ['es', 'No fue por dinero, sino por quién firma el contrato, y Andrés habla encima.', 'Discutí con Andrés por lo del alquiler. Me quedé con la sensación de que él no me escucha.', 'En realidad no fue por dinero, fue por quién firma el contrato. Y no es que no me escuche, es que habla encima.'],
    ['pt-br', 'Não foi por dinheiro, e sim por quem assina o contrato com o André.', 'Discuti com o André por causa do aluguel. Fiquei com a impressão de que ele não me escuta.', 'Na verdade não foi por dinheiro, foi por quem assina o contrato. E não é que ele não me escute, ele fala por cima.'],
    ['en', "It wasn't about money, it was about whose name is on the contract, and he talks over you.", "I argued with Andrew about the rent. I came away feeling he doesn't listen to me.", "Actually it wasn't about money, it was about whose name is on the contract. And it's not that he doesn't listen, he talks over me."],
  ] as const)('serves the supported %s contrast without repeating the opener', (locale, text, entry, replyNow) => {
    expect(invalidTextRules(text, replyNow, locale, entry)).toEqual([])
    expect(parseReplyJson(JSON.stringify({ text }), { locale, entry, replyNow })).toBe(text)
  })
})
