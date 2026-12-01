export type ImageBand = 'dia' | 'tarde' | 'noche'

export type ImageWord = 'radiante' | 'agusto' | 'bien' | 'inquieto' | 'triste' | 'sinpalabra'

export type ImageCell = { band: ImageBand; word: ImageWord }

export type ImageCellKey = `${ImageBand}/${ImageWord}`
