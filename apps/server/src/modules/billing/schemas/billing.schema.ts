import { Type, type Static } from '@sinclair/typebox'

const NullableString = Type.Optional(Type.Union([Type.String(), Type.Null()]))
const NullableNumber = Type.Optional(Type.Union([Type.Number(), Type.Null()]))
const NullableStringArray = Type.Optional(
  Type.Union([Type.Array(Type.String()), Type.Null()]),
)

export const RevenueCatWebhookBody = Type.Object(
  {
    event: Type.Object(
      {
        id: Type.String(),
        type: Type.String(),
        app_user_id: NullableString,
        product_id: NullableString,
        expiration_at_ms: NullableNumber,
        event_timestamp_ms: NullableNumber,
        period_type: NullableString,
        store: NullableString,
        transferred_from: NullableStringArray,
        transferred_to: NullableStringArray,
      },
      { additionalProperties: true },
    ),
  },
  { additionalProperties: true },
)
export type RevenueCatWebhookBody = Static<typeof RevenueCatWebhookBody>

export type RevenueCatEvent = RevenueCatWebhookBody['event']
