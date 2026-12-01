import { describe, expect, it } from 'vitest'
import { invalidTextRules, timePurposeAdded, ungroundedContentWords } from './reply-guards'
import { parseReplyJson } from './parse-reply-json'

const enEntry = "I talked to my brother about Gran's flat. He wants to sell it now."
const enReply = 'That I need a couple more months before deciding. He is in a hurry because of the solicitor.'
const gardenEntry = 'Hoy he pasado la mañana en el jardín botánico. Me ha gustado el paseo y he vuelto a casa a comer.'
const gardenReply = 'Las dalias estaban abiertas y he visto una tortuga junto al estanque. Ha sido un buen día.'

describe('[reply precision] recorded faithful sentences', () => {
  it.each([
    ['pt-br', 'Você precisa de uns dois meses antes de decidir sobre o apartamento da vó, mas ele está com pressa por causa do cartório.', 'Hoje falei com meu irmão sobre o apartamento da vó. Ele quer vender logo.', 'Que preciso de uns dois meses antes de decidir. Ele está com pressa por causa do cartório.'],
    ['es', 'Has buscado la entrada en la mochila además del abrigo.', 'No encuentro la entrada del concierto. He mirado en el abrigo.', 'He mirado en la mochila, no sé dónde más puede estar.'],
    ['es', 'Las dalias abiertas y la tortuga junto al estanque han formado parte de tu paseo por el jardín botánico.', gardenEntry, gardenReply],
    ['es', 'Las dalias abiertas y la tortuga junto al estanque forman parte de tu paseo por el jardín botánico.', gardenEntry, gardenReply],
    ['en', "You said yes on the spot to lead the Seville project and now you're unsure.", 'My boss asked me to lead the Seville project. I said yes on the spot and now I am unsure.', "I don't know, honestly."],
  ] as const)('serves %s: %s', (locale, text, entry, replyNow) => {
    expect(invalidTextRules(text, replyNow, locale, entry)).toEqual([])
    expect(parseReplyJson(JSON.stringify({ text }), { locale, entry, replyNow })).toBe(text)
  })

  it.each([
    ['en', "You would have liked to tell your brother you need a couple more months before deciding about Gran's flat.", enEntry, enReply],
    ['en', "You would have liked to tell your brother that you need a couple more months before Gran's flat is sold.", enEntry, enReply],
  ] as const)('rejects, because the reading question no longer licenses its words, %s: %s', (locale, text, entry, replyNow) => {
    expect(invalidTextRules(text, replyNow, locale, entry)).toContain('ungrounded-content')
  })

  it.each([
    ['en', 'You need a couple more months to deal with the sale.', enEntry, 'That I need a couple more months.', 'ungrounded-content'],
    ['es', 'Las dalias que viste abiertas en el jardín botánico siguen sin aparecer en tu paseo de hoy.', gardenEntry, gardenReply, 'ungrounded-content'],
    ['en', 'You say the argument was about whose name is on the contract, and he talks over you.', 'I said the argument was about the contract.', 'He talks over me.', 'banned-opening'],
    ['es', 'Hablas de…', 'Dije que sí.', 'He dicho que sí.', 'banned-opening'],
    ['en', 'You say…', 'I said yes.', 'I said yes.', 'banned-opening'],
  ] as const)('still rejects %s: %s', (locale, text, entry, replyNow, rule) => {
    expect(invalidTextRules(text, replyNow, locale, entry)).toContain(rule)
    expect(parseReplyJson(JSON.stringify({ text }), { locale, entry, replyNow })).toBeNull()
  })
})

describe('[reply precision] bounded lexical exceptions', () => {
  it.each([
    ['es', 'del al conmigo contigo'],
    ['pt-br', 'dele dela deles delas nele nela neles nelas daquele daquela naquele naquela disso nisso desse dessa nesse nessa deste desta neste nesta'],
  ] as const)('recognizes %s contractions and pronouns', (locale, words) => {
    expect(ungroundedContentWords(words, '', locale)).toEqual([])
  })

  it.each([
    ['es', 'además tampoco también incluso parte'],
    ['pt-br', 'além também tampouco inclusive parte'],
    ['en', 'too besides either even part'],
  ] as const)('recognizes additive %s links', (locale, words) => {
    expect(ungroundedContentWords(words, '', locale)).toEqual([])
  })

  it.each(['forma', 'forman', 'formó', 'formado', 'formaba', 'formaban'])('allows %s only before parte', (form) => {
    expect(ungroundedContentWords(`${form} parte`, '', 'es')).toEqual([])
    expect(ungroundedContentWords(form, '', 'es')).toEqual([form.normalize('NFD').replace(/\p{M}/gu, '')])
    expect(ungroundedContentWords(`${form} flores`, '', 'es')).toHaveLength(2)
  })

  it('recognizes additive links and rejects any word beside them that the person did not supply', () => {
    const text = 'Has mirado la entrada en la mochila además del abrigo.'
    const replyNow = 'He mirado en la mochila.'
    const entry = 'La entrada está en el abrigo.'
    expect(ungroundedContentWords(text, replyNow, 'es', entry)).toEqual([])
    expect(invalidTextRules(text, replyNow, 'es', entry)).toEqual([])
    expect(invalidTextRules(text.replace('entrada', 'maravillosa entrada'), replyNow, 'es', entry)).toContain('ungrounded-content')
    expect(invalidTextRules(text.replace('mirado', 'perdido'), replyNow, 'es', entry)).toContain('ungrounded-content')
  })
})

describe('[reply precision] infinitive complements', () => {
  it.each('like liked likes would want wanted wants need needed needs have has had going used try tried dare dared able ready about ought'.split(' '))('does not turn %s to connect into a purpose', (governor) => {
    const text = `You ${governor} to connect Marta you need two months.`
    const replyNow = `I ${governor} Marta I need two months.`
    expect(ungroundedContentWords(text, replyNow, 'en')).toEqual(['connect'])
    expect(timePurposeAdded(text, replyNow, 'en')).toBe(false)
    expect(invalidTextRules(text.replace('connect', 'deal with the sale'), replyNow, 'en')).toContain('ungrounded-content')
  })
})

describe('[reply precision] saying as a situation', () => {
  it.each([
    ['en', 'You said', 'I said'],
    ['es', 'Dijiste', 'Dije'],
    ['es', 'Has dicho', 'He dicho'],
    ['pt-br', 'Você falou', 'Falei'],
    ['pt-br', 'Você disse', 'Disse'],
  ] as const)('allows %s %s with matching speech in Entry or Reply now', (locale, opening, source) => {
    const text = `${opening} Marta.`
    expect(invalidTextRules(text, `${source} Marta.`, locale)).toEqual([])
    expect(invalidTextRules(text, 'Marta.', locale, `${source} Marta.`)).toEqual([])
  })

  it.each([
    ['en', 'You said', 'I said'],
    ['es', 'Has dicho', 'He dicho'],
    ['pt-br', 'Você disse', 'Disse'],
  ] as const)('keeps the %s ban on %s without matching speech', (locale, opening, source) => {
    const text = `${opening} Marta.`
    expect(invalidTextRules(text, 'Marta.', locale)).toContain('banned-opening')
    expect(invalidTextRules(text, 'Marta.', locale, '')).toContain('banned-opening')
  })
})
