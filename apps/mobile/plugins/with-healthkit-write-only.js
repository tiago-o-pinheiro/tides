const { withEntitlementsPlist, withInfoPlist } = require('@expo/config-plugins')

const HEALTHKIT_ENTITLEMENT = 'com.apple.developer.healthkit'
const UPDATE_USAGE_KEY = 'NSHealthUpdateUsageDescription'
const SHARE_USAGE_KEY = 'NSHealthShareUsageDescription'
const REMOVED_ENTITLEMENTS = [
  'com.apple.developer.healthkit.background-delivery',
  'com.apple.developer.healthkit.access',
]

const applyEntitlements = (entitlements) => {
  const next = { ...entitlements, [HEALTHKIT_ENTITLEMENT]: true }
  REMOVED_ENTITLEMENTS.forEach((key) => delete next[key])
  return next
}

const requireDescription = (value, optionName, reason) => {
  if (typeof value !== 'string' || value.length === 0) {
    throw new Error(`[with-healthkit-write-only] ${optionName} is required: ${reason}`)
  }
  return value
}

const applyInfoPlist = (infoPlist, updateDescription, shareDescription) => ({
  ...infoPlist,
  [UPDATE_USAGE_KEY]: requireDescription(updateDescription, 'updateDescription', 'the write prompt needs a reason'),
  [SHARE_USAGE_KEY]: requireDescription(shareDescription, 'shareDescription', 'App Store delivery requires the share purpose string'),
})

const withHealthKitWriteOnly = (config, props) => {
  const withEntitlements = withEntitlementsPlist(config, (modConfig) => {
    modConfig.modResults = applyEntitlements(modConfig.modResults)
    return modConfig
  })
  return withInfoPlist(withEntitlements, (modConfig) => {
    modConfig.modResults = applyInfoPlist(modConfig.modResults, props?.updateDescription, props?.shareDescription)
    return modConfig
  })
}

module.exports = withHealthKitWriteOnly
module.exports.applyEntitlements = applyEntitlements
module.exports.applyInfoPlist = applyInfoPlist
