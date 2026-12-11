import Foundation
import PDFKit

func stop(_ message: String, status: Int32) -> Never {
    FileHandle.standardError.write(Data((message + "\n").utf8))
    exit(status)
}

func tokens(_ text: String) -> [Substring] {
    text.precomposedStringWithCanonicalMapping.split(whereSeparator: \.isWhitespace)
}

guard CommandLine.arguments.count == 3 else {
    stop("Usage: VerifySequence.swift expected.txt document.pdf", status: 2)
}

let reference: String
do {
    reference = try String(contentsOfFile: CommandLine.arguments[1], encoding: .utf8)
} catch {
    stop("Cannot read UTF-8 reference file", status: 2)
}

let expected = tokens(reference)
guard !expected.isEmpty else {
    stop("Reference is empty", status: 2)
}

guard let document = PDFDocument(url: URL(fileURLWithPath: CommandLine.arguments[2])),
      !document.isLocked, document.pageCount > 0 else {
    stop("Cannot open PDF", status: 2)
}

var actual: [Substring] = []
for index in 0..<document.pageCount {
    guard let page = document.page(at: index) else {
        stop("Cannot read page \(index + 1)", status: 2)
    }
    actual.append(contentsOf: tokens(page.string ?? ""))
}
guard !actual.isEmpty else {
    stop("PDF has no extractable text", status: 2)
}

for (offset, pair) in zip(expected, actual).enumerated() {
    if pair.0 != pair.1 {
        stop("Native text differs at token \(offset + 1)", status: 1)
    }
}
guard expected.count == actual.count else {
    stop("Native token count differs: expected \(expected.count), got \(actual.count)", status: 1)
}

print("Native sequence matches across \(document.pageCount) page(s), \(expected.count) tokens")
