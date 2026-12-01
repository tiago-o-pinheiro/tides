import { describe, expect, it } from 'vitest'
import { clientRow, clientsFixture, flagFixture, pulseFixture } from '../admin.fixtures'
import { attentionItems, attentionViews } from './attention-rules'

const quietPulse = pulseFixture()

describe('[attention rules]', () => {
  it('Given nothing unusual, should ask for nothing', () => {
    expect(attentionItems({ pulse: quietPulse, clients: undefined, flags: undefined })).toEqual([])
  })

  it('Given today falling back at twice the usual share with at least three fallbacks, should name it', () => {
    const pulse = pulseFixture({
      attention: { ...quietPulse.attention, fallbackToday: { canned: 6, total: 58 } },
    })
    const [item] = attentionItems({ pulse, clients: undefined, flags: undefined })
    expect(item).toMatchObject({
      view: 'ai',
      text: 'AI fell back to canned text on 6 of 58 calls today. Usually about 1 in 50.',
    })
  })

  it('Given only two fallbacks today, should stay quiet however high the share', () => {
    const pulse = pulseFixture({
      attention: { ...quietPulse.attention, fallbackToday: { canned: 2, total: 3 } },
    })
    expect(attentionItems({ pulse, clients: undefined, flags: undefined })).toEqual([])
  })

  it('Given a build two releases behind with people on it, should point at Clients', () => {
    const pulse = pulseFixture({
      attention: {
        ...quietPulse.attention,
        oldestActiveVersions: [
          { platform: 'android', appVersion: '1.1.0', users: { value: 7, smallSample: true } },
        ],
      },
    })
    const clients = clientsFixture([
      clientRow('android', '1.1.2', 50),
      clientRow('android', '1.1.1', 9),
      clientRow('android', '1.1.0', 7),
      clientRow('unknown', null, 12),
    ])
    expect(attentionItems({ pulse, clients, flags: undefined })).toEqual([
      {
        key: 'old-build-android',
        view: 'clients',
        text: '7 people active in the past 30 days are still on Android 1.1.0, two releases back.',
      },
    ])
  })

  it('Given a build one release behind, should not count it as old', () => {
    const pulse = pulseFixture({
      attention: {
        ...quietPulse.attention,
        oldestActiveVersions: [
          { platform: 'ios', appVersion: '1.1.1', users: { value: 4, smallSample: true } },
        ],
      },
    })
    const clients = clientsFixture([clientRow('ios', '1.1.2', 20), clientRow('ios', '1.1.1', 4)])
    expect(attentionItems({ pulse, clients, flags: undefined })).toEqual([])
  })

  it('Given no new accounts in seven days and the protected flag on its default, should list both', () => {
    const pulse = pulseFixture({
      lastSevenDays: { ...quietPulse.lastSevenDays, signups: { current: 0, previous: 3 } },
    })
    const flags = { asOf: pulse.asOf, flags: [flagFixture({ source: 'default', effective: false })] }
    const items = attentionItems({ pulse, clients: undefined, flags })
    expect(items.map((item) => item.text)).toEqual([
      'No new accounts in the past 7 days.',
      'TIDES_PLUS_FREE_WHILE_SMALL is running on its code default, Off.',
    ])
    expect(attentionViews(items)).toEqual(['growth', 'flags'])
  })

  it('Given the protected flag set in the environment, should leave it alone', () => {
    const flags = { asOf: quietPulse.asOf, flags: [flagFixture({ source: 'env' })] }
    expect(attentionItems({ pulse: quietPulse, clients: undefined, flags })).toEqual([])
  })
})
