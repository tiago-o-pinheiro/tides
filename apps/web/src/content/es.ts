import { dictionaries } from '@tides/translations'
import { APP_NAME } from '../core/constants'
import type { MarketingCopy } from './marketing-copy.types'

const app = dictionaries.es

export const es: MarketingCopy = {
  meta: {
    title: `${APP_NAME}: un diario emocional privado que conecta tus días`,
    description:
      'Un diario emocional privado con lecturas que conectan tus días. Elige tu palabra de ánimo y escribe en español, inglés o portugués de Brasil.',
    privacy: {
      title: `Política de privacidad: ${APP_NAME}`,
      description: `Cómo ${APP_NAME} trata tus entradas, tu ubicación y tus datos.`,
    },
    terms: {
      title: `Términos de uso: ${APP_NAME}`,
      description: `Las condiciones bajo las que se ofrece ${APP_NAME}.`,
    },
  },
  og: {
    alt: `${APP_NAME}: un diario emocional privado que conecta tus días. Un móvil muestra una entrada y su lectura.`,
    sub:
      'Elige tu palabra de ánimo. Una lectura conecta lo que escribes con otros días.',
  },
  a11y: {
    langNav: 'Idioma',
    legalNav: 'Privacidad y términos',
    siteNav: 'Secciones',
    home: `${APP_NAME}: inicio`,
    skipToContent: 'Ir a la página',
  },
  legal: {
    skip: 'Ir al documento',
    englishOnly: 'Este documento está en inglés.',
  },
  site: {
    nav: {
      how: 'Cómo funciona',
      privacy: 'Privacidad',
      getApp: 'Descargar',
    },
    hero: {
      title: 'Tides: tu diario emocional privado',
      sub:
        'Elige una palabra para cómo te sientes y escribe sobre tu día. Una lectura puede conectar lo que escribes con entradas anteriores.',
      assurance: 'Tus entradas se quedan en tu diario.',
      languages: 'En español, inglés y portugués de Brasil.',
      orb: {
        label: 'Elige una palabra para tu ánimo',
        eyebrow: app['today.held-eyebrow'],
        legend: 'Elige una palabra para hoy',
        words: [
          app['today.mood.0'],
          app['today.mood.1'],
          app['today.mood.2'],
          app['today.mood.3'],
          app['today.mood.4'],
        ],
        caption:
          'En Tides, el círculo adopta el color y el peso de la palabra que eliges.',
        preview: 'Es solo una muestra. No se guarda ni se envía nada.',
      },
    },
    store: {
      iosPending: 'Próximamente en iPhone.',
    },
    features: {
      write: {
        title: 'La entrada de hoy',
        brandLine: 'Escribe lo que llevas dentro.',
        body:
          'Elige tu palabra de ánimo y escribe una frase o una página entera. Puedes guardar un borrador y volver a él.',
        shotAlt:
          'La entrada de hoy, con una palabra de ánimo elegida y unas líneas sobre el día.',
      },
      read: {
        title: 'La lectura de tu entrada',
        body:
          'Con las lecturas activadas, Tides lee lo que has escrito y puede conectarlo con una entrada anterior. Puedes responder a la lectura. Tu respuesta se queda con ese día.',
        shotAlt:
          'La lectura de una entrada la conecta con otro día, seguida de la respuesta de la persona.',
      },
      remember: {
        title: 'Tu diario',
        body:
          'Cada entrada conserva su fecha, tu palabra de ánimo y su lectura, si las lecturas están activadas. Abre un día para volver a leerlo. Una entrada de hace un año puede aparecer al principio.',
        shotAlt:
          'El Diario muestra una entrada de hace un año sobre las entradas de esta semana, cada una con su fecha y su palabra de ánimo elegida.',
      },
      echoes: {
        title: 'Temas, personas y lugares',
        body:
          'Con las lecturas activadas, Ecos reúne lo que cuentas en tus entradas. Toca un tema, una persona o un lugar para abrir sus días. Tu carta semanal reúne las entradas de la semana.',
        shotAlt:
          'Ecos muestra los temas de las entradas con sus fechas y, debajo, personas y lugares.',
      },
    },
    noticed: {
      title: 'Lo que Tides ha notado',
      body:
          'Actívalo para ver cómo pueden estar cambiando tus días. Tides usa estadísticas de las palabras de ánimo que eliges y los temas de tus entradas de los últimos seis meses. Cada observación indica desde cuándo aparece.',
      example: {
        label: 'Ejemplo',
        impression:
          'El trabajo aparece más en los días que marcaste como tristes.',
        evidence: 'Desde septiembre',
        confirm: 'Me reconozco',
        reject: 'No del todo',
      },
      facts: [
        'Tú eliges si activarlo.',
        'Tú decides si encaja.',
        'Al desactivarlo se borran las observaciones. Tu diario se conserva.',
      ],
    },
    privacy: {
      title: 'Privacidad y tus datos',
      sub: 'Tu diario solo se te muestra a ti dentro de la app.',
      rows: [
        {
          title: 'Tus entradas',
          body:
            'Lo que escribes se guarda con tu cuenta para que puedas volver a leerlo.',
        },
        {
          title: 'Las lecturas y OpenAI',
          body:
            'Las lecturas usan IA de OpenAI, que procesa lo que escribes. Puedes desactivar las lecturas en Ajustes y seguir escribiendo en tu diario.',
        },
        {
          title: 'Exportar tus datos',
          body:
            'Descarga una copia de tus datos en un archivo JSON desde Ajustes.',
        },
        {
          title: 'Eliminar tu cuenta',
          body:
            'Puedes eliminar tu cuenta en Ajustes. También se borra tu diario de la base de datos de Tides.',
        },
      ],
    },
    download: {
      title: 'Tides para tu móvil',
      sub:
        'Tu diario, en español, inglés y portugués de Brasil.',
    },
    footer: {
      brand: APP_NAME,
      year: 2026,
      privacy: 'Política de privacidad',
      terms: 'Términos de uso',
      contact: 'hello@example.com',
    },
  },
}
