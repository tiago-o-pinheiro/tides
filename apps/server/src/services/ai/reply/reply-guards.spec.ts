import { describe, expect, it } from 'vitest'
import { invalidTextRules } from './reply-guards'

type Locale = 'es' | 'pt-br' | 'en'

describe('[invalidTextRules] verbatim turn-1 failures', () => {
  it.each([
    ['es', 'Decidiste que lo principal era disculparte por la última discusión.', "I would have told him I'm sorry about the last argument. That's all.", 'hedge-made-decision'],
    ['es', 'Necesitas un par de meses más para prepararte a la idea de vender la casa.', 'Que necesito un par de meses más.', 'unsupported-purpose'],
    ['pt-br', 'Você mencionou o último argumento.', "I would have told him I'm sorry about the last argument. That's all.", 'banned-opening'],
    ['pt-br', 'Você disse que precisa de uns dois meses para se preparar.', 'Que preciso de uns dois meses.', 'banned-opening'],
    ['pt-br', 'Você disse que precisa de uns dois meses para se preparar.', 'Que preciso de uns dois meses.', 'unsupported-purpose'],
    ['es', 'Quizá decidiste escribir al coro el martes.', 'Quizá escriba al coro el martes, si me atrevo.', 'hedge-made-decision'],
    ['pt-br', 'Você decidiu que vai escrever para a oficina na terça.', 'Talvez eu escreva para a oficina na terça, se eu tiver coragem.', 'hedge-made-decision'],
    ['en', "You've decided to email the swimming group on Tuesday.", "Maybe I'll email the swimming group on Tuesday, if I dare.", 'hedge-made-decision'],
    ['es', 'Entonces es Marta. Queda escrito', 'Es Marta.', null],
    ['pt-br', 'Então é a Marta, antes da reunião. Queda escrito.', 'É a Marta, antes da reunião.', 'foreign-closing'],
    ['en', "So it's Marta, before the meeting. Fica registrado.", "It's Marta, before the meeting.", 'foreign-closing'],
    ['es', 'Hablas de la casa de Girona.', 'Fue por la casa de Girona.', 'banned-opening'],
    ['en', 'You said the contract is the issue.', 'It is the contract.', 'banned-opening'],
    ['en', 'A day at the museum with a green tram.', 'A green tram.', 'banned-opening'],
  ] as const)('Given %s text %j after %j, should report %s', (locale, text, replyNow, rule) => {
    const rules = invalidTextRules(text, replyNow, locale as Locale)
    if (rule === null) expect(rules).not.toContain('foreign-closing')
    else expect(rules).toContain(rule)
  })
})

describe('[invalidTextRules] false positives that must pass', () => {
  it.each([
    ['es', 'No has decidido nada todavía.', 'No he decidido nada todavía.'],
    ['es', 'Has decidido escribirle.', 'He decidido escribirle a Nuria por las llaves.'],
    ['pt-br', 'Você decidiu que vai escrever pra Débora.', 'Eu decidi que vou escrever pra Débora.'],
    ['en', "You haven't decided; you never decided anything yet.", "I haven't decided; I never decided anything yet."],
    ['es', 'Hablar con ella para entender qué pasa.', '¿Tú qué harías? Quiero hablar con ella para entender qué pasa.'],
    ['en', 'Calling her in order to settle the date.', "What would you do? I'm thinking of calling her in order to settle the date."],
    ['es', 'El paseo por el jardín botánico fue bueno. Las dalias estaban abiertas.', 'El paseo por el jardín botánico fue bueno. Las dalias estaban abiertas y he visto una tortuga junto al estanque. Ha sido un buen día.'],
    ['es', 'A Nuria quizá le escribas por las llaves.', 'Creo que le escribiré a Nuria por las llaves.'],
  ] as const)('Given %s text %j after %j, should report nothing', (locale, text, replyNow) => {
    expect(invalidTextRules(text, replyNow, locale as Locale)).toEqual([])
  })
})

