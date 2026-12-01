import { Type } from '@sinclair/typebox'
import { Models } from '@tides/models'
import { UpdateMeInput, UserPublic } from '../schemas/user.schema'

export const GetMeDto = {
  tags: ['User'],
  description: 'Return the authenticated user.',
  response: { 200: UserPublic },
} as const

export const UpdateMeDto = {
  tags: ['User'],
  description: "Update the authenticated user's preferences (language, theme, location, birth date).",
  body: UpdateMeInput,
  response: { 200: UserPublic },
} as const

export const ExportMeDto = {
  tags: ['User'],
  description:
    "Export the authenticated user's profile and every recorded mood entry as a single JSON document.",
  response: { 200: Models.UserExport },
} as const

export const DeleteMeDto = {
  tags: ['User'],
  description:
    "Permanently delete the authenticated user's account and every record attached to it.",
  response: { 204: Type.Null() },
} as const

export const RecordTermsDto = {
  tags: ['User'],
  description:
    "Record the authenticated user's answer to the updated Terms: accept the current documents version (an outdated version is refused), or decline it. The first decline is the one that counts; declining after accepting changes nothing. Returns the user.",
  body: Models.RecordTermsInput,
  response: { 200: UserPublic },
} as const
