// InteractionManager.runAfterInteractions is not a reliable "app is
// interactive" signal at cold start: Reanimated `entering` fades register no
// interaction handles, so it resolves at mount, before the screen has even
// painted. A fixed floor is a weaker-sounding but actually observable
// deferral — it guarantees ephemeris batch work never starts within this
// window, regardless of what the interaction queue reports.
const APP_INTERACTIVE_COOLDOWN_MS = 1500

export const waitForAppInteractive = (): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, APP_INTERACTIVE_COOLDOWN_MS))
