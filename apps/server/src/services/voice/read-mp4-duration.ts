const HEADER_BYTES = 8
const MAX_DEPTH = 6
const AAC_FRAME_SAMPLES = 1024
const MIN_SAMPLE_RATE = 8000
const MAX_SAMPLE_RATE = 48000
const DURATION_DISAGREEMENT_SECONDS = 1
const AAC_OBJECT_TYPES: readonly number[] = [0x40, 0x66, 0x67, 0x68]
const SAMPLING_FREQUENCIES: readonly number[] = [96000, 88200, 64000, 48000, 44100, 32000, 24000, 22050, 16000, 12000, 11025, 8000, 7350]
const PLAIN_AAC_AUDIO_OBJECT_TYPES: readonly number[] = [1, 2]
const PLAIN_CONFIG_BYTES = 2
const MAX_PLAUSIBLE_BITRATE = 128_000
const CONTAINERS = new Set(['moov', 'trak', 'mdia', 'minf', 'stbl'])

type Box = { type: string; payloadStart: number; end: number }

export type AudioTrackAnalysis =
  | { ok: true; movieSeconds: number; mediaSeconds: number; sampleTableSeconds: number; frameSeconds: number }
  | { ok: false; reason: string }

type TrackFacts = {
  handler: string | null
  mediaTimescale: number | null
  mediaDuration: number | null
  sttsTicks: number | null
  sampleCount: number | null
  sampleBytes: number | null
  format: string | null
  sampleRate: number | null
  aacObjectType: number | null
  configRate: number | null
  configValid: boolean
}

const readBox = (audio: Buffer, offset: number, limit: number): Box | null => {
  if (offset + HEADER_BYTES > limit) return null
  let size = audio.readUInt32BE(offset)
  const type = audio.toString('latin1', offset + 4, offset + 8)
  let headerBytes = HEADER_BYTES
  if (size === 1) {
    if (offset + 16 > limit) return null
    const large = audio.readBigUInt64BE(offset + 8)
    if (large > BigInt(limit)) return null
    size = Number(large)
    headerBytes = 16
  } else if (size === 0) {
    size = limit - offset
  }
  if (size < headerBytes || offset + size > limit) return null
  return { type, payloadStart: offset + headerBytes, end: offset + size }
}

const children = (audio: Buffer, box: Pick<Box, 'payloadStart' | 'end'>): Box[] => {
  const found: Box[] = []
  let offset = box.payloadStart
  while (offset < box.end) {
    const child = readBox(audio, offset, box.end)
    if (child === null) break
    found.push(child)
    offset = child.end
  }
  return found
}

const readVersionedTimescale = (audio: Buffer, box: Box): { timescale: number; duration: number } | null => {
  const version = audio[box.payloadStart]
  const fields = box.payloadStart + 4
  if (version === 0 && box.end - fields >= 16) {
    return { timescale: audio.readUInt32BE(fields + 8), duration: audio.readUInt32BE(fields + 12) }
  }
  if (version === 1 && box.end - fields >= 28) {
    return { timescale: audio.readUInt32BE(fields + 16), duration: Number(audio.readBigUInt64BE(fields + 20)) }
  }
  return null
}

const readSampleTimeTicks = (audio: Buffer, box: Box): number | null => {
  if (box.end - box.payloadStart < 8) return null
  const entries = audio.readUInt32BE(box.payloadStart + 4)
  if (box.payloadStart + 8 + entries * 8 > box.end) return null
  let ticks = 0
  for (let index = 0; index < entries; index += 1) {
    const at = box.payloadStart + 8 + index * 8
    ticks += audio.readUInt32BE(at) * audio.readUInt32BE(at + 4)
  }
  return ticks
}

