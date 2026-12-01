import { dictionaries } from '@tides/translations'
import { APP_NAME } from '../core/constants'
import type { MarketingCopy } from './marketing-copy.types'

const app = dictionaries['pt-br']

export const ptBr: MarketingCopy = {
  meta: {
    title: `${APP_NAME}: um diário de humor privado que conecta seus dias`,
    description:
      'Um diário de humor privado com leituras que conectam seus dias. Escolha sua palavra de humor e escreva em português do Brasil, espanhol ou inglês.',
    privacy: {
      title: `Política de privacidade: ${APP_NAME}`,
      description: `Como o ${APP_NAME} trata suas entradas, sua localização e seus dados.`,
    },
    terms: {
      title: `Termos de uso: ${APP_NAME}`,
      description: `As condições em que o ${APP_NAME} é oferecido.`,
    },
  },
  og: {
    alt: `${APP_NAME}: um diário de humor privado que conecta seus dias. Um celular mostra uma entrada e sua leitura.`,
    sub:
      'Escolha sua palavra de humor. Uma leitura conecta o que você escreve a outros dias.',
  },
  a11y: {
    langNav: 'Idioma',
    legalNav: 'Privacidade e termos',
    siteNav: 'Seções',
    home: `${APP_NAME}: página inicial`,
    skipToContent: 'Ir para a página',
  },
  legal: {
    skip: 'Ir para o documento',
    englishOnly: 'Este documento existe só em inglês.',
  },
  site: {
    nav: {
      how: 'Como funciona',
      privacy: 'Privacidade',
      getApp: 'Baixar o app',
    },
    hero: {
      title: 'Tides: seu diário de humor privado',
      sub:
        'Escolha uma palavra para como se sente e escreva sobre seu dia. Uma leitura pode conectar o que você escreve a entradas anteriores.',
      assurance: 'Suas entradas ficam no seu diário.',
      languages: 'Em português do Brasil, espanhol e inglês.',
      orb: {
        label: 'Escolha uma palavra para seu humor',
        eyebrow: app['today.held-eyebrow'],
        legend: 'Escolha uma palavra para hoje',
        words: [
          app['today.mood.0'],
          app['today.mood.1'],
          app['today.mood.2'],
          app['today.mood.3'],
          app['today.mood.4'],
        ],
        caption:
          'No Tides, o orbe ganha a cor e o peso da palavra que você escolhe.',
        preview: 'É só uma prévia. Nada é salvo ou enviado.',
      },
    },
    store: {
      iosPending: 'Em breve no iPhone.',
    },
    features: {
      write: {
        title: 'A entrada de hoje',
        brandLine: 'Escreva o que está sentindo.',
        body:
          'Escolha sua palavra de humor e escreva uma frase ou uma página inteira. Você pode guardar um rascunho e voltar a ele.',
        shotAlt:
          'A entrada de hoje, com uma palavra de humor escolhida e algumas linhas sobre o dia.',
      },
      read: {
        title: 'A leitura da sua entrada',
        body:
          'Com as leituras ativadas, o Tides lê o que você escreveu e pode conectar isso a uma entrada anterior. Você pode responder à leitura. Sua resposta fica com aquele dia.',
        shotAlt:
          'A leitura de uma entrada conecta o texto a outro dia, seguida da resposta da pessoa.',
      },
      remember: {
        title: 'Seu diário',
        body:
          'Cada entrada guarda sua data, sua palavra de humor e sua leitura, quando as leituras estão ativadas. Abra um dia para reler. Uma entrada de um ano atrás pode aparecer no início.',
        shotAlt:
          'O Diário mostra uma entrada de um ano atrás acima das entradas desta semana, cada uma com sua data e sua palavra de humor escolhida.',
      },
      echoes: {
        title: 'Temas, pessoas e lugares',
        body:
          'Com as leituras ativadas, Ecos reúne o que você conta nas suas entradas. Toque em um tema, uma pessoa ou um lugar para abrir seus dias. Sua carta semanal reúne as entradas da semana.',
        shotAlt:
          'Ecos mostra os temas das entradas com suas datas e, abaixo, pessoas e lugares.',
      },
    },
    noticed: {
      title: 'O que o Tides percebeu',
      body:
          'Ative para ver como seus dias podem estar mudando. O Tides usa estatísticas das palavras de humor que você escolhe e dos temas das suas entradas dos últimos seis meses. Cada observação mostra desde quando aparece.',
      example: {
        label: 'Exemplo',
        impression:
          'O trabalho aparece mais nos dias que você marcou como tristes.',
        evidence: 'Desde setembro',
        confirm: 'Tem a ver comigo',
        reject: 'Nem tanto',
      },
      facts: [
        'Você escolhe se quer ativar.',
        'Você decide se faz sentido.',
        'Ao desligar, as observações são apagadas. Seu diário fica.',
      ],
    },
    privacy: {
      title: 'Privacidade e seus dados',
      sub: 'Seu diário aparece só para você dentro do app.',
      rows: [
        {
          title: 'Suas entradas',
          body:
            'O que você escreve fica guardado na sua conta para você poder reler.',
        },
        {
          title: 'As leituras e a OpenAI',
          body:
            'As leituras usam IA da OpenAI, que processa o que você escreve. Você pode desativar as leituras nos Ajustes e continuar escrevendo no diário.',
        },
        {
          title: 'Exportar seus dados',
          body:
            'Baixe uma cópia dos seus dados em um arquivo JSON pelos Ajustes.',
        },
        {
          title: 'Excluir sua conta',
          body:
            'Você pode excluir sua conta nos Ajustes. Isso também apaga seu diário do banco de dados do Tides.',
        },
      ],
    },
    download: {
      title: 'Tides para seu celular',
      sub:
        'Seu diário, em português do Brasil, espanhol e inglês.',
    },
    footer: {
      brand: APP_NAME,
      year: 2026,
      privacy: 'Política de privacidade',
      terms: 'Termos de uso',
      contact: 'hello@example.com',
    },
  },
}
