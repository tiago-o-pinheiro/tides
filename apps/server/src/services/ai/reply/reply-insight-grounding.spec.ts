import { describe, expect, it } from 'vitest'
import { parseReplyJson } from './parse-reply-json'
import { invalidTextRules } from './reply-guards'
import { groundingViolated, unsupportedContent } from './reply-grounding'

const ENTRY =
  'Me han cambiado la entrevista de día. Si no me dan el puesto, me gustaría pedirme 2 años de paro para descansar y reorganizar mi vida.'
const REPLY_NOW =
  'Tomaría tiempo para encontrar un trabajo que me guste… dedicaría más tiempo a mis proyectos personales… una economía que dependa más de mí.'
const TARGET =
  'Encontrar un trabajo que te guste y dedicar tiempo a tus proyectos encajaría en esos dos años que has imaginado para reorganizar tu vida.'

const rulesFor = (text: string, replyNow = REPLY_NOW, entry = ENTRY) => invalidTextRules(text, replyNow, 'es', entry)

describe('[reply guards] the founder case', () => {
  it('Given the target answer, should pass every guard and parse', () => {
    expect(rulesFor(TARGET)).toEqual([])
    expect(parseReplyJson(JSON.stringify({ text: TARGET }), { locale: 'es', entry: ENTRY, replyNow: REPLY_NOW })).toBe(TARGET)
  })

  it('Given the target answer, should count only the relational and framing tokens as new', () => {
    const unsupported = unsupportedContent(TARGET, `${ENTRY} ${REPLY_NOW}`, 'es')
    expect(unsupported.factual).toEqual([])
    expect(unsupported.numbers).toEqual([])
    expect(unsupported.names).toEqual([])
    expect(unsupported.relational.length).toBeLessThanOrEqual(2)
    expect(groundingViolated(unsupported)).toBe(false)
  })

  it.each([
    ['an invented person', TARGET.replace('que has imaginado', 'que has imaginado con Marta')],
    ['an invented number', TARGET.replace('dos años', 'tres años')],
    ['a hardened hedge', TARGET.replace('dedicar tiempo a tus proyectos encajaría en', 'vas a dedicar tiempo a tus proyectos en')],
    ['a hardened future', 'Dedicarás tiempo a tus proyectos en esos dos años que has imaginado para reorganizar tu vida.'],
    ['two invented facts', TARGET.replace('proyectos', 'ahorros y viajes')],
    ['an invented meta word', TARGET.replace('que has imaginado', 'que mencionas')],
  ])('Given %s, should reject it', (_label, text) => {
    expect(rulesFor(text).length).toBeGreaterThan(0)
    expect(parseReplyJson(JSON.stringify({ text }), { locale: 'es', entry: ENTRY, replyNow: REPLY_NOW })).toBeNull()
  })

  it('Given a hardened hedge, should name hedge-made-decision', () => {
    expect(rulesFor('Vas a dedicar tiempo a tus proyectos personales en esos dos años que has imaginado.')).toContain(
      'hedge-made-decision',
    )
  })

  it('Given a hardened hedge but a reply that states the decision, should not name hedge-made-decision', () => {
    expect(
      invalidTextRules('Vas a dedicar tiempo a tus proyectos.', 'He decidido dedicar tiempo a mis proyectos.', 'es', ''),
    ).not.toContain('hedge-made-decision')
  })
})

describe('[reply guards] written and digit numbers', () => {
  const entry = 'Quiero 2 años de paro.'
  const reply = 'Quizá dos años me vendrían bien.'

  it.each([
    ['dos años', true],
    ['tres años', false],
    ['2 años', true],
    ['2 meses', false],
    ['3 años', false],
  ])('Given %s against 2 años, should be supported: %s', (quantity, supported) => {
    const unsupported = unsupportedContent(`Piensas en ${quantity}.`, `${entry} ${reply}`, 'es')
    expect(unsupported.numbers.length === 0).toBe(supported)
  })

  it('Given a written number the entry only wrote in digits, should treat them as the same value', () => {
    expect(unsupportedContent('Son dos años.', 'Son 2 años.', 'es').numbers).toEqual([])
    expect(unsupportedContent('Son 2 años.', 'Son dos años.', 'es').numbers).toEqual([])
    expect(unsupportedContent('Are two years.', 'It is 2 years.', 'en').numbers).toEqual([])
    expect(unsupportedContent('São dois anos.', 'São 2 anos.', 'pt-br').numbers).toEqual([])
  })

  it('Given a written number the person never gave, should not let it escape for having no digit', () => {
    expect(unsupportedContent('Son tres años.', 'Son dos años.', 'es').numbers).toEqual(['3'])
    expect(unsupportedContent('There were three years.', 'It was two years.', 'en').numbers).toEqual(['3'])
  })
})

