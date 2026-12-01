import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const disk = vi.hoisted(() => ({
  files: new Map<string, string>(),
  failReads: false,
}))

vi.mock('expo-file-system', () => {
  class File {
    readonly uri: string
    constructor(directory: { uri: string }, name: string) {
      this.uri = `${directory.uri}/${name}`
    }
    get exists() {
      return disk.files.has(this.uri)
    }
    create() {
      disk.files.set(this.uri, '')
    }
    write(content: string) {
      if (!disk.files.has(this.uri)) throw new Error('missing file')
      disk.files.set(this.uri, content)
    }
    textSync() {
      if (disk.failReads) throw new Error('read failed')
      const contents = disk.files.get(this.uri)
      if (contents === undefined) throw new Error('missing file')
      return contents
    }
  }
  return { File, Paths: { document: { uri: 'file:///documents' } } }
})

import {
  THEME_PREFERENCE_FILE_NAME,
  readThemePreference,
  resolveInitialTheme,
  writeThemePreference,
} from './theme-preference-store'
import { keyboardAppearanceFor } from '../../services/theme-preference'

const storedUri = `file:///documents/${THEME_PREFERENCE_FILE_NAME}`

describe('[theme-preference-store]', () => {
  beforeEach(() => {
    disk.files.clear()
    disk.failReads = false
  })

  it('Given nothing stored, should read no preference so the build default stands', () => {
    expect(readThemePreference()).toBeNull()
  })

  it('Given a written choice, should read it back', () => {
    writeThemePreference('light')
    expect(readThemePreference()).toBe('light')

    writeThemePreference('dark')
    expect(readThemePreference()).toBe('dark')
  })

  it('Given the native side reads the same file, should store the bare theme word', () => {
    writeThemePreference('light')
    expect(disk.files.get(storedUri)).toBe('light')
  })

  it('Given an unknown value on disk, should read no preference', () => {
    disk.files.set(storedUri, 'sepia')
    expect(readThemePreference()).toBeNull()
  })

  it('Given a failing read, should fall back to no preference instead of throwing at boot', () => {
    disk.files.set(storedUri, 'light')
    disk.failReads = true
    expect(readThemePreference()).toBeNull()
  })

  describe('resolveInitialTheme', () => {
    afterEach(() => {
      vi.unstubAllEnvs()
    })

    it('Given nothing stored on a production build, should open Dark and leave the system untouched', () => {
      expect(resolveInitialTheme()).toEqual({ scheme: 'dark', isPinned: false })
    })

    it('Given a stored Light choice, should open Light before the first frame', () => {
      writeThemePreference('light')
      expect(resolveInitialTheme()).toEqual({ scheme: 'light', isPinned: true })
    })

    it('Given the preview-light build, should open Light until the person chooses', () => {
      vi.stubEnv('EXPO_PUBLIC_TIDES_THEME', 'light')
      expect(resolveInitialTheme()).toEqual({ scheme: 'light', isPinned: true })
    })

    it('Given a stored Dark choice on the preview-light build, should honour the person', () => {
      vi.stubEnv('EXPO_PUBLIC_TIDES_THEME', 'light')
      writeThemePreference('dark')
      expect(resolveInitialTheme()).toEqual({ scheme: 'dark', isPinned: true })
    })
  })

  it('Given an unpinned Dark, should leave the keyboard to the system as before', () => {
    expect(keyboardAppearanceFor('dark', false)).toBeUndefined()
    expect(keyboardAppearanceFor('light', true)).toBe('light')
    expect(keyboardAppearanceFor('dark', true)).toBe('dark')
  })
})
