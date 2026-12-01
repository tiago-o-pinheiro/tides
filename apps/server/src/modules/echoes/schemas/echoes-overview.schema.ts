import { Models } from '@tides/models'

export const GetEchoesOverviewDto = {
  tags: ['Echoes'],
  description: 'The latest live themes, people and places from owned days.',
  response: { 200: Models.EchoesOverview },
} as const
