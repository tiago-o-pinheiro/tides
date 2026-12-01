import { describe, expect, it } from 'vitest'
import type { TranslationKey } from './translation.types'
import { SUPPORTED_LOCALES, translate, type SupportedLocale } from './translator'

const recipientCategory: Record<SupportedLocale, string> = {
  en: 'an AI provider outside Europe',
  es: 'un proveedor de IA fuera de Europa',
  'pt-br': 'um provedor de IA fora da Europa',
}

const crisisPurpose: Record<SupportedLocale, string> = {
  en: 'signs you may be in crisis',
  es: 'señales de que puedas estar en crisis',
  'pt-br': 'sinais de que você pode estar em crise',
}

const nothingIsSent: Record<SupportedLocale, string> = {
  en: 'nothing you write is sent',
  es: 'no se envía nada de lo que escribes',
  'pt-br': 'nada do que você escreve é enviado',
}

const hedges: Record<SupportedLocale, readonly string[]> = {
  en: ['normally', 'usually', 'try not to', 'our systems', 'a partner', 'technology providers'],
  es: [
    'normalmente',
    'en general',
    'intentamos',
    'nuestros sistemas',
    'un socio',
    'proveedores de tecnología',
  ],
  'pt-br': [
    'normalmente',
    'em geral',
    'tentamos',
    'nossos sistemas',
    'um parceiro',
    'provedores de tecnologia',
  ],
}

const read = (id: TranslationKey, locale: SupportedLocale) =>
  translate({ id, replace: { appName: 'Tides' } }, locale)

const shippedAiPermissionBody: Record<SupportedLocale, string> = {
  en: "You choose whether to allow AI readings.\n\nWith AI readings on, we send data to OpenAI in the United States in separate calls: what you write, your chosen mood word and its intensity, when you write, the weather and the moon. This may also include passages from earlier entries, names of people and places you wrote about, parts of earlier readings and your replies. The data is used for daily and weekly readings, each entry’s short record and labels, answers to your replies, a check that each answer rests on your own words and a safety check for signs of self-harm. The Privacy Policy sets out what each call carries.\n\nWe do not add your name, email address, account identifier, birth details or coordinates. These details may appear in your words or in passages and readings that repeat them. OpenAI does not use this content to train its models. You can turn them off in Settings → Your data → AI readings.\n\nIf you continue without AI, your entries are still saved and nothing you write in new entries is sent to OpenAI.",
  es: "Tú eliges si permites las lecturas con IA.\n\nCon las lecturas con IA activadas, enviamos datos a OpenAI, en Estados Unidos, en llamadas separadas: lo que escribes, la palabra de ánimo y su intensidad, el momento en que escribes, el tiempo y la luna. También pueden ir pasajes de entradas anteriores, nombres de personas y lugares que hayas escrito, partes de lecturas anteriores y tus respuestas. Se usan para las lecturas del día y de la semana, el registro y las etiquetas de cada entrada, las contestaciones a tus respuestas, una comprobación de que cada contestación se apoya en tus palabras y una comprobación de seguridad que busca señales de autolesión. La Política de privacidad detalla qué lleva cada llamada.\n\nNo añadimos tu nombre, correo, identificador de cuenta, datos de nacimiento ni coordenadas. Esos datos pueden aparecer en tus palabras o en los pasajes y lecturas que las repiten. OpenAI no usa este contenido para entrenar sus modelos. Puedes desactivarlas en Ajustes → Tus datos → Lecturas con IA.\n\nSi sigues sin IA, tus entradas se guardan igualmente y no se envía a OpenAI nada de lo que escribas en entradas nuevas.",
  'pt-br': "Você escolhe se permite as leituras com IA.\n\nCom as leituras com IA ligadas, enviamos dados à OpenAI, nos Estados Unidos, em chamadas separadas: o que você escreve, a palavra de humor e sua intensidade, o momento em que escreve, o tempo e a lua. Também podem ir trechos de registros anteriores, nomes de pessoas e lugares que você escreveu, partes de leituras anteriores e suas respostas. Esses dados são usados para as leituras do dia e da semana, o registro e os rótulos de cada entrada, as respostas do app, uma verificação de que cada resposta se apoia nas suas palavras e uma verificação de segurança que busca sinais de autolesão. A Política de Privacidade detalha o que vai em cada chamada.\n\nNão acrescentamos seu nome, e-mail, identificador de conta, dados de nascimento nem coordenadas. Esses dados podem aparecer nas suas palavras ou nos trechos e leituras que as repetem. A OpenAI não usa esse conteúdo para treinar seus modelos. Você pode desligar em Ajustes → Seus dados → Leituras com IA.\n\nSe continuar sem IA, seus registros continuam guardados e nada do que você escrever em registros novos é enviado à OpenAI.",
}

describe('[AI data disclosure]', () => {
  it.each(SUPPORTED_LOCALES)(
    'Given AI readings are on in %s, should name the recipient category, the crisis check and the absolute negative',
    (locale) => {
      const aside = read('you.data.ai.aside', locale)

      expect(aside).toContain(recipientCategory[locale])
      expect(aside).toContain(crisisPurpose[locale])
      expect(aside).toContain(nothingIsSent[locale])
      expect(aside).not.toContain('${')
    },
  )

  it.each(SUPPORTED_LOCALES)(
    'Given the disclosure in %s, should not hedge the negative claim or hide the transfer behind a euphemism',
    (locale) => {
      const aside = read('you.data.ai.aside', locale).toLowerCase()

      for (const hedge of hedges[locale]) expect(aside).not.toContain(hedge)
    },
  )

  it.each(SUPPORTED_LOCALES)(
    'Given a configurable backend, should never name the provider in %s client copy',
    (locale) => {
      const ids: readonly TranslationKey[] = [
        'you.data.ai.aside',
        'you.data.ai.toast.on',
        'you.data.ai.toast.off',
      ]

      for (const id of ids) {
        expect(read(id, locale)).not.toContain('OpenAI')
      }
    },
  )

  it.each(SUPPORTED_LOCALES)(
    'Given AI readings are turned off in %s, should repeat the absolute negative in the toast',
    (locale) => {
      expect(read('you.data.ai.toast.off', locale).toLowerCase()).toContain(nothingIsSent[locale])
    },
  )

  it.each(SUPPORTED_LOCALES)(
    'Given the A.3 AI disclosure in %s, should render word for word the text that shipped',
    (locale) => {
      expect(read('onboarding.ai-permission.body', locale)).toBe(shippedAiPermissionBody[locale])
    },
  )

  it.each(SUPPORTED_LOCALES)(
    'Given the A.3 AI disclosure in %s, should never hard-code the app name',
    (locale) => {
      const body = translate(
        { id: 'onboarding.ai-permission.body', replace: { appName: 'Mareas' } },
        locale,
      )

      expect(body).not.toContain('Tides')
    },
  )
})
