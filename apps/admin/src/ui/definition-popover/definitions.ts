export const DEFINITIONS = {
  'last-seen':
    'Last seen is the last time the phone reached the server, which can happen in the background.',
  'admin-excluded': 'Admin accounts are excluded from every number.',
  'active-today':
    'People whose phone reached the server in the past 24 hours. Background calls can count.',
  'active-week':
    'People whose phone reached the server in the past 7 days. Background calls can count.',
  'active-month':
    'People whose phone reached the server in the past 30 days. This is the number the Tides+ trigger counts. The line under it counts the people who checked in.',
  'new-accounts': 'Accounts created in the rolling 7 days, against the 7 days before them.',
  'check-ins': 'Check-ins saved in the rolling 7 days, against the 7 days before them.',
  'retention-day':
    'People who checked in exactly that many days after signing up, out of everyone whose day has come.',
  'check-in-days': 'How many different days each person checked in during the last full week.',
  'usual-gap': 'The middle gap between one check-in day and the next, across everyone.',
  'fallback-share':
    'Calls answered with canned text because the AI timed out or failed. Designed canned templates are not counted.',
  projection:
    'The past 30 days of spend per person who checked in, times 1,000. Read it as a ceiling.',
  'newest-build': 'People whose latest build is the newest one seen, out of everyone active.',
} as const

export type DefinitionId = keyof typeof DEFINITIONS
