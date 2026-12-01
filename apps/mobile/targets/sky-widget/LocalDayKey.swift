import Foundation

/// Mirrors packages/astro/src/types.ts's TimeOfDay union.
enum TimeOfDay {
    case morning, noon, evening, night
}

enum LocalDayKey {
    /// The device's current zone is used as a defensive fallback for a
    /// payload.timeZone identifier that fails to resolve (a stale IANA name
    /// after an OS update, for instance) — the widget runs on the same
    /// device as the app that wrote the payload, so `.current` is always a
    /// reasonable stand-in.
    static func timeZone(from identifier: String) -> TimeZone {
        TimeZone(identifier: identifier) ?? .current
    }

    private static func calendar(in timeZone: TimeZone) -> Calendar {
        var calendar = Calendar(identifier: .gregorian)
        calendar.timeZone = timeZone
        return calendar
    }

    /// Mirrors packages/astro/src/local-civil-day.ts's localDayKeyOf format:
    /// zero-padded 'YYYY-MM-DD' in the given time zone.
    static func dayKey(for date: Date, timeZone: TimeZone) -> String {
        let components = calendar(in: timeZone).dateComponents([.year, .month, .day], from: date)
        return String(format: "%04d-%02d-%02d", components.year ?? 0, components.month ?? 0, components.day ?? 0)
    }

    /// The instant at which `dayKey`'s calendar day reaches `hour:00` local
    /// wall-clock time in `timeZone`. Unlike the TS `localMidnightUtc`'s
    /// double-offset DST check, Foundation's Calendar resolves wall-clock to
    /// instant correctly (including DST gaps/overlaps) natively.
    static func localDate(dayKey: String, hour: Int, timeZone: TimeZone) -> Date? {
        let parts = dayKey.split(separator: "-").compactMap { Int($0) }
        guard parts.count == 3 else { return nil }

        var components = DateComponents()
        components.year = parts[0]
        components.month = parts[1]
        components.day = parts[2]
        components.hour = hour
        components.minute = 0
        components.second = 0

        return calendar(in: timeZone).date(from: components)
    }

    static func shiftDayKey(_ sourceDayKey: String, byDays delta: Int, timeZone: TimeZone) -> String? {
        guard let midnight = localDate(dayKey: sourceDayKey, hour: 0, timeZone: timeZone) else { return nil }
        guard let shifted = calendar(in: timeZone).date(byAdding: .day, value: delta, to: midnight) else { return nil }
        return dayKey(for: shifted, timeZone: timeZone)
    }

    /// Mirrors packages/astro/src/get-time-of-day.ts exactly, operating on
    /// the same local-hour value the caller already knows (each timeline
    /// boundary's intended hour), rather than re-deriving it from a Date.
    static func timeOfDay(forLocalHour hour: Int) -> TimeOfDay {
        switch hour {
        case 5..<12: return .morning
        case 12..<19: return .noon
        case 19..<22: return .evening
        default: return .night
        }
    }
}
