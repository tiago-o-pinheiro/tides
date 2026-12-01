import { dictionaries } from '@tides/translations'
import { APP_NAME } from '../core/constants'
import type { MarketingCopy } from './marketing-copy.types'

const app = dictionaries.en

export const en: MarketingCopy = {
  meta: {
    title: `${APP_NAME}: a private mood journal that connects your days`,
    description:
      'A private mood journal with readings that connect your days. Choose your mood word and write in English, Spanish or Brazilian Portuguese.',
    privacy: {
      title: `Privacy policy: ${APP_NAME}`,
      description: `How ${APP_NAME} handles your entries, your location and your data.`,
    },
    terms: {
      title: `Terms of use: ${APP_NAME}`,
      description: `The terms under which ${APP_NAME} is offered.`,
    },
  },
  og: {
    alt: `${APP_NAME}: a private mood journal that connects your days. A phone shows an entry and its reading.`,
    sub: 'Choose your mood word. A reading connects what you write with earlier days.',
  },
  a11y: {
    langNav: 'Language',
    legalNav: 'Legal',
    siteNav: 'Sections',
    home: `${APP_NAME}: home`,
    skipToContent: 'Skip to the page',
  },
  legal: {
    skip: 'Skip to the document',
    englishOnly: 'This document is in English.',
  },
  site: {
    nav: {
      how: 'How it works',
      privacy: 'Privacy',
      getApp: 'Get the app',
    },
    hero: {
      title: 'Tides: a private mood journal',
      sub:
        'Choose a word for how you feel and write about your day. A reading can connect what you write with earlier entries.',
      assurance: 'Your entries stay in your journal.',
      languages: 'In English, Spanish and Brazilian Portuguese.',
      orb: {
        label: 'Choose a mood word',
        eyebrow: app['today.held-eyebrow'],
        legend: 'Choose a word for today',
        words: [
          app['today.mood.0'],
          app['today.mood.1'],
          app['today.mood.2'],
          app['today.mood.3'],
          app['today.mood.4'],
        ],
        caption:
          'In Tides, the orb takes the colour and weight of the word you choose.',
        preview: 'Preview only. Nothing is saved or sent.',
      },
    },
    store: {
      iosPending: 'Coming soon to iPhone.',
    },
    features: {
      write: {
        title: 'Today’s entry',
        brandLine: 'Write what you carry.',
        body:
          'Choose your mood word, then write a line or a full page. You can keep a draft and come back to it.',
        shotAlt:
          'Today’s entry, with a chosen mood word and a few lines about the day.',
      },
      read: {
        title: 'A reading of your entry',
        body:
          'With readings on, Tides reads what you wrote and may connect it with an earlier entry. You can reply to the reading. Your reply stays with that day.',
        shotAlt:
          'An entry’s reading connects it with an earlier day, followed by the person’s reply.',
      },
      remember: {
        title: 'Your journal',
        body:
          'Each entry keeps its date, your mood word and its reading, when readings are on. Open a day to read it again. An entry from a year ago can return at the top.',
        shotAlt:
          'The Journal shows an entry from a year ago above this week’s entries, each with its date and chosen mood word.',
      },
      echoes: {
        title: 'Themes, people and places',
        body:
          'With readings on, Echoes gathers what you write about across your entries. Tap a theme, person or place to open its days. Your weekly letter brings the week’s entries together.',
        shotAlt:
          'Echoes lists themes from the entries, with their dates, followed by people and places.',
      },
    },
    noticed: {
      title: 'What Tides has noticed',
      body:
          'Switch it on to see how your days may be changing. Tides uses statistics from your chosen mood words and the themes of your entries over the last six months. Each finding shows when it began.',
      example: {
        label: 'Example',
        impression:
          'Work appears more often on days you marked as sad.',
        evidence: 'Since September',
        confirm: 'Sounds like me',
        reject: 'Not really',
      },
      facts: [
        'Off until you choose.',
        'You decide what fits.',
        'Switching off erases findings. Your journal stays.',
      ],
    },
    privacy: {
      title: 'Privacy and your data',
      sub: 'Your journal is shown only to you in the app.',
      rows: [
        {
          title: 'Your entries',
          body:
            'Your words stay with your account, ready for you to return to them.',
        },
        {
          title: 'Readings and OpenAI',
          body:
            'Readings use AI from OpenAI, which processes your writing. You can switch readings off in Settings and keep writing in your journal.',
        },
        {
          title: 'Export your data',
          body:
            'Download a copy of your data as a JSON file from Settings.',
        },
        {
          title: 'Delete your account',
          body:
            'You can delete your account in Settings. This also deletes your journal from Tides’ database.',
        },
      ],
    },
    download: {
      title: 'Tides for your phone',
      sub:
        'Your journal, in English, Spanish and Brazilian Portuguese.',
    },
    footer: {
      brand: APP_NAME,
      year: 2026,
      privacy: 'Privacy policy',
      terms: 'Terms of use',
      contact: 'hello@example.com',
    },
  },
}
