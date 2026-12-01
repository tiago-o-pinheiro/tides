import Foundation

/// The widget's accessibility label and tap hint must track the app-chosen
/// language carried in the payload (payload.locale), not the OS locale — the
/// same rule that governs every other piece of widget content (§1.5 of the
/// widget-share-notifications-tech-plan.md: "the widget renders in the
/// app-chosen language... not OS locale"). NSLocalizedString's automatic
/// lookup follows the OS locale, so this loads the matching .lproj bundle
/// explicitly instead. The picker strings (widget.name/widget.description)
/// are the one exception — the OS widget gallery renders those before any
/// payload exists, so they stay OS-locale via the extension's default
/// Localizable.strings lookup.
enum LocalizedWidgetStrings {
    /// SupportedLocale values (packages/translations/src/translator.ts) to
    /// their .lproj directory name — 'pt-br' is the one that doesn't match
    /// its own folder name verbatim.
    private static func lprojName(for locale: String) -> String {
        switch locale {
        case "es": return "es"
        // Compatibility for widget payloads written by versions that shipped Catalan.
        case "ca": return "es"
        case "pt-br": return "pt-BR"
        default: return "en"
        }
    }

    private static func bundle(for locale: String) -> Bundle {
        let name = lprojName(for: locale)
        guard let path = Bundle.main.path(forResource: name, ofType: "lproj"),
              let bundle = Bundle(path: path)
        else { return .main }
        return bundle
    }

    static func tapHint(locale: String) -> String {
        bundle(for: locale).localizedString(forKey: "widget.a11y.tap-hint", value: nil, table: nil)
    }

    /// Mirrors buildWidgetA11yLabel (apps/mobile/src/modules/widget/a11y/build-widget-a11y-label.ts)
    /// exactly: composed phase+sign+note when both are known, a shorter
    /// fallback when only the phase is known, bare note text otherwise, tap
    /// hint always appended.
    static func composedLabel(phaseName: String?, moonSignName: String?, noteText: String?, locale: String) -> String {
        let hint = tapHint(locale: locale)
        guard let noteText else { return hint }

        let description: String
        if let phaseName, let moonSignName {
            let template = bundle(for: locale).localizedString(forKey: "widget.a11y.label", value: nil, table: nil)
            description = String(format: template, phaseName, moonSignName, noteText)
        } else if let phaseName {
            description = "\(phaseName). \(noteText)"
        } else {
            description = noteText
        }

        return "\(description) \(hint)"
    }
}
