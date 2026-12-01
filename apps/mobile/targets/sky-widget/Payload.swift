import Foundation

/// Codable mirror of `apps/mobile/src/modules/widget/payload.types.ts`. Field
/// names and JSON shape must match exactly — this struct has no CodingKeys
/// because the JSON keys are already camelCase and identical to the TS type.
struct WidgetDay: Codable {
    let dayKey: String
    let skyNoteText: String?
    let anticipationText: String?
    let phaseName: String?
    let moonSignName: String?
    let illumination: Double?
    let waxing: Bool?
}

struct WidgetToday: Codable {
    let dayKey: String
    let moodIdx: Int
}

struct WidgetPayload: Codable {
    static let currentVersion = 1
    static let dayHorizon = 7

    let version: Int
    let locale: String
    let timeZone: String
    let days: [WidgetDay]
    let today: WidgetToday?

    /// The app's `isWidgetPayload` guard (widget-payload-store.ts) is the
    /// authoritative validator; this is a lighter defensive check on the
    /// widget side, since a payload that fails it should render the quiet
    /// state rather than crash the extension.
    var isWellFormed: Bool {
        version == WidgetPayload.currentVersion && days.count == WidgetPayload.dayHorizon
    }
}

enum WidgetPayloadStore {
    static let appGroupIdentifier = "group.com.tidesmobile.app"
    static let storageKey = "tides.widget.v1"

    /// Mirrors `ExtensionStorage.setObject`'s write format (see
    /// node_modules/@bacons/apple-targets/ios/ExtensionStorageModule.swift):
    /// the JS side always JSON-serializes the payload before it reaches
    /// UserDefaults, so this reads it back the same way the module's own
    /// `get()` function does — raw JSON `Data`, not a plist-encoded value.
    static func load() -> WidgetPayload? {
        guard let defaults = UserDefaults(suiteName: appGroupIdentifier),
              let data = defaults.data(forKey: storageKey)
        else { return nil }

        guard let payload = try? JSONDecoder().decode(WidgetPayload.self, from: data),
              payload.isWellFormed
        else { return nil }

        return payload
    }
}
