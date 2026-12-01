import SwiftUI
import UIKit

/// `Font.custom(_:size:relativeTo:)` has no built-in fallback chain — if the
/// named font isn't resolvable, SwiftUI silently substitutes the platform
/// sans. That is exactly the forbidden outcome per §6.3 of the design spec:
/// "never fall back to the platform sans for the sky note... that would put
/// what is felt into the face that carries what is done." `UIFont(name:size:)`
/// returns nil when a name doesn't resolve, so it doubles as an availability
/// probe before committing to `Font.custom`.
enum WidgetFont {
    /// Tier 1: CormorantGaramond-LightItalic (bundled in this target).
    /// Tier 2 ("any bundled serif italic") is not distinct from tier 3 here —
    /// Cormorant is the only serif this target carries — so this steps
    /// straight to tier 3: the system serif italic (New York).
    static func skyNote(size: CGFloat) -> Font {
        guard UIFont(name: WidgetTokens.FontName.skyNote, size: size) != nil else {
            return .system(.body, design: .serif).italic()
        }
        return .custom(WidgetTokens.FontName.skyNote, size: size, relativeTo: .body)
    }

    /// Tier 1: DMSans-Medium. Tier 2 (only tier, per §6.3's table — the
    /// utility line has no serif fallback): the system default sans.
    static func utility(size: CGFloat) -> Font {
        guard UIFont(name: WidgetTokens.FontName.utility, size: size) != nil else {
            return .system(size: size, design: .default)
        }
        return .custom(WidgetTokens.FontName.utility, size: size, relativeTo: .body)
    }
}
