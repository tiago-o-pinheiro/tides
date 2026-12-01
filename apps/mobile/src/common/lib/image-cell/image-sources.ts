import type { ImageRequireSource } from 'react-native'

import coverDiaRadiante from '../../../../assets/images/cells/cover-dia-radiante.webp'
import coverDiaAgusto from '../../../../assets/images/cells/cover-dia-agusto.webp'
import coverDiaBien from '../../../../assets/images/cells/cover-dia-bien.webp'
import coverDiaInquieto from '../../../../assets/images/cells/cover-dia-inquieto.webp'
import coverDiaTriste from '../../../../assets/images/cells/cover-dia-triste.webp'
import coverDiaSinpalabra from '../../../../assets/images/cells/cover-dia-sinpalabra.webp'
import coverTardeRadiante from '../../../../assets/images/cells/cover-tarde-radiante.webp'
import coverTardeAgusto from '../../../../assets/images/cells/cover-tarde-agusto.webp'
import coverTardeBien from '../../../../assets/images/cells/cover-tarde-bien.webp'
import coverTardeInquieto from '../../../../assets/images/cells/cover-tarde-inquieto.webp'
import coverTardeTriste from '../../../../assets/images/cells/cover-tarde-triste.webp'
import coverTardeSinpalabra from '../../../../assets/images/cells/cover-tarde-sinpalabra.webp'
import coverNocheRadiante from '../../../../assets/images/cells/cover-noche-radiante.webp'
import coverNocheAgusto from '../../../../assets/images/cells/cover-noche-agusto.webp'
import coverNocheBien from '../../../../assets/images/cells/cover-noche-bien.webp'
import coverNocheInquieto from '../../../../assets/images/cells/cover-noche-inquieto.webp'
import coverNocheTriste from '../../../../assets/images/cells/cover-noche-triste.webp'
import coverNocheSinpalabra from '../../../../assets/images/cells/cover-noche-sinpalabra.webp'
import thumbDiaRadiante from '../../../../assets/images/cells/thumb-dia-radiante.webp'
import thumbDiaAgusto from '../../../../assets/images/cells/thumb-dia-agusto.webp'
import thumbDiaBien from '../../../../assets/images/cells/thumb-dia-bien.webp'
import thumbDiaInquieto from '../../../../assets/images/cells/thumb-dia-inquieto.webp'
import thumbDiaTriste from '../../../../assets/images/cells/thumb-dia-triste.webp'
import thumbDiaSinpalabra from '../../../../assets/images/cells/thumb-dia-sinpalabra.webp'
import thumbTardeRadiante from '../../../../assets/images/cells/thumb-tarde-radiante.webp'
import thumbTardeAgusto from '../../../../assets/images/cells/thumb-tarde-agusto.webp'
import thumbTardeBien from '../../../../assets/images/cells/thumb-tarde-bien.webp'
import thumbTardeInquieto from '../../../../assets/images/cells/thumb-tarde-inquieto.webp'
import thumbTardeTriste from '../../../../assets/images/cells/thumb-tarde-triste.webp'
import thumbTardeSinpalabra from '../../../../assets/images/cells/thumb-tarde-sinpalabra.webp'
import thumbNocheRadiante from '../../../../assets/images/cells/thumb-noche-radiante.webp'
import thumbNocheAgusto from '../../../../assets/images/cells/thumb-noche-agusto.webp'
import thumbNocheBien from '../../../../assets/images/cells/thumb-noche-bien.webp'
import thumbNocheInquieto from '../../../../assets/images/cells/thumb-noche-inquieto.webp'
import thumbNocheTriste from '../../../../assets/images/cells/thumb-noche-triste.webp'
import thumbNocheSinpalabra from '../../../../assets/images/cells/thumb-noche-sinpalabra.webp'
import entrarDia from '../../../../assets/images/cells/entrar-dia.webp'
import entrarTarde from '../../../../assets/images/cells/entrar-tarde.webp'
import entrarNoche from '../../../../assets/images/cells/entrar-noche.webp'
import notar from '../../../../assets/images/cells/notar.webp'

import type { ImageBand, ImageCellKey } from './image-cell.types'

export const COVER_SOURCES: Record<ImageCellKey, ImageRequireSource> = {
  'dia/radiante': coverDiaRadiante,
  'dia/agusto': coverDiaAgusto,
  'dia/bien': coverDiaBien,
  'dia/inquieto': coverDiaInquieto,
  'dia/triste': coverDiaTriste,
  'dia/sinpalabra': coverDiaSinpalabra,
  'tarde/radiante': coverTardeRadiante,
  'tarde/agusto': coverTardeAgusto,
  'tarde/bien': coverTardeBien,
  'tarde/inquieto': coverTardeInquieto,
  'tarde/triste': coverTardeTriste,
  'tarde/sinpalabra': coverTardeSinpalabra,
  'noche/radiante': coverNocheRadiante,
  'noche/agusto': coverNocheAgusto,
  'noche/bien': coverNocheBien,
  'noche/inquieto': coverNocheInquieto,
  'noche/triste': coverNocheTriste,
  'noche/sinpalabra': coverNocheSinpalabra,
}

export const THUMB_SOURCES: Record<ImageCellKey, ImageRequireSource> = {
  'dia/radiante': thumbDiaRadiante,
  'dia/agusto': thumbDiaAgusto,
  'dia/bien': thumbDiaBien,
  'dia/inquieto': thumbDiaInquieto,
  'dia/triste': thumbDiaTriste,
  'dia/sinpalabra': thumbDiaSinpalabra,
  'tarde/radiante': thumbTardeRadiante,
  'tarde/agusto': thumbTardeAgusto,
  'tarde/bien': thumbTardeBien,
  'tarde/inquieto': thumbTardeInquieto,
  'tarde/triste': thumbTardeTriste,
  'tarde/sinpalabra': thumbTardeSinpalabra,
  'noche/radiante': thumbNocheRadiante,
  'noche/agusto': thumbNocheAgusto,
  'noche/bien': thumbNocheBien,
  'noche/inquieto': thumbNocheInquieto,
  'noche/triste': thumbNocheTriste,
  'noche/sinpalabra': thumbNocheSinpalabra,
}

export const PORTRAIT_SOURCES: Record<ImageBand, ImageRequireSource> = {
  dia: entrarDia,
  tarde: entrarTarde,
  noche: entrarNoche,
}

export const NOTAR_SOURCE: ImageRequireSource = notar