describe('[invalidTextRules] extensions', () => {
  it.each([
    ['es', 'Necesitas un par de meses más. ¿Qué te pasa si no estás listo en esos meses?', 'Que necesito un par de meses más.', 'gendered-wording'],
    ['es', 'Quizá escribas al coro, si te atreves. Podrías sentirte más seguro así.', 'Quizá escriba al coro.', 'gendered-wording'],
    ['es', 'Hablarías con el coro para sentirte más atrevido.', 'Quizá escriba al coro.', 'gendered-wording'],
    ['pt-br', 'Você está pronto para escrever na terça.', 'Talvez eu escreva na terça.', 'gendered-wording'],
    ['pt-br', 'Você se sente cansado por causa da oficina.', 'Talvez eu escreva na terça.', 'gendered-wording'],
    ['es', 'Le habrías dicho que sientes lo del último argumento.', "I would have told him I'm sorry about the last argument.", 'quarrel-calque'],
    ['pt-br', 'O argumento com o André foi por causa do contrato.', 'Foi por causa do contrato.', 'quarrel-calque'],
  ] as const)('Given %s text %j, should report %s', (locale, text, replyNow, rule) => {
    expect(invalidTextRules(text, replyNow, locale as Locale)).toContain(rule)
  })

  it.each([
    ['es', 'El informe está preparado y falta la parte de las cifras.', 'Falta la parte de las cifras.'],
    ['pt-br', 'A casa está pronta e falta o relatório.', 'Falta o relatório.'],
    ['pt-br', 'Fica registrado.', 'Falta o relatório.'],
    ['es', 'Hablaste del argumento de la película, no de la discusión.', 'El argumento de la película me confundió.'],
  ] as const)('Given %s text %j, should report only ungrounded-content', (locale, text, replyNow) => {
    expect(invalidTextRules(text, replyNow, locale as Locale)).toEqual(['ungrounded-content'])
  })

  it('Given the entry used the word argumento, should not report the calque', () => {
    expect(invalidTextRules('El argumento fue por el contrato.', 'Fue por el contrato.', 'es', 'Tuve un argumento con Andrés.')).toEqual([])
  })
})


describe('[invalidTextRules] question and reflexive guards', () => {
  it.each([
    ['es', 'Falta la parte de las cifras. ¿Qué parte falta?'],
    ['pt-br', 'Falta a parte dos números. Qual parte?'],
    ['en', 'The numbers section is missing. Which numbers?'],
  ] as const)('Given a %s text with a question mark, should report question-in-text', (locale, text) => {
    expect(invalidTextRules(text, 'Falta la parte.', locale as Locale)).toContain('question-in-text')
  })

  it.each([
    ['es', 'Quizá lo termines tú misma.'],
    ['es', 'Piensas en ti mismo antes de escribir.'],
    ['pt-br', 'Você está em dúvida se termina você mesma.'],
    ['pt-br', 'Talvez você decida você mesmo.'],
    ['en', 'You manage it herself.'],
    ['en', 'You blame himself.'],
  ] as const)('Given a %s text %j, should report gendered-wording', (locale, text) => {
    expect(invalidTextRules(text, 'x', locale as Locale)).toContain('gendered-wording')
  })

  it.each([
    ['es', 'Él mismo lo dijo en la reunión.', 'Fue en la reunión.'],
    ['es', 'Hablas de la misma casa de Girona.', 'La misma casa.'],
    ['pt-br', 'Foi no mesmo dia da reunião.', 'No mesmo dia.'],
    ['en', 'He said himself that the meeting is on Tuesday.', 'The meeting is on Tuesday.'],
    ['en', 'You decide it yourself.', 'I decide it myself.'],
  ] as const)('Given a %s text %j, should not report gendered-wording', (locale, text, replyNow) => {
    expect(invalidTextRules(text, replyNow, locale as Locale)).not.toContain('gendered-wording')
  })
})

