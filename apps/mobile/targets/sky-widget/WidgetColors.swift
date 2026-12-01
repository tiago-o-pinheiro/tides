import SwiftUI

extension Color {
    init(hex: String) {
        let sanitized = hex.trimmingCharacters(in: CharacterSet(charactersIn: "#"))
        var value: UInt64 = 0
        Scanner(string: sanitized).scanHexInt64(&value)
        let r = Double((value >> 16) & 0xFF) / 255
        let g = Double((value >> 8) & 0xFF) / 255
        let b = Double(value & 0xFF) / 255
        self.init(.sRGB, red: r, green: g, blue: b, opacity: 1)
    }
}

/// Mirrors the widget-relevant slice of packages/styleguide/src/palette.ts
/// value-for-value — change both together. Numeric alpha multipliers that
/// drive the widget's own composition live in WidgetTokens instead; the
/// values here are the base hex colors those multipliers apply to.
enum WidgetColors {
    static let textPrimary = Color(hex: "#ece8df")
    /// colors.text.secondary — the widget's utility line ink (§7 of the
    /// design spec: text.tertiary fails 4.5:1 at 11pt; secondary passes).
    static let textSecondary = textPrimary.opacity(0.68)

    enum Atmosphere {
        static let morningA = Color(hex: "#1a2230")
        static let noonA = Color(hex: "#1f1d18")
        static let eveningA = Color(hex: "#2a1f15")
        static let nightA = Color(hex: "#181a26")
        /// Shared bottom stop across all four times of day.
        static let b = Color(hex: "#0f1519")

        static func stops(for timeOfDay: TimeOfDay) -> (a: Color, b: Color) {
            switch timeOfDay {
            case .morning: return (morningA, b)
            case .noon: return (noonA, b)
            case .evening: return (eveningA, b)
            case .night: return (nightA, b)
            }
        }
    }

    enum MoonDiscColor {
        static let highlight = Color(hex: "#f4ead5")
        static let mid = Color(hex: "#cdbf9f")
        static let shadow = Color(hex: "#7d705a")
    }

    /// colors.orb[mood].glow — the exact glow used by MoodOrb in-app, reused
    /// here for the widget's mood glow (§5 of the design spec).
    enum OrbGlow {
        static let tide = (color: Color(hex: "#b07d57"), alpha: 0.30)
        static let low = (color: Color(hex: "#7b8a9a"), alpha: 0.28)
        static let neutral = (color: Color(hex: "#a8b1b9"), alpha: 0.24)
        static let good = (color: Color(hex: "#7da691"), alpha: 0.30)
        static let great = (color: Color(hex: "#caa45e"), alpha: 0.32)

        /// moodIdx 0..4 mirrors MOOD_WORD_COLOR_IDX order in
        /// apps/mobile/src/modules/tides/tides.layout.ts — tide, low,
        /// neutral, good, great.
        static func forIndex(_ index: Int) -> (color: Color, alpha: Double)? {
            switch index {
            case 0: return tide
            case 1: return low
            case 2: return neutral
            case 3: return good
            case 4: return great
            default: return nil
            }
        }
    }
}
