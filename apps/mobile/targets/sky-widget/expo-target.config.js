/** @type {import('@bacons/apple-targets/app.plugin').Config} */
module.exports = {
  type: 'widget',
  name: 'sky-widget',
  displayName: 'The sky today',
  bundleIdentifier: '.sky-widget',
  deploymentTarget: '17.0',
  entitlements: {
    'com.apple.security.application-groups': ['group.com.tidesmobile.app'],
  },
}