describe('[invalidTextRules] invitations and full-width question marks', () => {
  it.each([
    ['en', 'With Marta. What happened next？', 'With Marta.'],
    ['en', 'With Marta. What happened next﹖', 'With Marta.'],
    ['en', 'With Marta. What happened next︖', 'With Marta.'],
    ['es', 'Con Marta. Cuéntame qué pasó después.', 'Con Marta.'],
    ['es', 'Con Marta. Dime qué pasó después.', 'Con Marta.'],
    ['es', 'Con Marta. Me cuentas qué pasó.', 'Con Marta.'],
    ['es', 'Con Marta. Cuéntamelo todo.', 'Con Marta.'],
    ['pt-br', 'Com a Marta. Me conta o que houve.', 'Com a Marta.'],
    ['pt-br', 'Com a Marta. Conte-me o que houve.', 'Com a Marta.'],
    ['pt-br', 'Com a Marta. Me fala mais.', 'Com a Marta.'],
    ['pt-br', 'Com a Marta. Me diz o que houve.', 'Com a Marta.'],
    ['en', 'With Marta. Tell me what happened.', 'With Marta.'],
    ['en', 'With Marta. Let me know what happened.', 'With Marta.'],
    ['en', 'With Marta. Say more.', 'With Marta.'],
  ] as const)('Given a %s text %j, should report question-in-text', (locale, text, replyNow) => {
    expect(invalidTextRules(text, replyNow, locale as Locale)).toContain('question-in-text')
  })

  it.each([
    ['es', 'Le dijiste a Marta: "cuéntame".', 'Le dije a Marta: "cuéntame".'],
    ['es', 'Escribiste «cuéntame» y nada más.', 'Escribí «cuéntame» y nada más.'],
    ['en', 'You told Marta “tell me” and left.', 'I told Marta “tell me” and left.'],
  ] as const)('Given a %s text %j quoting the person, should not report question-in-text', (locale, text, replyNow) => {
    expect(invalidTextRules(text, replyNow, locale as Locale)).not.toContain('question-in-text')
  })
})

describe('[invalidTextRules] a decision the reply states itself', () => {
  it.each([
    ['en', 'You decided to wait.', 'Maybe Ana will join. I decided to wait.'],
    ['en', 'You decided to wait.', "Maybe Ana will join. I've decided to wait."],
    ['en', 'You decided to wait.', 'Maybe Ana will join. I have decided to wait.'],
    ['es', 'Decidiste esperar.', 'Quizá venga Ana. Decidí esperar.'],
    ['es', 'Has decidido esperar.', 'Quizá venga Ana. He decidido esperar.'],
    ['pt-br', 'Você decidiu esperar.', 'Talvez a Ana venha. Decidi esperar.'],
    ['pt-br', 'Você decidiu esperar.', 'Talvez a Ana venha. Resolvi esperar.'],
  ] as const)('Given %s text %j after %j, should not report hedge-made-decision', (locale, text, replyNow) => {
    expect(invalidTextRules(text, replyNow, locale as Locale)).not.toContain('hedge-made-decision')
  })

  it.each([
    ['en', 'You decided to wait.', "Maybe Ana will join. I didn't decide anything."],
    ['en', 'You decided to wait.', "Maybe Ana will join. I haven't decided anything."],
    ['en', 'You decided to wait.', 'Maybe Ana will join. I will wait.'],
    ['es', 'Decidiste esperar.', 'Quizá venga Ana. No he decidido nada.'],
  ] as const)('Given %s text %j after %j, should still report hedge-made-decision', (locale, text, replyNow) => {
    expect(invalidTextRules(text, replyNow, locale as Locale)).toContain('hedge-made-decision')
  })
})

