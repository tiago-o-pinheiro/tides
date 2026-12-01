import SwiftUI

/// SwiftUI Path port of buildLitPath
/// (apps/mobile/src/common/components/moon-phase/moon-phase.tsx). The TS
/// version draws two SVG elliptical arcs (an r,r "limb" arc and a termRx,r
/// "terminator" arc) sharing the disc's top and bottom pole points, with
/// SVG's sweep-flag semantics choosing which side each arc bulges toward.
/// This reproduces the exact same enclosed shape without an SVG arc
/// primitive: the limb is a true circular arc (Path.addArc handles that
/// exactly), and the terminator is that same circular arc, non-uniformly
/// scaled to width termRx around the disc's own center — mathematically
/// exact for an elliptical arc, no polyline approximation.
///
/// Sweep-side derivation (verified by explicit parametrization, not
/// intuition — see the parity harness in
/// targets/sky-widget/parity/ for the numeric cross-check against the TS
/// output): the limb bulges right for a waxing moon, left for waning. The
/// terminator sits on the SAME side as the limb for a crescent (nested
/// inside it — the sliver is the gap between two arcs of similar radius)
/// and on the OPPOSITE side for a gibbous (the extra lit lens beyond the
/// half-circle).
enum MoonDisc {
    static func clamp01(_ value: Double) -> Double {
        guard value.isFinite else { return 1 }
        return min(1, max(0, value))
    }

    /// Fraction of the circle's own bounding box, matching MoonPhase's SVG
    /// disc gradient (cx 65%, cy 42%, r 62% of objectBoundingBox — since the
    /// bounding box is always square, that's 62% of the diameter).
    static func discGradient(highlight: Color, mid: Color, shadow: Color, diameter: CGFloat) -> RadialGradient {
        RadialGradient(
            gradient: Gradient(stops: [
                .init(color: highlight.opacity(0.95), location: 0.0),
                .init(color: mid.opacity(0.85), location: 0.55),
                .init(color: shadow.opacity(0.85), location: 1.0),
            ]),
            center: UnitPoint(x: 0.65, y: 0.42),
            startRadius: 0,
            endRadius: diameter * 0.62
        )
    }

    /// The closed lit-region path for a crescent or gibbous moon, centered
    /// at (cx, cy) with radius r. Callers guard the dark-only and
    /// fully-lit thresholds themselves, same as the TS component.
    static func litPath(illumination: Double, waxing: Bool, cx: CGFloat, cy: CGFloat, r: CGFloat) -> Path {
        let k = clamp01(illumination)
        let termRx = abs(1 - 2 * k) * Double(r)
        let isCrescent = k < 0.5
        let limbSide: CGFloat = waxing ? 1 : -1
        let termSide: CGFloat = isCrescent ? limbSide : -limbSide

        // Path.addArc's `clockwise` follows CoreGraphics' mathematical (y-up)
        // sense, not the visual y-down screen appearance — verified
        // empirically (targets/sky-widget/parity/), not assumed. For a
        // top-to-bottom sweep (-90°→90°, the limb), `clockwise: true`
        // bulges LEFT and `false` bulges RIGHT; reversed for a
        // bottom-to-top sweep (90°→-90°, the terminator).
        var path = Path()
        path.addArc(
            center: CGPoint(x: cx, y: cy),
            radius: r,
            startAngle: .degrees(-90),
            endAngle: .degrees(90),
            clockwise: limbSide < 0
        )

        var terminator = Path()
        terminator.addArc(
            center: .zero,
            radius: r,
            startAngle: .degrees(90),
            endAngle: .degrees(-90),
            clockwise: termSide > 0
        )
        let scaleX = r > 0 ? CGFloat(termRx) / r : 0
        let squash = CGAffineTransform(a: scaleX, b: 0, c: 0, d: 1, tx: cx, ty: cy)
        path.addPath(terminator.applying(squash))
        path.closeSubpath()

        return path
    }

    /// SwiftUI Path port of buildLitGlowGeometry (moon-phase.tsx) — unused
    /// by the widget today (the sage halo is off there, per §5 of the
    /// design spec) but kept alongside litPath since the two are defined as
    /// one inseparable pair in the TS source, and a future consumer must
    /// not derive `side` independently and risk drifting from the mask.
    static func litGlowGeometry(illumination: Double, waxing: Bool, cx: CGFloat, cy: CGFloat, r: CGFloat) -> (anchor: CGPoint, radius: CGFloat) {
        let k = clamp01(illumination)
        let side: CGFloat = waxing ? 1 : -1
        let anchorX = cx + side * r * CGFloat(1 - k)
        let gradR = max(r * CGFloat(k), 4)
        return (CGPoint(x: anchorX, y: cy), gradR)
    }
}
