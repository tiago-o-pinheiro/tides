import Foundation

/// Mirrors packages/styleguide/src/widget.ts value-for-value — change both together.
enum WidgetTokens {
    enum Inset {
        static let small: CGFloat = 16
        static let medium: CGFloat = 20
        static let large: CGFloat = 24
    }

    enum MoonSize {
        static let small: CGFloat = 34
        static let medium: CGFloat = 44
        static let large: CGFloat = 260
        static let dynamicTypeSmall: CGFloat = 28
        static let textlessSmall: CGFloat = 56
        static let textlessMedium: CGFloat = 68
    }

    enum LargeMoonCentre {
        static let xFromRight: CGFloat = 90
        static let yFromTop: CGFloat = 80
    }

    enum LargeMoonDim {
        static let discOpacity: Double = 0.5
        static let unlitFill: Double = 0.04
    }

    enum Moon {
        static let unlitFill: Double = 0.05
        static let rimOpacity: Double = 0.28
    }

    enum Gutter {
        static let mediumColumns: CGFloat = 20
    }

    enum Gap {
        static let utilityToNote: CGFloat = 8
        static let largeUtilityToNote: CGFloat = 10
    }

    enum NoteInk {
        static let small: Double = 0.90
        static let medium: Double = 0.90
        static let large: Double = 0.92
    }

    enum Lines {
        static let small = 3
        static let medium = 2
        static let large = 3
    }

    static let fontScaleCeiling: Double = 1.3
    static let minimumScaleFactor: Double = 0.88

    enum MoodGlow {
        static let radiusMul: CGFloat = 2.0
        /// [full, mid, none] alpha multipliers at gradient stops [0%, 55%, 100%].
        static let stops: [Double] = [1.0, 0.45, 0.0]
    }

    enum NoteType {
        static let small: CGFloat = 14
        static let medium: CGFloat = 17
        static let large: CGFloat = 21
        static let lineHeightSmall: CGFloat = 19
        static let lineHeightMedium: CGFloat = 24
        static let lineHeightLarge: CGFloat = 30
    }

    enum UtilityType {
        static let fontSize: CGFloat = 11
        static let lineHeight: CGFloat = 14
        static let tracking: CGFloat = 1.98
    }

    /// PostScript names verified against the actual bundled .ttf files
    /// (`assets/*.ttf` in this target) via fontTools — they do NOT match the
    /// RN-world alias strings in packages/styleguide/src/typography.ts's
    /// FONT_FAMILIES (those are arbitrary expo-font registration keys, not
    /// the fonts' real names). See §6.2 of widget-and-share-card-spec.md.
    enum FontName {
        /// RN alias: FONT_FAMILIES.primaryItalicLight ("CormorantGaramond-Italic-Light").
        static let skyNote = "CormorantGaramond-LightItalic"
        /// RN alias: FONT_FAMILIES.secondaryMedium ("DMSans-Medium") — identical here.
        static let utility = "DMSans-Medium"
    }
}
