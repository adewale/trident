import Foundation
import MermaidDiagrams

let stdin = FileHandle.standardInput
let stdout = FileHandle.standardOutput
let typography = DiagramTypography(font: DiagramFont(postScriptName: nil, size: 16))
let fixed = Date(timeIntervalSince1970: 1768478400)
func readFully(_ length: Int) throws -> Data {
    var output = Data()
    while output.count < length {
        guard let chunk = try stdin.read(upToCount: length - output.count), !chunk.isEmpty else {
            if output.isEmpty { return output }
            throw CocoaError(.fileReadCorruptFile)
        }
        output.append(chunk)
    }
    return output
}
while true {
    let header = try readFully(4)
    if header.isEmpty { break }
    let count = header.withUnsafeBytes { UInt32(littleEndian: $0.loadUnaligned(as: UInt32.self)) }
    let data = try readFully(Int(count))
    guard data.count == Int(count), let source = String(data: data, encoding: .utf8) else {
        throw CocoaError(.fileReadCorruptFile)
    }
    let diagram = try? MermaidDiagramPreparation.prepare(source: source, typography: typography,
        now: fixed, timeZone: TimeZone(secondsFromGMT: 0)!)
    let svg = Data((diagram?.svgDocument() ?? "").utf8)
    var size = UInt32(svg.count).littleEndian
    try withUnsafeBytes(of: &size) { try stdout.write(contentsOf: Data($0)) }
    try stdout.write(contentsOf: svg)
}