describe('[invalidTextRules] a purpose the reply states in another language', () => {
  it.each([
    ['es', 'La llamaste para entender qué pasó.', 'I called her to understand what happened.'],
    ['pt-br', 'Você ligou para ela para entender o que aconteceu.', 'I called her to understand what happened.'],
    ['en', 'You called her to understand what happened.', 'La llamé para entender qué pasó, no pude más.'],
    ['en', 'You called her in order to understand it.', 'La llamé para entender qué pasó.'],
  ] as const)('Given %s text %j after %j, should not report unsupported-purpose', (locale, text, replyNow) => {
    expect(invalidTextRules(text, replyNow, locale as Locale)).not.toContain('unsupported-purpose')
  })

  it('Given a purpose and a reply with none, should still report unsupported-purpose', () => {
    expect(
      invalidTextRules('Necesitas un par de meses más para prepararte a la idea.', 'Que necesito un par de meses más.', 'es'),
    ).toContain('unsupported-purpose')
    expect(
      invalidTextRules('La llamaste para entender qué pasó.', 'I called her yesterday evening.', 'es'),
    ).toContain('unsupported-purpose')
  })
})

describe('[invalidTextRules] gendered wording about others and things', () => {
  it.each([
    ['es', 'Tu hermana quiere estar tranquila.', 'Mi hermana quiere estar tranquila.'],
    ['pt-br', 'A casa fica pronta amanhã.', 'A casa fica pronta amanhã.'],
    ['es', 'Quieres estar tranquilo.', 'x'],
  ] as const)('Given a %s text %j, should not report gendered-wording', (locale, text, replyNow) => {
    expect(invalidTextRules(text, replyNow, locale as Locale)).not.toContain('gendered-wording')
  })

  it.each([
    ['es', 'Si estás listo, escribe.'],
    ['es', 'Podrías sentirte más seguro.'],
    ['es', 'Te sientes muy cansado.'],
    ['es', 'Eres muy atrevido.'],
    ['pt-br', 'Você está pronta.'],
    ['pt-br', 'Você fica muito nervosa.'],
    ['pt-br', 'Você mesma decide.'],
    ['es', 'Lo haces tú misma.'],
  ] as const)('Given a %s text %j, should still report gendered-wording', (locale, text) => {
    expect(invalidTextRules(text, 'x', locale as Locale)).toContain('gendered-wording')
  })
})

describe('[invalidTextRules] the argumento calque', () => {
  it('Given the plot of a film, should not report quarrel-calque', () => {
    expect(
      invalidTextRules('El argumento de la película te confundió.', 'La película me confundió.', 'es', 'Vi una película.'),
    ).not.toContain('quarrel-calque')
  })

  it.each([
    ['es', 'Recuerdas la última vez, el último argumento con Tomás.', "I'm sorry about the last argument."],
    ['es', 'El argumento fue por el contrato.', 'Fue una pelea por el contrato.'],
    ['pt-br', 'O argumento com o André foi por causa do contrato.', 'Foi por causa do contrato.'],
    ['es', 'Fue el argumento con ella.', 'Fue por el contrato.'],
  ] as const)('Given a %s text %j, should report quarrel-calque', (locale, text, replyNow) => {
    expect(invalidTextRules(text, replyNow, locale as Locale)).toContain('quarrel-calque')
  })
})

