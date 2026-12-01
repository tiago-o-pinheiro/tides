// Standalone parity driver — compiled together with the real MoonDisc.swift
// (not a re-implementation) so this genuinely exercises the code the widget
// ships. Runs as a plain macOS command-line script; Path/CGPath geometry is
// identical across Apple platforms, so there is no need to target the iOS
// simulator for this. See targets/sky-widget/parity/README.md.

import Foundation
import SwiftUI

struct FlatPoint {
    let x: Double
    let y: Double
}

func cubicBezierPoint(_ t: Double, _ p0: CGPoint, _ p1: CGPoint, _ p2: CGPoint, _ p3: CGPoint) -> FlatPoint {
    let mt = 1 - t
    let a = mt * mt * mt
    let b = 3 * mt * mt * t
    let c = 3 * mt * t * t
    let d = t * t * t
    return FlatPoint(
        x: a * Double(p0.x) + b * Double(p1.x) + c * Double(p2.x) + d * Double(p3.x),
        y: a * Double(p0.y) + b * Double(p1.y) + c * Double(p2.y) + d * Double(p3.y)
    )
}

func quadBezierPoint(_ t: Double, _ p0: CGPoint, _ p1: CGPoint, _ p2: CGPoint) -> FlatPoint {
    let mt = 1 - t
    let a = mt * mt
    let b = 2 * mt * t
    let c = t * t
    return FlatPoint(x: a * Double(p0.x) + b * Double(p1.x) + c * Double(p2.x), y: a * Double(p0.y) + b * Double(p1.y) + c * Double(p2.y))
}

func flatten(_ path: Path, samplesPerCurve: Int = 64) -> [FlatPoint] {
    var points: [FlatPoint] = []
    var current = CGPoint.zero
    var subpathStart = CGPoint.zero

    path.cgPath.applyWithBlock { elementPtr in
        let element = elementPtr.pointee
        switch element.type {
        case .moveToPoint:
            let p = element.points[0]
            current = p
            subpathStart = p
            points.append(FlatPoint(x: Double(p.x), y: Double(p.y)))
        case .addLineToPoint:
            let p = element.points[0]
            current = p
            points.append(FlatPoint(x: Double(p.x), y: Double(p.y)))
        case .addQuadCurveToPoint:
            let control = element.points[0]
            let end = element.points[1]
            for i in 1...samplesPerCurve {
                let t = Double(i) / Double(samplesPerCurve)
                points.append(quadBezierPoint(t, current, control, end))
            }
            current = end
        case .addCurveToPoint:
            let control1 = element.points[0]
            let control2 = element.points[1]
            let end = element.points[2]
            for i in 1...samplesPerCurve {
                let t = Double(i) / Double(samplesPerCurve)
                points.append(cubicBezierPoint(t, current, control1, control2, end))
            }
            current = end
        case .closeSubpath:
            current = subpathStart
        @unknown default:
            break
        }
    }
    return points
}

func shoelaceArea(_ points: [FlatPoint]) -> Double {
    guard points.count > 2 else { return 0 }
    var sum = 0.0
    for i in 0..<points.count {
        let a = points[i]
        let b = points[(i + 1) % points.count]
        sum += a.x * b.y - b.x * a.y
    }
    return abs(sum) / 2
}

struct CaseResult: Codable {
    let illumination: Double
    let waxing: Bool
    let area: Double
    let groundTruth: Double
    let centroidXOffset: Double
}

func centroidX(_ points: [FlatPoint]) -> Double {
    points.reduce(0) { $0 + $1.x } / Double(points.count)
}

let geometry = (cx: CGFloat(32), cy: CGFloat(32), r: CGFloat(22))
let illuminations: [Double] = [0.05, 0.15, 0.25, 0.35, 0.5, 0.65, 0.75, 0.85, 0.95]

var results: [CaseResult] = []
for illumination in illuminations {
    for waxing in [true, false] {
        let path = MoonDisc.litPath(illumination: illumination, waxing: waxing, cx: geometry.cx, cy: geometry.cy, r: geometry.r)
        let points = flatten(path)
        let area = shoelaceArea(points)
        let groundTruth = illumination * Double.pi * Double(geometry.r) * Double(geometry.r)
        results.append(CaseResult(
            illumination: illumination,
            waxing: waxing,
            area: area,
            groundTruth: groundTruth,
            centroidXOffset: centroidX(points) - Double(geometry.cx)
        ))
    }
}

let encoder = JSONEncoder()
encoder.outputFormatting = [.prettyPrinted, .sortedKeys]
let data = try! encoder.encode(results)
print(String(data: data, encoding: .utf8)!)
