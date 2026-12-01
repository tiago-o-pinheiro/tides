import SwiftUI

/// A moon known from the payload's per-day illumination/waxing, or unknown
/// (no matching day, or the app's own ephemeris read failed at write time).
/// Unknown draws the base ring only — a "no moon known" state, never a
/// fabricated new moon (§8.4.3 of the tech plan, §4 of the design spec).
enum ResolvedMoon {
    case known(illumination: Double, waxing: Bool)
    case unknown
}

/// Composed moon view — mirrors sky-widget-moon.tsx + build-moon-svg.ts's
/// rendering logic on the Android side: unlit base ring, the lit disc
/// (masked by MoonDisc.litPath, or the full disc when fully lit), and an
/// optional mood glow behind it all. The moon's own sage halo
/// (MoonPhase's `glow` prop, in-app) is intentionally never drawn here —
/// off in the widget, always (§5 of the design spec).
struct SkyWidgetMoon: View {
    private static let darkThreshold = 0.01
    private static let fullThreshold = 0.99

    let moon: ResolvedMoon
    let size: CGFloat
    var dim: Bool = false
    let glowMoodIdx: Int?

    private var unlitFillAlpha: Double {
        dim ? WidgetTokens.LargeMoonDim.unlitFill : WidgetTokens.Moon.unlitFill
    }

    private var discOpacity: Double {
        dim ? WidgetTokens.LargeMoonDim.discOpacity : 1.0
    }

    private var discGradient: RadialGradient {
        MoonDisc.discGradient(
            highlight: WidgetColors.MoonDiscColor.highlight,
            mid: WidgetColors.MoonDiscColor.mid,
            shadow: WidgetColors.MoonDiscColor.shadow,
            diameter: size
        )
    }

    var body: some View {
        ZStack {
            if let glowMoodIdx, let glow = WidgetColors.OrbGlow.forIndex(glowMoodIdx) {
                moodGlow(glow)
            }

            Circle()
                .fill(WidgetColors.textPrimary.opacity(unlitFillAlpha))
                .overlay(Circle().stroke(WidgetColors.textPrimary.opacity(WidgetTokens.Moon.rimOpacity), lineWidth: 0.5))
                .frame(width: size, height: size)

            litDisc
        }
    }

    @ViewBuilder
    private var litDisc: some View {
        switch moon {
        case .known(let illumination, let waxing):
            if illumination >= Self.fullThreshold {
                Circle()
                    .fill(discGradient)
                    .frame(width: size, height: size)
                    .opacity(discOpacity)
            } else if illumination > Self.darkThreshold {
                MoonDisc.litPath(illumination: illumination, waxing: waxing, cx: size / 2, cy: size / 2, r: size / 2)
                    .fill(discGradient)
                    .frame(width: size, height: size)
                    .opacity(discOpacity)
            }
        case .unknown:
            EmptyView()
        }
    }

    private func moodGlow(_ glow: (color: Color, alpha: Double)) -> some View {
        let stops = WidgetTokens.MoodGlow.stops
        return Circle()
            .fill(
                RadialGradient(
                    gradient: Gradient(stops: [
                        .init(color: glow.color.opacity(glow.alpha * stops[0]), location: 0),
                        .init(color: glow.color.opacity(glow.alpha * stops[1]), location: 0.55),
                        .init(color: glow.color.opacity(glow.alpha * stops[2]), location: 1),
                    ]),
                    center: .center,
                    startRadius: 0,
                    endRadius: size / 2
                )
            )
            .frame(width: size * WidgetTokens.MoodGlow.radiusMul, height: size * WidgetTokens.MoodGlow.radiusMul)
    }
}