const readSampleSizes = (audio: Buffer, box: Box): { count: number; bytes: number } | null => {
  if (box.end - box.payloadStart < 12) return null
  const uniform = audio.readUInt32BE(box.payloadStart + 4)
  const count = audio.readUInt32BE(box.payloadStart + 8)
  if (uniform !== 0) return { count, bytes: uniform * count }
  if (box.payloadStart + 12 + count * 4 > box.end) return null
  let bytes = 0
  for (let index = 0; index < count; index += 1) bytes += audio.readUInt32BE(box.payloadStart + 12 + index * 4)
  return { count, bytes }
}

const readDescriptorLength = (audio: Buffer, at: number): { length: number; next: number } | null => {
  let length = 0
  let cursor = at
  for (let step = 0; step < 4; step += 1) {
    const byte = audio[cursor]
    if (byte === undefined) return null
    length = (length << 7) | (byte & 0x7f)
    cursor += 1
    if ((byte & 0x80) === 0) return { length, next: cursor }
  }
  return null
}

type AacConfig = { objectType: number; configRate: number | null; valid: boolean }

const readBits = (bytes: Buffer, from: number, count: number): number => {
  let value = 0
  for (let bit = 0; bit < count; bit += 1) {
    const position = from + bit
    const byte = bytes[position >> 3] ?? 0
    value = (value << 1) | ((byte >> (7 - (position & 7))) & 1)
  }
  return value
}

const parseAudioSpecificConfig = (config: Buffer): { configRate: number | null; valid: boolean } => {
  if (config.length !== PLAIN_CONFIG_BYTES) return { configRate: null, valid: false }
  const audioObjectType = readBits(config, 0, 5)
  const frequencyIndex = readBits(config, 5, 4)
  const frameLengthFlag = readBits(config, 9 + 4, 1)
  const configRate = frequencyIndex < SAMPLING_FREQUENCIES.length ? (SAMPLING_FREQUENCIES[frequencyIndex] ?? null) : null
  const valid = PLAIN_AAC_AUDIO_OBJECT_TYPES.includes(audioObjectType) && frameLengthFlag === 0 && configRate !== null
  return { configRate, valid }
}

const readAacConfig = (audio: Buffer, esds: Box): AacConfig | null => {
  let cursor = esds.payloadStart + 4
  if (audio[cursor] !== 0x03) return null
  const es = readDescriptorLength(audio, cursor + 1)
  if (es === null) return null
  cursor = es.next + 3
  if (audio[cursor] !== 0x04) return null
  const decoder = readDescriptorLength(audio, cursor + 1)
  if (decoder === null) return null
  const objectType = audio[decoder.next]
  if (objectType === undefined) return null
  const specificAt = decoder.next + 13
  if (audio[specificAt] !== 0x05) return { objectType, configRate: null, valid: false }
  const specific = readDescriptorLength(audio, specificAt + 1)
  if (specific === null) return { objectType, configRate: null, valid: false }
  const config = audio.subarray(specific.next, specific.next + specific.length)
  return { objectType, ...parseAudioSpecificConfig(config) }
}

const readSampleDescription = (audio: Buffer, box: Box, facts: TrackFacts): void => {
  const entryStart = box.payloadStart + 8
  const entry = readBox(audio, entryStart, box.end)
  if (entry === null || entry.end - entryStart < 36) return
  facts.format = audio.toString('latin1', entryStart + 4, entryStart + 8)
  facts.sampleRate = audio.readUInt16BE(entryStart + 32)
  const nested = children(audio, { payloadStart: entryStart + 36, end: entry.end })
  const esds = nested.find((child) => child.type === 'esds')
  const config = esds === undefined ? null : readAacConfig(audio, esds)
  facts.aacObjectType = config?.objectType ?? null
  facts.configRate = config?.configRate ?? null
  facts.configValid = config?.valid ?? false
}