describe('[reply guards] names and identity details', () => {
  it.each([
    ['es', 'Hablar con Nuria sobre las llaves.', 'Quiero hablar de las llaves con Núria.'],
    ['en', "Talk to Nuria's brother about the keys.", 'I want to talk about the keys with Nuria.'],
  ] as const)('Given a %s name written with other accents or a possessive, should match it by identity', (locale, text, source) => {
    expect(unsupportedContent(text, source, locale).names).toEqual([])
  })

  it.each([
    ['es', 'Hablar con Nuria sobre las llaves.', 'Quiero hablar de las llaves con Nuri.'],
    ['es', 'Hablar con Marta sobre las llaves.', 'Quiero hablar de las llaves con Marcos.'],
    ['en', 'Talk to Mabel about the keys.', 'I want to talk about the keys with Mabelle.'],
  ] as const)('Given a %s name that only shares a stem with the source, should reject it', (locale, text, source) => {
    expect(unsupportedContent(text, source, locale).names.length).toBe(1)
    expect(invalidTextRules(text, source, locale)).toContain('ungrounded-content')
  })
})

describe('[reply guards] hedges with conditional verbs', () => {
  it('Given a conditional reply and an answer that decides, should flag hedge-made-decision', () => {
    expect(invalidTextRules('Has decidido hablar con ella.', 'Hablaría con ella.', 'es', '')).toContain('hedge-made-decision')
    expect(invalidTextRules('Você decidiu falar com ela.', 'Falaria com ela.', 'pt-br', '')).toContain('hedge-made-decision')
    expect(invalidTextRules("You've decided to talk to her.", 'I would talk to her.', 'en', '')).toContain('hedge-made-decision')
  })

  it('Given a conditional reply and a conditional answer, should not flag it', () => {
    expect(invalidTextRules('Hablarías con ella.', 'Hablaría con ella.', 'es', '')).not.toContain('hedge-made-decision')
  })
})

describe('[reply guards] same verb, other person or tense', () => {
  it.each([
    ['es', 'Un trabajo que te guste.', 'Un trabajo que me guste.'],
    ['es', 'Has dicho que sí.', 'Dije que sí.'],
    ['es', 'Sientes lo de la discusión.', 'Siento lo de la discusión.'],
    ['pt-br', 'Você sente muito.', 'Sinto muito.'],
    ['pt-br', 'Você tinha dito que sim.', 'Disse que sim.'],
    ['en', 'You told her.', 'I told her.'],
    ['es', 'La última discusión.', 'El último argumento. Discutí.'],
  ] as const)('Given %s %j against %j, should find no unsupported word', (locale, text, source) => {
    const unsupported = unsupportedContent(text, source, locale)
    expect([...unsupported.factual, ...unsupported.relational]).toEqual([])
  })
})

describe('[reply guards] counterexamples from the code review', () => {
  it('Given an unsupported noun substituted for a supported one, should reject it', () => {
    expect(rulesFor(TARGET.replace('proyectos', 'ahorros'))).toContain('ungrounded-content')
    expect(rulesFor(TARGET.replace('proyectos', 'ahorros').replace('trabajo', 'viajes'))).toContain('ungrounded-content')
  })

  it('Given a changed place, should reject it and keep the faithful place', () => {
    expect(invalidTextRules('La carta está en tu habitación.', 'Sí, la carta.', 'es', 'La carta está en la mesa')).toContain('ungrounded-content')
    expect(invalidTextRules('La carta está en la mesa.', 'Sí, la carta.', 'es', 'La carta está en la mesa')).toEqual([])
  })

  it('Given an invented action and place, should reject it even with a leave verb and a place noun', () => {
    expect(invalidTextRules('You leave the letter in your room.', 'Yes, the letter.', 'en', 'The letter is on the table.')).toContain(
      'ungrounded-content',
    )
  })
})

