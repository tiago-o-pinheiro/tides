import { describe, expect, it } from 'vitest'
import { DEFAULT_NOTIFY_PREFS } from './notify-prefs.types'

describe('[DEFAULT_NOTIFY_PREFS]', () => {
  it('Given the module default, should keep every trigger off so a missing or corrupt SecureStore read never silently opts a user in', () => {
    expect(DEFAULT_NOTIFY_PREFS.master).toBe(false)
    expect(DEFAULT_NOTIFY_PREFS.moonPhase).toBe(false)
    expect(DEFAULT_NOTIFY_PREFS.moonSign).toBe(false)
    expect(DEFAULT_NOTIFY_PREFS.newInsight).toBe(false)
    expect(DEFAULT_NOTIFY_PREFS.dailyReminder).toBe(false)
  })
})
