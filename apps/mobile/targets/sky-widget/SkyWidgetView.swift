import SwiftUI
import WidgetKit

struct SkyWidgetEntry: TimelineEntry {
    let date: Date
    let content: WidgetContent
    let timeOfDay: TimeOfDay
    let locale: String
}

/// Top-level composition — dispatches by widget family, applies the
/// time-of-day atmosphere plate (§4: "the plate is not flat — it is the
/// time-of-day atmosphere gradient"), the one accessibility element with a
/// composed label (§11), and the single whole-widget tap target (§10).
/// Nothing here is `.widgetAccentable()` — the widget accepts the OS tint
/// gracefully rather than fighting it with a second code path (§4).
struct SkyWidgetView: View {
    let entry: SkyWidgetEntry
    @Environment(\.widgetFamily) private var family

    var body: some View {
        content
            .widgetURL(URL(string: "tides://today"))
            .accessibilityElement(children: .ignore)
            .accessibilityLabel(accessibilityLabel)
            .containerBackground(for: .widget) {
                plate
            }
    }

    @ViewBuilder
    private var content: some View {
        switch family {
        case .systemLarge:
            SkyWidgetLargeView(content: entry.content, text: entry.content.text)
        case .systemMedium:
            if let text = entry.content.text {
                SkyWidgetMediumView(content: entry.content, text: text)
            } else {
                SkyWidgetTextlessView(content: entry.content, moonSize: WidgetTokens.MoonSize.textlessMedium)
            }
        default:
            if let text = entry.content.text {
                SkyWidgetSmallView(content: entry.content, text: text)
            } else {
                SkyWidgetTextlessView(content: entry.content, moonSize: WidgetTokens.MoonSize.textlessSmall)
            }
        }
    }

    private var plate: some View {
        let stops = WidgetColors.Atmosphere.stops(for: entry.timeOfDay)
        return LinearGradient(colors: [stops.a, stops.b], startPoint: .top, endPoint: .bottom)
    }

    private var accessibilityLabel: String {
        LocalizedWidgetStrings.composedLabel(
            phaseName: entry.content.text?.phaseName,
            moonSignName: entry.content.text?.moonSignName,
            noteText: entry.content.text?.noteText,
            locale: entry.locale
        )
    }
}
