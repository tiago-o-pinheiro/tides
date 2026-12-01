const box = (type: string, payload: Buffer): Buffer => {
  const header = Buffer.alloc(8)
  header.writeUInt32BE(payload.length + 8, 0)
  header.write(type, 4, 'latin1')
  return Buffer.concat([header, payload])
}

const u32 = (value: number): Buffer => {
  const buffer = Buffer.alloc(4)
  buffer.writeUInt32BE(value >>> 0, 0)
  return buffer
}

export type M4aFixture = {
  seconds?: number
  movieSeconds?: number
  mediaSeconds?: number
  sttsSeconds?: number
  frames?: number
  sampleRate?: number
  format?: string
  objectType?: number
  handler?: string
  withTrack?: boolean
  version?: 0 | 1
  marker?: string
  configRate?: number
  timescale?: number
  configBytes?: Buffer
  frameLengthFlag?: 0 | 1
  audioObjectType?: number
  bytesPerFrame?: number
}

const FRAME = 1024
const FREQUENCIES = [96000, 88200, 64000, 48000, 44100, 32000, 24000, 22050, 16000, 12000, 11025, 8000, 7350]

const audioSpecificConfig = (rate: number, audioObjectType: number, frameLengthFlag: number): Buffer => {
  const index = FREQUENCIES.indexOf(rate)
  const bits = (audioObjectType << 11) | ((index < 0 ? 15 : index) << 7) | (1 << 3) | (frameLengthFlag << 2)
  return Buffer.from([(bits >> 8) & 0xff, bits & 0xff])
}

const movieHeader = (seconds: number, version: 0 | 1): Buffer => {
  const payload = Buffer.alloc(100)
  if (version === 1) {
    payload[0] = 1
    payload.writeUInt32BE(1000, 4 + 16)
    payload.writeBigUInt64BE(BigInt(Math.round(seconds * 1000)), 4 + 20)
  } else {
    payload.writeUInt32BE(1000, 4 + 8)
    payload.writeUInt32BE(Math.round(seconds * 1000), 4 + 12)
  }
  return box('mvhd', payload)
}

const mediaHeader = (seconds: number, timescale: number): Buffer => {
  const payload = Buffer.alloc(24)
  payload.writeUInt32BE(timescale, 12)
  payload.writeUInt32BE(Math.round(seconds * timescale), 16)
  return box('mdhd', payload)
}

const handlerBox = (handler: string): Buffer => {
  const payload = Buffer.alloc(24)
  payload.write(handler, 8, 'latin1')
  return box('hdlr', payload)
}

const esdsBox = (objectType: number, config: Buffer): Buffer =>
  box(
    'esds',
    Buffer.concat([
      Buffer.from([0, 0, 0, 0, 0x03, 0x19, 0, 1, 0, 0x04, 13 + 2 + config.length, objectType, 0x15]),
      Buffer.alloc(11),
      Buffer.from([0x05, config.length]),
      config,
    ]),
  )

const sampleEntry = (format: string, sampleRate: number, objectType: number, config: Buffer): Buffer => {
  const body = Buffer.alloc(28)
  body.writeUInt16BE(1, 6)
  body.writeUInt16BE(1, 16)
  body.writeUInt16BE(16, 18)
  body.writeUInt16BE(sampleRate, 24)
  return box(format, Buffer.concat([body, esdsBox(objectType, config)]))
}

export const buildM4a = ({
  seconds = 42,
  movieSeconds = seconds,
  mediaSeconds = seconds,
  sttsSeconds = seconds,
  frames,
  sampleRate = 16000,
  format = 'mp4a',
  objectType = 0x40,
  handler = 'soun',
  withTrack = true,
  version = 0,
  marker,
  configRate,
  timescale,
  configBytes,
  frameLengthFlag = 0,
  audioObjectType = 2,
  bytesPerFrame = 4,
}: M4aFixture = {}): Buffer => {
  const frameCount = frames ?? Math.round((seconds * sampleRate) / FRAME)
  const sttsDelta = FRAME
  const mediaTimescale = timescale ?? sampleRate
  const config = configBytes ?? audioSpecificConfig(configRate ?? sampleRate, audioObjectType, frameLengthFlag)
  const sttsCount = Math.round((sttsSeconds * mediaTimescale) / sttsDelta)
  const stts = box('stts', Buffer.concat([u32(0), u32(1), u32(sttsCount), u32(sttsDelta)]))
  const stsz = box('stsz', Buffer.concat([u32(0), u32(bytesPerFrame), u32(frameCount)]))
  const stsd = box('stsd', Buffer.concat([u32(0), u32(1), sampleEntry(format, sampleRate, objectType, config)]))
  const stbl = box('stbl', Buffer.concat([stsd, stts, stsz]))
  const mdia = box('mdia', Buffer.concat([mediaHeader(mediaSeconds, mediaTimescale), handlerBox(handler), box('minf', stbl)]))
  const trak = box('trak', mdia)
  const moov = box('moov', Buffer.concat([movieHeader(movieSeconds, version), withTrack ? trak : Buffer.alloc(0)]))
  const sampleBytes = frameCount * bytesPerFrame
  const mdat = box('mdat', Buffer.concat([Buffer.from(marker ?? ''), Buffer.alloc(Math.max(sampleBytes, 16))]))
  return Buffer.concat([box('ftyp', Buffer.from('M4A \0\0\0\0M4A mp42isom', 'latin1')), mdat, moov])
}
