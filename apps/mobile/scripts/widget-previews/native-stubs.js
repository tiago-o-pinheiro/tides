const { plugin } = require('bun')

// The preview generator imports the shipped render path — the SVG builders, the
// styleguide tokens, the type-fitting helpers — so the picker cannot drift from
// what the home screen draws. That path reaches `react-native` through three
// packages whose Flow-typed sources Bun cannot parse, and none of the three is
// ever called here: only pure functions and token objects are. Stubbing the
// three at the module boundary is what makes the real builders importable
// outside the app. Mirrors the `vi.mock` calls the widget specs already use.
const nullComponent = () => null

const identityEasing = (progress) => progress

plugin({
  name: 'widget-preview-native-stubs',
  setup(build) {
    build.module('react-native-svg', () => ({
      exports: {
        default: nullComponent,
        Circle: nullComponent,
        Defs: nullComponent,
        Mask: nullComponent,
        Path: nullComponent,
        RadialGradient: nullComponent,
        Rect: nullComponent,
        Stop: nullComponent,
      },
      loader: 'object',
    }))

    build.module('react-native-reanimated', () => ({
      exports: {
        Easing: {
          bezier: () => identityEasing,
          out: () => identityEasing,
          in: () => identityEasing,
          inOut: () => identityEasing,
          cubic: identityEasing,
          linear: identityEasing,
        },
      },
      loader: 'object',
    }))

    build.module('react-native-android-widget', () => ({
      exports: {
        FlexWidget: nullComponent,
        TextWidget: nullComponent,
        SvgWidget: nullComponent,
        OverlapWidget: nullComponent,
        ImageWidget: nullComponent,
      },
      loader: 'object',
    }))
  },
})
