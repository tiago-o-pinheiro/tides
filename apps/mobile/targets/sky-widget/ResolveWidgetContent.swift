import Foundation

struct ResolvedText {
    let phaseName: String?
    let moonSignName: String?
    let noteText: String
}

struct WidgetContent {
    let moon: ResolvedMoon
    let text: ResolvedText?
    let glowMoodIdx: Int?
}

/// Swift port of resolve-widget-content.ts + resolveActiveSkyNote
/// (apps/mobile/src/modules/tides/hooks/daily-sky-note.lib.ts), for a single
/// timeline entry.
///
/// One deliberate, spec-mandated divergence from the Android/JS behavior:
/// when no payload day matches `renderDayKey` (the payload has never been
/// written, or the requested day sits beyond the 7-day horizon),
/// resolve-widget-content.ts falls back to `computeRealMoon(now)` — a live
/// call into the app's own JS ephemeris (`@tides/astro`'s `getSky`). That
/// fallback is NOT ported here: the brief for this build explicitly
/// prohibits a hand-written Swift synodic approximation (it would drift
/// from what the app displays by up to ~14h of phase), and there is no
/// ephemeris available to the widget extension. This resolver instead
/// renders the same `.unknown` "no moon known" ring state used for a day
/// whose own illumination/waxing came back null — see MoonDisc/SkyWidgetMoon.
/// Consequence, stated plainly: unlike Android, an iOS widget added before
/// the app has ever written a payload (§9.2 of the design spec's "fully
/// working... pre-auth" promise) shows the quiet ring, not a live moon —
/// because `useWidgetSync` (apps/mobile/src/core/app/hooks/use-widget-sync.ts)
/// only mounts inside AuthedApp today, so no payload exists pre-auth on
/// either platform; Android happens to paper over that gap with a real-time
/// ephemeris call this extension cannot safely reproduce.
enum ResolveWidgetContent {
    /// Mirrors ANTICIPATION_HOUR in daily-sky-note.lib.ts.
    static let anticipationHour = 20

    static func resolve(payload: WidgetPayload?, renderDayKey: String, localHour: Int) -> WidgetContent {
        guard let payload, let day = payload.days.first(where: { $0.dayKey == renderDayKey }) else {
            return WidgetContent(moon: .unknown, text: nil, glowMoodIdx: nil)
        }

        let moon: ResolvedMoon
        if let illumination = day.illumination, let waxing = day.waxing {
            moon = .known(illumination: illumination, waxing: waxing)
        } else {
            moon = .unknown
        }

        let held = payload.today.map { $0.dayKey == renderDayKey } ?? false
        let glowMoodIdx = held ? payload.today?.moodIdx : nil

        guard let noteText = activeSkyNoteText(held: held, localHour: localHour, today: day.skyNoteText, anticipation: day.anticipationText) else {
            return WidgetContent(moon: moon, text: nil, glowMoodIdx: glowMoodIdx)
        }

        let text = ResolvedText(phaseName: day.phaseName, moonSignName: day.moonSignName, noteText: noteText)
        return WidgetContent(moon: moon, text: text, glowMoodIdx: glowMoodIdx)
    }

    /// Mirrors resolveActiveSkyNote exactly:
    /// `anticipation !== null && (held || localHour >= ANTICIPATION_HOUR) ? anticipation : today`
    private static func activeSkyNoteText(held: Bool, localHour: Int, today: String?, anticipation: String?) -> String? {
        if let anticipation, held || localHour >= anticipationHour {
            return anticipation
        }
        return today
    }
}