const collectTrackFacts = (audio: Buffer, track: Box): TrackFacts => {
  const facts: TrackFacts = {
    handler: null,
    mediaTimescale: null,
    mediaDuration: null,
    sttsTicks: null,
    sampleCount: null,
    sampleBytes: null,
    format: null,
    sampleRate: null,
    aacObjectType: null,
    configRate: null,
    configValid: false,
  }
  const walk = (box: Box, depth: number): void => {
    for (const child of children(audio, box)) {
      if (child.type === 'mdhd') {
        const header = readVersionedTimescale(audio, child)
        if (header !== null) {
          facts.mediaTimescale = header.timescale
          facts.mediaDuration = header.duration
        }
      } else if (child.type === 'hdlr' && child.end - child.payloadStart >= 12) {
        facts.handler = audio.toString('latin1', child.payloadStart + 8, child.payloadStart + 12)
      } else if (child.type === 'stts') {
        facts.sttsTicks = readSampleTimeTicks(audio, child)
      } else if (child.type === 'stsz') {
        const sizes = readSampleSizes(audio, child)
        facts.sampleCount = sizes?.count ?? null
        facts.sampleBytes = sizes?.bytes ?? null
      } else if (child.type === 'stsd') {
        readSampleDescription(audio, child, facts)
      } else if (CONTAINERS.has(child.type) && depth < MAX_DEPTH) {
        walk(child, depth + 1)
      }
    }
  }
  walk(track, 0)
  return facts
}

const findMovieSeconds = (audio: Buffer, movie: Box): number | null => {
  const header = children(audio, movie).find((child) => child.type === 'mvhd')
  if (header === undefined) return null
  const parsed = readVersionedTimescale(audio, header)
  return parsed !== null && parsed.timescale > 0 ? parsed.duration / parsed.timescale : null
}

const reject = (reason: string): AudioTrackAnalysis => ({ ok: false, reason })

export const analyzeAudioTrack = (audio: Buffer): AudioTrackAnalysis => {
  const movie = children(audio, { payloadStart: 0, end: audio.length }).find((box) => box.type === 'moov')
  if (movie === undefined) return reject('no-movie')
  const movieSeconds = findMovieSeconds(audio, movie)
  if (movieSeconds === null) return reject('no-movie-header')

  const soundTrack = children(audio, movie)
    .filter((box) => box.type === 'trak')
    .map((track) => collectTrackFacts(audio, track))
    .find((facts) => facts.handler === 'soun')
  if (soundTrack === undefined) return reject('no-audio-track')
  if (soundTrack.format !== 'mp4a' || soundTrack.aacObjectType === null || !AAC_OBJECT_TYPES.includes(soundTrack.aacObjectType)) {
    return reject('not-aac')
  }
  const { configRate, mediaTimescale, mediaDuration, sttsTicks, sampleCount, sampleBytes } = soundTrack
  if (!soundTrack.configValid || configRate === null) return reject('audio-config')
  if (configRate < MIN_SAMPLE_RATE || configRate > MAX_SAMPLE_RATE) return reject('sample-rate')
  if (mediaTimescale === null || mediaTimescale <= 0 || mediaDuration === null) return reject('no-media-header')
  if (sttsTicks === null || sampleCount === null || sampleBytes === null) return reject('no-sample-table')
  if (sampleBytes > audio.length) return reject('samples-exceed-file')

  const mediaSeconds = mediaDuration / mediaTimescale
  const sampleTableSeconds = sttsTicks / mediaTimescale
  const frameSeconds = (sampleCount * AAC_FRAME_SAMPLES) / configRate
  const derived = [movieSeconds, mediaSeconds, sampleTableSeconds, frameSeconds]
  if (derived.some((value) => !Number.isFinite(value) || value <= 0)) return reject('empty')
  if (Math.max(...derived) - Math.min(...derived) > DURATION_DISAGREEMENT_SECONDS) return reject('durations-disagree')
  if ((sampleBytes * 8) / Math.max(...derived) > MAX_PLAUSIBLE_BITRATE) return reject('implausible-bitrate')
  return { ok: true, movieSeconds, mediaSeconds, sampleTableSeconds, frameSeconds }
}

export const longestDerivedSeconds = (analysis: Extract<AudioTrackAnalysis, { ok: true }>): number =>
  Math.max(analysis.movieSeconds, analysis.mediaSeconds, analysis.sampleTableSeconds, analysis.frameSeconds)
