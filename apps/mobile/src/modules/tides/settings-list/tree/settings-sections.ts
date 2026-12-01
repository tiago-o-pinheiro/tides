import type { SettingsSectionDescriptor } from './settings-sections.types'

export const SETTINGS_SECTIONS: ReadonlyArray<SettingsSectionDescriptor> = [
  {
    id: 'tides-plus',
    rows: [
      {
        id: 'tidesplus',
        kind: 'plus',
        labelKey: 'you.tidesplus.header',
        feltKey: 'you.tidesplus.hint',
      },
    ],
  },
  {
    id: 'account',
    headerKey: 'you.account.header',
    rows: [
      {
        id: 'name',
        kind: 'name',
        labelKey: 'you.account.name.label',
        promptKey: 'you.account.name.prompt',
      },
      {
        id: 'email',
        kind: 'email',
        labelKey: 'you.account.email.label',
        promptKey: 'you.account.email.prompt',
      },
    ],
  },
  {
    id: 'appearance',
    headerKey: 'you.appearance.header',
    rows: [
      {
        id: 'language',
        kind: 'language',
        labelKey: 'you.appearance.language.label',
        promptKey: 'you.appearance.language.prompt',
      },
      {
        id: 'theme',
        kind: 'theme',
        labelKey: 'you.appearance.theme.label',
        promptKey: 'you.appearance.theme.prompt',
      },
    ],
  },
  {
    id: 'reflection',
    headerKey: 'you.reflection.header',
    rows: [
      {
        id: 'lens',
        kind: 'lens',
        labelKey: 'you.reflection.lens.label',
        promptKey: 'you.reflection.lens.prompt',
      },
    ],
  },
  {
    id: 'notifications',
    headerKey: 'you.notifications.header',
    rows: [
      {
        id: 'master',
        kind: 'master',
        labelKey: 'you.notifications.master.label',
        promptKey: 'you.notifications.master.prompt',
      },
      {
        id: 'moon-phase',
        kind: 'trigger',
        prefKey: 'moonPhase',
        labelKey: 'you.notifications.moon-phase.label',
        subKey: 'you.notifications.moon-phase.sub',
      },
      {
        id: 'moon-sign',
        kind: 'trigger',
        prefKey: 'moonSign',
        labelKey: 'you.notifications.moon-sign.label',
        subKey: 'you.notifications.moon-sign.sub',
      },
      {
        id: 'new-insight',
        kind: 'trigger',
        prefKey: 'newInsight',
        labelKey: 'you.notifications.new-insight.label',
        subKey: 'you.notifications.new-insight.sub',
      },
      {
        id: 'daily-reminder',
        kind: 'trigger',
        prefKey: 'dailyReminder',
        labelKey: 'you.notifications.daily-reminder.label',
        subKey: 'you.notifications.daily-reminder.sub',
      },
      {
        id: 'hour',
        kind: 'hour',
        labelKey: 'you.notifications.hour.label',
        subKey: 'you.notifications.hour.sub',
      },
    ],
  },
  {
    id: 'sky',
    headerKey: 'you.sky.header',
    rows: [
      {
        id: 'location',
        kind: 'location',
        labelKey: 'you.sky.location.label',
        promptKey: 'you.sky.location.prompt',
      },
    ],
  },
  {
    id: 'birth',
    headerKey: 'you.birth.header',
    rows: [
      {
        id: 'astrology',
        kind: 'astrology',
        labelKey: 'you.birth.astrology.label',
      },
    ],
  },
  {
    id: 'data',
    headerKey: 'you.data.header',
    rows: [
      {
        id: 'ai-reflections',
        kind: 'data-toggle',
        toggleId: 'ai',
        labelKey: 'you.data.ai.label',
        promptKey: 'you.data.ai.prompt',
      },
      {
        id: 'resurfacing',
        kind: 'data-toggle',
        toggleId: 'resurfacing',
        labelKey: 'you.data.resurfacing.label',
        promptKey: 'you.data.resurfacing.prompt',
      },
      {
        id: 'awareness',
        kind: 'data-toggle',
        toggleId: 'awareness',
        labelKey: 'you.data.awareness.label',
        promptKey: 'you.data.awareness.prompt',
      },
      {
        id: 'dream-journal',
        kind: 'data-toggle',
        toggleId: 'dreams',
        labelKey: 'you.data.dreams.label',
        promptKey: 'you.data.dreams.prompt',
      },
      {
        id: 'apple-health',
        kind: 'data-toggle',
        toggleId: 'appleHealth',
        labelKey: 'you.data.health.label',
        promptKey: 'you.data.health.prompt',
      },
      {
        id: 'export',
        kind: 'export',
        labelKey: 'you.data.export.label',
        promptKey: 'you.data.export.prompt',
      },
      {
        id: 'delete',
        kind: 'delete',
        labelKey: 'you.data.delete.label',
        promptKey: 'you.data.delete.prompt',
      },
    ],
  },
  {
    id: 'support',
    headerKey: 'you.support.header',
    rows: [
      {
        id: 'resources',
        kind: 'resources',
        labelKey: 'you.support.resources.label',
        promptKey: 'you.support.resources.prompt',
      },
      {
        id: 'feedback',
        kind: 'feedback',
        labelKey: 'you.support.feedback.label',
        promptKey: 'you.support.feedback.prompt',
      },
    ],
  },
  {
    id: 'legal',
    headerKey: 'you.legal.header',
    rows: [
      {
        id: 'documents',
        kind: 'legal',
        labelKey: 'you.legal.header',
        promptKey: 'you.legal.prompt',
      },
    ],
  },
  {
    id: 'session',
    headerKey: 'you.sign-out',
    rows: [
      {
        id: 'sign-out',
        kind: 'signout',
        labelKey: 'you.sign-out',
        promptKey: 'you.sign-out.prompt',
      },
    ],
  },
] as const