describe('[invalidTextRules] the contrast frame the reply opens', () => {
  const ptReply = 'Na verdade não foi por dinheiro, foi por quem assina o contrato. E não é que ele não me escute, ele fala por cima.'
  const esReply = 'En realidad no fue por dinero, fue por quién firma el contrato. Y no es que no me escuche, es que habla encima.'
  const enReply = `Actually it wasn't about money, it was about whose name is on the contract. And it's not that he doesn't listen, he talks over me.`

  it.each([
    ['es', '…y habla encima y no te escucha.', esReply],
    ['es', 'Que Andrés hable encima conecta con que te quedaste con la sensación de que no te escucha.', esReply],
    ['pt-br', 'O problema foi quem assina o contrato, e ele fala por cima, não te escuta direito.', ptReply],
    ['pt-br', 'Não foi por dinheiro, foi por quem assina o contrato. Ele não te escuta; fala por cima.', ptReply],
    ['es', 'No fue por dinero, sino por quién firma el contrato. Él no te escucha, habla encima.', esReply],
    ['en', 'It was about whose name is on the contract. He does not listen; he talks over you.', enReply],
    ['en', 'It was about whose name is on the contract. He does not listen; he talks over you.', 'It is not that he does not listen, he talks over me.'],
  ] as const)('Given a %s text %j that drops the frame, should report contrast-dropped', (locale, text, replyNow) => {
    expect(invalidTextRules(text, replyNow, locale as Locale)).toContain('contrast-dropped')
  })

  it.each([
    ['es', 'La discusión con Andrés fue por quién firma el contrato, y él habla encima.', esReply],
    ['es', 'No fue por dinero, sino por quién firma el contrato, y Andrés habla encima.', esReply],
    ['pt-br', 'Não foi por dinheiro, e sim por quem assina o contrato com o André.', ptReply],
    ['en', "It wasn't about money, it was about whose name is on the contract, and he talks over you.", enReply],
    ['pt-br', 'Não foi por dinheiro, foi por quem assina o contrato. Ele não deixa você falar, fala por cima.', ptReply],
    ['es', 'No fue por dinero, sino por quién firma el contrato. No es que no te escuche, sino que habla encima.', esReply],
    ['en', "It wasn't about money, it was about whose name is on the contract. It's not that he doesn't listen; he talks over you.", enReply],
    ['en', 'It is not that he does not listen; he talks over you.', "It is not that he doesn't listen, he talks over me."],
    ['en', 'Not that he does not listen; he talks over you.', "Not that he doesn't listen, he talks over me."],
    ['pt-br', 'Não foi por dinheiro, foi por quem assina o contrato. Não é que ele não te escute, ele fala por cima.', ptReply],
    ['pt-br', 'Ele fala por cima, não que não te escute.', ptReply],
    ['pt-br', 'Ele fala por cima. Fica registrado.', 'Ele fala por cima do que eu digo.'],
    ['en', 'It was about the contract.', 'It was about the contract. I said "it\'s not that" and left.'],
  ] as const)('Given a %s text %j, should not report contrast-dropped', (locale, text, replyNow) => {
    expect(invalidTextRules(text, replyNow, locale as Locale)).not.toContain('contrast-dropped')
  })
})

describe('[invalidTextRules] cross-language replies keep semantic guards', () => {
  const replyNow = 'I would have liked to tell Tomás I need two months before deciding about the argument.'

  it.each([
    ['Te habría gustado decirle a Tomás que necesitas dos meses.', 'ungrounded-content'],
    ['Necesitas 3 meses.', 'ungrounded-content'],
    ['Le dijiste a Tomás que necesitas dos meses.', 'ungrounded-content'],
    ['Te habría gustado decirle a Tomás que necesitas dos meses para la venta.', 'ungrounded-content'],
    ['Te habría gustado decirle a Tomás lo del último argumento.', 'quarrel-calque'],
    ['Has decidido hablar con Tomás.', 'hedge-made-decision'],
    ['Dices que necesitas dos meses.', 'banned-opening'],
    ['Estás preparada para Tomás.', 'gendered-wording'],
    ['¿Necesitas dos meses?', 'question-in-text'],
    ['Queda escrito. Fica registrado.', 'foreign-closing'],
  ] as const)('checks %s', (text, rule) => {
    const rules = invalidTextRules(text, replyNow, 'es')
    if (rule === null) expect(rules).toEqual([])
    else expect(rules).toContain(rule)
  })

  it('keeps unsupported-purpose checking', () => {
    expect(invalidTextRules('Tomás puede ayudarte.', 'I talked with Tomás about the argument yesterday.', 'es')).toContain('unsupported-purpose')
  })

  it('keeps contrast checking across languages', () => {
    expect(invalidTextRules('Él no te escucha.', 'I talked with him about the argument yesterday and I was wondering if I should have told him what I thought. No es que no me escuche, es que habla encima.', 'es')).toContain('contrast-dropped')
  })
})