describe('[reply guards] replies in another language than the entry', () => {
  it('Given a faithful translation of the reply, should pass with two unmatched content tokens', () => {
    expect(
      invalidTextRules('Has mirado en la mochila.', 'I looked in the backpack.', 'es', 'No encuentro la entrada.'),
    ).toEqual([])
  })

  it('Given a short foreign reply the language detector cannot classify, should still take the translation path', () => {
    expect(invalidTextRules('Has mirado en la mochila.', 'I looked in the backpack.', 'es', 'No encuentro la entrada.')).toEqual([])
    expect(invalidTextRules('Has mirado en la mochila azul.', 'Mochila.', 'es', 'No encuentro la entrada.')).toContain('ungrounded-content')
  })

  it('Given a translation with an invented name, should reject it', () => {
    expect(
      invalidTextRules('Has mirado en la mochila de Marta.', 'I looked in the backpack.', 'es', 'No encuentro la entrada.'),
    ).toContain('ungrounded-content')
  })

  it('Given a translation that adds three new content words, should reject it', () => {
    expect(
      invalidTextRules('Has mirado en la mochila azul grande.', 'I looked in the backpack.', 'es', 'No encuentro la entrada.'),
    ).toContain('ungrounded-content')
  })

  it('Given a translation with an invented number or a meta word, should reject it', () => {
    expect(invalidTextRules('Has mirado en tres mochilas.', 'I looked in the backpack.', 'es', 'No encuentro la entrada.')).toContain('ungrounded-content')
    expect(invalidTextRules('Has mirado en la mochila, como mencionas.', 'I looked in the backpack.', 'es', 'No encuentro la entrada.')).toContain('ungrounded-content')
  })

  it('Given a translated reply, should still apply the hedge check', () => {
    expect(invalidTextRules('Has decidido hablar con ella.', 'I would talk to her.', 'es', 'Quiero hablar con ella.')).toContain('hedge-made-decision')
  })
})

describe('[reply guards] gendered adjectives and participles after a state verb', () => {
  it.each([
    ['es', 'Estás agotada esta semana.'],
    ['es', 'Estás agotado esta semana.'],
    ['es', 'Te sientes abrumada con el informe.'],
    ['es', 'Te has quedado agotada.'],
    ['es', 'Te has sentido perdida.'],
    ['es', 'Te quedas dormida pronto.'],
    ['es', 'Quedas cansado después de la reunión.'],
    ['pt-br', 'Você está esgotada nesta semana.'],
    ['pt-br', 'Você ficou cansado depois da reunião.'],
    ['pt-br', 'Ficou esgotada com o relatório.'],
  ] as const)('Given %s %j, should flag gendered-wording', (locale, text) => {
    expect(invalidTextRules(text, '', locale, '')).toContain('gendered-wording')
  })

  it.each([
    ['es', 'Estás aquí con el informe.'],
    ['es', 'Estás en casa esta semana.'],
    ['es', 'Estás de vacaciones ahora.'],
    ['es', 'Quedas a las siete con Irene.'],
    ['pt-br', 'Você está em casa agora.'],
    ['pt-br', 'O relatório ficou pela metade.'],
  ] as const)('Given %s %j, should not flag gendered-wording', (locale, text) => {
    expect(invalidTextRules(text, '', locale, '')).not.toContain('gendered-wording')
  })
})

describe('[reply guards] reader gender agreement', () => {
  it.each([
    ['es', 'Has vuelto cansada del trabajo.'],
    ['es', 'Has acabado agotado después de la reunión.'],
    ['es', 'Te has quedado sola con el informe.'],
    ['es', 'Pareces cansada esta semana.'],
    ['es', 'Te ves agotado hoy.'],
    ['pt-br', 'Você voltou cansada do trabalho.'],
    ['pt-br', 'Você ficou esgotado com o relatório.'],
    ['pt-br', 'Você parece cansada hoje.'],
  ] as const)('Given %s %j, should flag gendered-wording', (locale, text) => {
    expect(invalidTextRules(text, '', locale, '')).toContain('gendered-wording')
  })

  it.each([
    ['pt-br', 'O relatório ficou terminado.'],
    ['pt-br', 'A reunião ficou cansativa e o relatório ficou pronto.'],
    ['pt-br', 'Você disse que o relatório ficou terminado.'],
    ['es', 'El informe ha quedado terminado.'],
    ['es', 'Has vuelto del trabajo.'],
    ['es', 'Has acabado el informe.'],
    ['es', 'Has terminado con Irene.'],
  ] as const)('Given %s %j, should not flag gendered-wording', (locale, text) => {
    expect(invalidTextRules(text, '', locale, '')).not.toContain('gendered-wording')
  })
})

