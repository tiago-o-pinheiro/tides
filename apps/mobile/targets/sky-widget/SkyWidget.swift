import SwiftUI
import WidgetKit

/// Must match SKY_WIDGET_NAME in
/// apps/mobile/src/modules/widget/sky-widget-config.ts — the app calls
/// `ExtensionStorage.reloadWidget("SkyWidget")` by this exact kind string.
private let widgetKind = "SkyWidget"

/// Local hours at which a new timeline entry is built for each of the 7
/// payload days: local midnight, dawn, 09:00, 12:00, 15:00, 18:00, the
/// 20:00 anticipation boundary, and 22:00 (§8.2 of both the design spec and
/// the tech plan — "~8 entries per local day"). "Dawn" is hour 5, matching
/// getTimeOfDay's own morning-bucket start (packages/astro/src/get-time-of-day.ts)
/// — the design spec names the boundary without a number; this is the one
/// reading consistent with the function it's meant to track.
private let dailyBoundaryHours = [0, 5, 9, 12, 15, 18, 20, 22]

struct SkyWidgetProvider: TimelineProvider {
    func placeholder(in context: Context) -> SkyWidgetEntry {
        quietEntry(date: Date(), locale: "en")
    }

    func getSnapshot(in context: Context, completion: @escaping (SkyWidgetEntry) -> Void) {
        completion(buildTimeline().entries.first ?? placeholder(in: context))
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<SkyWidgetEntry>) -> Void) {
        completion(buildTimeline())
    }

    private func quietEntry(date: Date, locale: String) -> SkyWidgetEntry {
        SkyWidgetEntry(
            date: date,
            content: WidgetContent(moon: .unknown, text: nil, glowMoodIdx: nil),
            timeOfDay: LocalDayKey.timeOfDay(forLocalHour: 0),
            locale: locale
        )
    }

    /// Maps the payload's 7 days to entries at the boundaries above, plus
    /// one trailing entry at day+7's local midnight that always renders the
    /// quiet state — the widget must never show a stale sky as today's sky
    /// (§4, §8.2). With no payload at all, the timeline is a single quiet
    /// entry (see ResolveWidgetContent's doc comment for why this isn't a
    /// live-ephemeris fallback like Android's).
    private func buildTimeline() -> Timeline<SkyWidgetEntry> {
        let payload = WidgetPayloadStore.load()
        let locale = payload?.locale ?? "en"
        let timeZone = LocalDayKey.timeZone(from: payload?.timeZone ?? TimeZone.current.identifier)

        var entries: [SkyWidgetEntry] = []

        if let payload {
            for day in payload.days {
                for hour in dailyBoundaryHours {
                    guard let date = LocalDayKey.localDate(dayKey: day.dayKey, hour: hour, timeZone: timeZone) else { continue }
                    let content = ResolveWidgetContent.resolve(payload: payload, renderDayKey: day.dayKey, localHour: hour)
                    let timeOfDay = LocalDayKey.timeOfDay(forLocalHour: hour)
                    entries.append(SkyWidgetEntry(date: date, content: content, timeOfDay: timeOfDay, locale: locale))
                }
            }
        }

        let quietDate: Date
        if let payload, let lastDay = payload.days.last,
           let quietDayKey = LocalDayKey.shiftDayKey(lastDay.dayKey, byDays: 1, timeZone: timeZone),
           let midnight = LocalDayKey.localDate(dayKey: quietDayKey, hour: 0, timeZone: timeZone) {
            quietDate = midnight
        } else {
            quietDate = Date().addingTimeInterval(24 * 60 * 60)
        }
        entries.append(quietEntry(date: quietDate, locale: locale))

        entries.sort { $0.date < $1.date }
        return Timeline(entries: entries, policy: .after(quietDate))
    }
}

/// §3 — small, medium, and large only. Lock Screen accessories, StandBy,
/// interactive widgets, and watch complications are explicitly out of scope
/// (§3.4) and must not be added here.
struct SkyWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: widgetKind, provider: SkyWidgetProvider()) { entry in
            SkyWidgetView(entry: entry)
        }
        .configurationDisplayName(Text("widget.name"))
        .description(Text("widget.description"))
        .supportedFamilies([.systemSmall, .systemMedium, .systemLarge])
        .contentMarginsDisabled()
    }
}

@main
struct SkyWidgetBundle: WidgetBundle {
    var body: some Widget {
        SkyWidget()
    }
}
