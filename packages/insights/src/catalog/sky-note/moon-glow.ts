import type { FeltLightBucket } from '@tides/astro'
import type { SkyNoteCopy } from './types'

export const moonGlowCopy: Record<
  FeltLightBucket,
  Record<'waxing' | 'waning', readonly SkyNoteCopy[]>
> = {
  dark: {
    waxing: [
      {
        en: "The moon is just beginning to grow again.",
        es: "Después de la luna nueva, empieza a verse un poco de luz.",
        'pt-br': "A lua nova começa a ganhar luz.",
      },
      {
        en: "A little moonlight is returning.",
        es: "La parte iluminada de la luna empieza a aumentar.",
        'pt-br': "A lua volta a aparecer depois da lua nova.",
      },
      {
        en: "The moon is growing, though it is still hard to see.",
        es: "La luna todavía se ve muy oscura, pero está creciendo.",
        'pt-br': "A lua ganha luz aos poucos.",
      },
    ],
    waning: [
      {
        en: "The moon is almost new.",
        es: "La luna está casi oscura y sigue menguando.",
        'pt-br': "A lua perde luz antes da lua nova.",
      },
      {
        en: "Only a little moonlight remains.",
        es: "Queda muy poca parte iluminada antes de la luna nueva.",
        'pt-br': "Resta pouca luz antes da lua nova.",
      },
      {
        en: "The moon is fading toward new.",
        es: "La luz visible de la luna disminuye hasta casi desaparecer.",
        'pt-br': "A parte iluminada da lua quase desapareceu.",
      },
    ],
  },
  thin: {
    waxing: [
      {
        en: "The waxing crescent is growing.",
        es: "La franja iluminada de la luna se hace más ancha.",
        'pt-br': "A lua crescente ganha luz a cada noite.",
      },
      {
        en: "The moon gains light each night.",
        es: "La luna creciente muestra un poco más de luz cada noche.",
        'pt-br': "A parte iluminada da lua aumenta.",
      },
      {
        en: "The crescent moon is getting wider.",
        es: "Cada noche se ve un poco más de la luna iluminada.",
        'pt-br': "A lua ainda é fina e está crescendo.",
      },
    ],
    waning: [
      {
        en: "The waning crescent is getting smaller.",
        es: "La franja iluminada de la luna se hace más estrecha.",
        'pt-br': "A lua minguante perde luz a cada noite.",
      },
      {
        en: "The moon loses light each night.",
        es: "La luna muestra menos luz cada noche.",
        'pt-br': "A parte iluminada da lua diminui.",
      },
      {
        en: "The crescent moon is getting narrower.",
        es: "Cada noche se ve un poco menos de la luna iluminada.",
        'pt-br': "A lua ainda é fina e está minguando.",
      },
    ],
  },
  half: {
    waxing: [
      {
        en: "The moon is half lit and growing.",
        es: "Vemos media luna iluminada y sigue creciendo.",
        'pt-br': "Metade da lua está iluminada e crescendo.",
      },
      {
        en: "Half the moon is lit; more light is coming.",
        es: "La mitad de la luna está iluminada; sigue creciendo.",
        'pt-br': "A lua está pela metade e ainda cresce.",
      },
      {
        en: "The moon is growing toward full.",
        es: "La luna está en cuarto creciente: se ve iluminada la mitad.",
        'pt-br': "A lua segue rumo à fase cheia, com metade iluminada.",
      },
    ],
    waning: [
      {
        en: "The moon is half lit and waning.",
        es: "Vemos media luna iluminada y sigue menguando.",
        'pt-br': "Metade da lua está iluminada e minguando.",
      },
      {
        en: "Half the moon is lit; less light is coming.",
        es: "La mitad de la luna está iluminada; sigue menguando.",
        'pt-br': "A lua está pela metade e perde luz.",
      },
      {
        en: "The moon is waning toward new.",
        es: "Es cuarto menguante: vemos media luna.",
        'pt-br': "A lua segue rumo à fase nova, com metade iluminada.",
      },
    ],
  },
  full: {
    waxing: [
      {
        en: "The moon is nearly full.",
        es: "La luna está casi llena y sigue ganando luz.",
        'pt-br': "A lua está quase cheia.",
      },
      {
        en: "The moon is still gaining light.",
        es: "La luna casi está llena y sigue creciendo.",
        'pt-br': "A parte iluminada da lua ainda aumenta.",
      },
      {
        en: "More of the moon is lit each night.",
        es: "Cada noche se ve más parte iluminada de la luna.",
        'pt-br': "A lua ganha luz até ficar cheia.",
      },
    ],
    waning: [
      {
        en: "The moon has just passed full.",
        es: "Acaba de pasar la luna llena y empieza a menguar.",
        'pt-br': "A lua passou pela fase cheia e perde luz.",
      },
      {
        en: "The moon is slowly losing light.",
        es: "La luna sigue casi llena, aunque su luz visible disminuye.",
        'pt-br': "A parte iluminada da lua começa a diminuir.",
      },
      {
        en: "Less of the moon is lit each night.",
        es: "Tras la luna llena, la luna pierde luz cada noche.",
        'pt-br': "A lua perde luz depois da fase cheia.",
      },
    ],
  },
}
