export type StateOfMindLabelName = 'happy' | 'content' | 'sad'

export type StateOfMindRule = {
  labels: readonly StateOfMindLabelName[]
  valence: readonly [number, number, number, number, number]
}

export const STATE_OF_MIND_BY_MOOD_SLOT: readonly StateOfMindRule[] = [
  { labels: ['happy'], valence: [0.29, 0.29, 0.57, 0.57, 0.86] },
  { labels: ['content'], valence: [0.29, 0.29, 0.29, 0.57, 0.57] },
  { labels: [], valence: [0, 0, 0, 0, 0] },
  { labels: [], valence: [-0.29, -0.29, -0.29, -0.57, -0.57] },
  { labels: ['sad'], valence: [-0.29, -0.29, -0.57, -0.57, -0.86] },
]
