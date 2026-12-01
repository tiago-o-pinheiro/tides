// Server `/me` isPremium is canonical; the SDK entitlement is an optimistic
// addition that bridges the gap between a completed purchase and the moment the
// RevenueCat webhook flips the server. The union lets a just-bought sub reflect
// instantly, while a server downgrade converges to false once the store-backed
// SDK entitlement also expires.
export const reconcilePremium = (
  serverIsPremium: boolean,
  sdkHasActiveEntitlement: boolean,
): boolean => serverIsPremium || sdkHasActiveEntitlement
