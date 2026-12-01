import { Suspense, lazy, type ComponentType, type LazyExoticComponent } from 'react'
import { VIEWS, type ViewKey } from '../../../core/routing/views'
import { ViewHeader } from '../../../ui/view-header'

type LazyView = LazyExoticComponent<ComponentType>

const VIEW_COMPONENTS: Record<ViewKey, LazyView> = {
  overview: lazy(() =>
    import('../../../views/overview').then((module) => ({ default: module.OverviewView })),
  ),
  growth: lazy(() =>
    import('../../../views/growth').then((module) => ({ default: module.GrowthView })),
  ),
  retention: lazy(() =>
    import('../../../views/retention').then((module) => ({ default: module.RetentionView })),
  ),
  engagement: lazy(() =>
    import('../../../views/engagement').then((module) => ({ default: module.EngagementView })),
  ),
  'mood-sky': lazy(() =>
    import('../../../views/mood-sky').then((module) => ({ default: module.MoodSkyView })),
  ),
  features: lazy(() =>
    import('../../../views/features').then((module) => ({ default: module.FeaturesView })),
  ),
  ai: lazy(() => import('../../../views/ai').then((module) => ({ default: module.AiView }))),
  clients: lazy(() =>
    import('../../../views/clients').then((module) => ({ default: module.ClientsView })),
  ),
  users: lazy(() =>
    import('../../../views/users').then((module) => ({ default: module.UsersView })),
  ),
  flags: lazy(() =>
    import('../../../views/flags').then((module) => ({ default: module.FlagsView })),
  ),
}

interface ViewOutletProps {
  view: ViewKey
}

export const ViewOutlet = ({ view }: ViewOutletProps) => {
  const View = VIEW_COMPONENTS[view]

  return (
    <Suspense fallback={<ViewHeader title={VIEWS[view].label} question={VIEWS[view].question} />}>
      <View />
    </Suspense>
  )
}