describe('[reply guards] a purpose marker does not license another purpose', () => {
  const entry = 'Voy a devolver la caja.'

  it('Given a different purpose after the same marker, should reject it', () => {
    expect(invalidTextRules('Necesitas unos días para devolver la caja.', 'Necesito unos días para descansar.', 'es', entry)).toContain('ungrounded-content')
    expect(invalidTextRules('Necesitas unos días para devolver la caja.', 'Necesito unos días para descansar. Quiero devolver la caja.', 'es', entry)).toContain('ungrounded-content')
  })

  it('Given the same purpose, should pass whatever marker introduced it', () => {
    expect(invalidTextRules('Necesitas unos días para descansar.', 'Necesito unos días para descansar.', 'es', entry)).toEqual([])
    expect(invalidTextRules('Necesitas dos días para decidir.', 'Necesito dos días antes de decidir.', 'es', 'Tengo que decidir.')).toEqual([])
    expect(invalidTextRules('Você precisa de dois dias para decidir.', 'Preciso de dois dias antes de decidir.', 'pt-br', 'Preciso decidir.')).toEqual([])
    expect(invalidTextRules('You need two days to decide.', 'I need two days before deciding.', 'en', 'I must decide.')).toEqual([])
  })
})

describe('[reply guards] calibration against recorded turn-1 attempts', () => {
  const esEntry = 'Hoy he hablado con mi hermana sobre la casa de mis padres. Quiere venderla ya y yo no sé si estoy listo para que se venda.'
  const esReply = 'Que necesito un par de meses más antes de decidir. Ella tiene prisa por lo del notario.'

  it('Given a purpose whose verb the reply itself supplied, should not read the rest of the sentence as part of it', () => {
    expect(
      invalidTextRules('Necesitas un par de meses más para decidir sobre la venta, mientras que tu hermana tiene prisa por lo del notario.', esReply, 'es', esEntry),
    ).toEqual([])
  })

  it('Given a purpose whose verb only the entry holds, should still reject it', () => {
    expect(invalidTextRules('Necesitas un par de meses más para estar listo ante la venta de la casa.', esReply, 'es', esEntry)).toContain('ungrounded-content')
    expect(invalidTextRules('Necesitas unos días para devolver la caja.', 'Necesito unos días.', 'es', 'Voy a devolver la caja.')).toContain('ungrounded-content')
  })

  it('Given "to be" after a noun, should not read it as a purpose marker', () => {
    expect(
      invalidTextRules("You need a couple more months before deciding, as the flat is to be sold now.", 'I need a couple more months before deciding.', 'en', "Gran's flat is to be sold now."),
    ).not.toContain('ungrounded-content')
  })

  it('Given a sale noun for a sell verb, should ground it in every locale', () => {
    expect(unsupportedContent('La venta.', 'Quiere venderla ya.', 'es').factual).toEqual([])
    expect(unsupportedContent('A venda.', 'Ele quer vender.', 'pt-br').factual).toEqual([])
    expect(unsupportedContent('The sale.', 'He wants to sell it.', 'en').factual).toEqual([])
  })

  it('Given a name or a number that only the reading holds, should refuse it', () => {
    expect(unsupportedContent('Habló con Tomás.', 'Se fue.', 'es').names).toEqual(['Tomás'])
    expect(unsupportedContent('Fueron 3 días.', 'Se fue.', 'es').numbers).toEqual(['3'])
  })

  it('Given a reply in another language, should ground translations only through the curated equivalents and refuse names, numbers and meta words', () => {
    const entry = 'Mi amigo Tomás se fue sin despedirse.'
    const reply = "I would have told him I'm sorry about the last argument."
    expect(invalidTextRules('Decirle que sientes la última discusión conecta con que se fue sin despedirse.', reply, 'es', entry)).toEqual([])
    expect(invalidTextRules('Decirle que sientes la última discusión a Marta.', reply, 'es', entry)).toContain('ungrounded-content')
    expect(invalidTextRules('Decirle que sientes la última discusión de hace tres días.', reply, 'es', entry)).toContain('ungrounded-content')
    expect(invalidTextRules('Decirle que sientes la última discusión, como mencionas.', reply, 'es', entry)).toContain('ungrounded-content')
    expect(invalidTextRules('Decirle que sientes la última discusión por su carácter difícil.', reply, 'es', entry)).toContain('ungrounded-content')
  })

  it('Given a contrast kept with "rather than", should not report it as dropped', () => {
    expect(
      invalidTextRules('The argument was about the contract and he talks over you rather than listens.', "It's not that he doesn't listen, he talks over me.", 'en', 'I argued with Andrew about the contract.'),
    ).not.toContain('contrast-dropped')
  })

  it('Given relational words, should not let a factual word through beside them', () => {
    const unsupported = unsupportedContent('Esto conecta y combina con el proyecto de Sevilla, con ahorros.', 'El proyecto de Sevilla.', 'es')
    expect(unsupported.relational).toEqual(['conecta', 'combina'])
    expect(unsupported.factual).toEqual(['ahorros'])
    expect(groundingViolated(unsupported)).toBe(true)
  })
})
