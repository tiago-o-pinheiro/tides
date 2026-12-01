import SwiftUI

/// "WAXING CRESCENT · PISCES" — mirrors the `utilityLine` helper duplicated
/// in sky-widget-medium.tsx and sky-widget-large.tsx on the Android side,
/// unified here since both Swift views need the identical string.
private func utilityLine(_ text: ResolvedText) -> String {
    guard let phaseName = text.phaseName else { return "" }
    guard let moonSignName = text.moonSignName else { return phaseName.uppercased() }
    return "\(phaseName.uppercased()) · \(moonSignName.uppercased())"
}

/// §3.1 — moon pinned top-left, note pinned bottom-left, both on the same
/// left spine; the Spacer collects all vertical slack in between so a
/// 2-line and a 3-line note both look composed with no tuning.
struct SkyWidgetSmallView: View {
    let content: WidgetContent
    let text: ResolvedText
    @Environment(\.dynamicTypeSize) private var dynamicTypeSize

    private var moonSize: CGFloat {
        dynamicTypeSize >= .accessibility4 ? WidgetTokens.MoonSize.dynamicTypeSmall : WidgetTokens.MoonSize.small
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            SkyWidgetMoon(moon: content.moon, size: moonSize, glowMoodIdx: content.glowMoodIdx)
            Spacer(minLength: 0)
            Text(text.noteText)
                .font(WidgetFont.skyNote(size: WidgetTokens.NoteType.small))
                .lineSpacing(WidgetTokens.NoteType.lineHeightSmall - WidgetTokens.NoteType.small)
                .foregroundStyle(WidgetColors.textPrimary.opacity(WidgetTokens.NoteInk.small))
                .lineLimit(WidgetTokens.Lines.small)
                .minimumScaleFactor(WidgetTokens.minimumScaleFactor)
                .multilineTextAlignment(.leading)
                .dynamicTypeSize(...DynamicTypeSize.accessibility1)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        .padding(WidgetTokens.Inset.small)
    }
}

/// §3.2 — two columns: a fixed moon column and a text column carrying both
/// registers (DM Sans for the utility line, Cormorant for the sky note),
/// vertically centered as a block against the moon's optical center.
struct SkyWidgetMediumView: View {
    let content: WidgetContent
    let text: ResolvedText

    var body: some View {
        HStack(alignment: .center, spacing: WidgetTokens.Gutter.mediumColumns) {
            SkyWidgetMoon(moon: content.moon, size: WidgetTokens.MoonSize.medium, glowMoodIdx: content.glowMoodIdx)
            VStack(alignment: .leading, spacing: WidgetTokens.Gap.utilityToNote) {
                Text(utilityLine(text))
                    .font(WidgetFont.utility(size: WidgetTokens.UtilityType.fontSize))
                    .tracking(WidgetTokens.UtilityType.tracking)
                    .foregroundStyle(WidgetColors.textSecondary)
                    .lineLimit(1)
                Text(text.noteText)
                    .font(WidgetFont.skyNote(size: WidgetTokens.NoteType.medium))
                    .lineSpacing(WidgetTokens.NoteType.lineHeightMedium - WidgetTokens.NoteType.medium)
                    .foregroundStyle(WidgetColors.textPrimary.opacity(WidgetTokens.NoteInk.medium))
                    .lineLimit(WidgetTokens.Lines.medium)
                    .minimumScaleFactor(WidgetTokens.minimumScaleFactor)
                    .multilineTextAlignment(.leading)
                    .dynamicTypeSize(...DynamicTypeSize.accessibility1)
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
        .padding(WidgetTokens.Inset.medium)
    }
}

/// §3.3 — the large moon bleeds off the top-right corner at a centre
/// computed from the entry's actual rendered width (GeometryReader), never
/// a hardcoded constant; the OS clips content to the widget's own rounded
/// bounds, so no explicit `.clipped()` is needed for the bleed itself.
/// `text == nil` renders the same dimmed bleeding moon with no text block —
/// large never promotes to the small/medium textless layout.
struct SkyWidgetLargeView: View {
    let content: WidgetContent
    let text: ResolvedText?

    var body: some View {
        GeometryReader { geometry in
            let centreX = geometry.size.width - WidgetTokens.LargeMoonCentre.xFromRight
            let centreY = WidgetTokens.LargeMoonCentre.yFromTop

            ZStack(alignment: .topLeading) {
                SkyWidgetMoon(moon: content.moon, size: WidgetTokens.MoonSize.large, dim: true, glowMoodIdx: content.glowMoodIdx)
                    .position(x: centreX, y: centreY)

                if let text {
                    VStack(alignment: .leading, spacing: WidgetTokens.Gap.largeUtilityToNote) {
                        Text(utilityLine(text))
                            .font(WidgetFont.utility(size: WidgetTokens.UtilityType.fontSize))
                            .tracking(WidgetTokens.UtilityType.tracking)
                            .foregroundStyle(WidgetColors.textSecondary)
                            .lineLimit(1)
                        Text(text.noteText)
                            .font(WidgetFont.skyNote(size: WidgetTokens.NoteType.large))
                            .lineSpacing(WidgetTokens.NoteType.lineHeightLarge - WidgetTokens.NoteType.large)
                            .foregroundStyle(WidgetColors.textPrimary.opacity(WidgetTokens.NoteInk.large))
                            .lineLimit(WidgetTokens.Lines.large)
                            .minimumScaleFactor(WidgetTokens.minimumScaleFactor)
                            .multilineTextAlignment(.leading)
                            .dynamicTypeSize(...DynamicTypeSize.accessibility1)
                    }
                    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .bottomLeading)
                    .padding(.horizontal, WidgetTokens.Inset.large)
                    .padding(.bottom, WidgetTokens.Inset.large)
                }
            }
            .frame(width: geometry.size.width, height: geometry.size.height)
        }
    }
}

/// §9.3 — no payload day matches this entry: drop the text entirely and
/// promote the moon to a centered mark. Small/medium only; large has its
/// own always-same-position bleed handled above.
struct SkyWidgetTextlessView: View {
    let content: WidgetContent
    let moonSize: CGFloat

    var body: some View {
        SkyWidgetMoon(moon: content.moon, size: moonSize, glowMoodIdx: content.glowMoodIdx)
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .center)
    }
}
