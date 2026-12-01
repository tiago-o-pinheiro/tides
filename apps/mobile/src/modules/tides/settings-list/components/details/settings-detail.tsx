import { useAuth } from '../../../../../core/services/auth/auth-store'
import { useCallback, useEffect, useMemo, useRef } from 'react'
import { type Models } from '@tides/models'
import { usePlatformFeature } from '@tides/ui/hooks/use-platform-feature'
import { patchMe } from '../../../you-edits/patch-me'
import { recordAstrologyOffer } from '../../../echoes/astrology-offer-card/astrology-offer-state'
import { usePremium } from '../../../../../core/services/purchases/use-premium'
import { useHaze } from '../../../../../common/components'
import { useLanguage, useTranslate } from '../../../../language'
import { useNotifyPrefsContext } from '../../../../notifications'
import { useSettingsTogglePrefs } from '../../../settings-wheel/hooks/use-settings-toggle-prefs'
import { type useRowSaveState } from '../../hooks/use-row-save-state'
import type { SettingsDetailRoute } from '../../tree/settings-sections.types'
import { AstrologyLayerDetail } from './astrology-layer-detail'
import { BirthDateDetail } from './birth-date-detail'
import { BirthPlaceDetail } from './birth-place-detail'
import { BirthRemoveDetail } from './birth-remove-detail'
import { BirthTimeDetail } from './birth-time-detail'
import { AppleHealthDetail } from './apple-health-detail'
import { DataToggleDetail } from './data-toggle-detail'
import { DeleteDetail } from './delete-detail'
import { EmailDetail } from './email-detail'
import { ExportDetail } from './export-detail'
import { FeedbackDetail } from './feedback-detail'
import { HourDetail } from './hour-detail'
import { LanguageDetail } from './language-detail'
import { LegalDetail } from './legal-detail'
import { LensDetail } from './lens-detail'
import { ThemeDetail } from './theme-detail'
import { LocationDetail } from './location-detail'
import { NameDetail } from './name-detail'
import { NotifyMasterDetail } from './notify-master-detail'
import { ResourcesDetail } from './resources-detail'
import type { SettingsDetailContext } from './settings-detail.types'
import { SignoutDetail } from './signout-detail'
import { TriggerDetail } from './trigger-detail'
import { astrologyEnabledOf, firstMissingBirthDetail } from '../../lib'
import { isAstrologyRoute } from './is-astrology-route'
import { resetAstrologyLayerData } from '../../../you-edits/reset-astrology-layer-data'

type SettingsDetailProps = {
  route: SettingsDetailRoute
  onBack: () => void
  onOpenDetail: (route: SettingsDetailRoute) => void
  dismissSurface: () => void
  detailIsRoot: boolean
  rowSaveState: ReturnType<typeof useRowSaveState>
}

export const SettingsDetail = ({
  route,
  onBack,
  onOpenDetail,
  dismissSurface,
  detailIsRoot,
  rowSaveState,
}: SettingsDetailProps) => {
  const t = useTranslate()
  const { language, setLanguage } = useLanguage()
  const { user } = useAuth()
  const premium = usePremium()
  const notify = useNotifyPrefsContext()
  const haze = useHaze()
  const toggles = useSettingsTogglePrefs({ notifications: notify, haze, t })
  const astrologyCarried = usePlatformFeature('astrology')
  const routeUnavailable = !astrologyCarried && isAstrologyRoute(route)

  useEffect(() => {
    if (routeUnavailable) onBack()
  }, [routeUnavailable, onBack])

  const routeKey = `${user?.id}:${route.kind}:${'pendingEnable' in route && route.pendingEnable}`
  const session = useMemo(() => ({ routeKey }), [routeKey])
  const activeRoute = useRef<typeof session | null>(session)
  const enabling = useRef(false)
  useEffect(() => {
    activeRoute.current = session
    return () => { activeRoute.current = null }
  }, [session])

  const onPendingBirthStepSaved = useCallback(async (updatedUser: Models.User) => {
    if (activeRoute.current !== session || routeUnavailable || enabling.current) return
    const missing = firstMissingBirthDetail(updatedUser)
    if (missing !== null) {
      onOpenDetail({ kind: missing, pendingEnable: true })
      return
    }
    enabling.current = true
    try {
      const saved = await patchMe({ astrologyEnabled: true })
      if (!astrologyEnabledOf(saved)) throw new Error('Incomplete birth bundle')
      resetAstrologyLayerData()
      void recordAstrologyOffer('shown').catch(() => {})
      if (activeRoute.current !== session) return
      haze.show({ message: t('settings.saved.haze'), tone: 'acknowledged', dedupeKey: 'settings.astrology-layer.saved' })
      onOpenDetail({ kind: 'astrology-toggle' })
    } catch {
      if (activeRoute.current !== session) return
      haze.show({ message: t('settings.save.unmet.haze'), tone: 'unmet', dedupeKey: 'settings.astrology-layer.failed' })
      onOpenDetail({ kind: 'astrology-toggle' })
    } finally {
      enabling.current = false
    }
  }, [haze, onOpenDetail, session, routeUnavailable, t])

  const ctx: SettingsDetailContext = {
    t,
    user,
    language,
    setLanguage,
    premium,
    notify,
    toggles,
    haze,
    rowSaveState,
    onBack,
    onOpenDetail,
    onPendingBirthStepSaved,
    dismissSurface,
    detailIsRoot,
  }

  if (routeUnavailable) return null

  switch (route.kind) {
    case 'name':
      return <NameDetail ctx={ctx} />
    case 'email':
      return <EmailDetail ctx={ctx} />
    case 'language':
      return <LanguageDetail ctx={ctx} />
    case 'theme':
      return <ThemeDetail ctx={ctx} />
    case 'lens':
      return <LensDetail ctx={ctx} />
    case 'notify-master':
      return <NotifyMasterDetail ctx={ctx} />
    case 'trigger':
      return (
        <TriggerDetail
          ctx={ctx}
          id={route.id}
          onOpenHour={() => onOpenDetail({ kind: 'hour' })}
        />
      )
    case 'hour':
      return <HourDetail ctx={ctx} />
    case 'location':
      return <LocationDetail ctx={ctx} />
    case 'astrology-toggle':
      return <AstrologyLayerDetail ctx={ctx} />
    case 'birth-date':
      return <BirthDateDetail ctx={ctx} pendingEnable={route.pendingEnable === true} />
    case 'birth-time':
      return <BirthTimeDetail ctx={ctx} pendingEnable={route.pendingEnable === true} />
    case 'birth-place':
      return <BirthPlaceDetail ctx={ctx} pendingEnable={route.pendingEnable === true} />
    case 'birth-remove':
      return <BirthRemoveDetail ctx={ctx} />
    case 'data-toggle':
      return route.id === 'appleHealth' ? (
        <AppleHealthDetail ctx={ctx} />
      ) : (
        <DataToggleDetail ctx={ctx} id={route.id} />
      )
    case 'export':
      return <ExportDetail ctx={ctx} />
    case 'delete':
      return <DeleteDetail ctx={ctx} />
    case 'resources':
      return <ResourcesDetail ctx={ctx} />
    case 'feedback':
      return <FeedbackDetail ctx={ctx} />
    case 'legal':
      return <LegalDetail ctx={ctx} />
    case 'signout':
      return <SignoutDetail ctx={ctx} />
    default: {
      const exhaustive: never = route
      return exhaustive
    }
  }
}
