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

var count = 0
var firstMismatch: Int?
for index in 0..<document.pageCount {
    guard let page = document.page(at: index), let text = page.string else {
        stop("Cannot extract text from page \(index + 1)", status: 2)
    }
    let pageTokens = tokens(text)
    guard !pageTokens.isEmpty else {
        stop("No extractable text on page \(index + 1)", status: 2)
    }
    // Check later pages for extraction failures even after a mismatch.
    for token in pageTokens {
        if firstMismatch == nil, count < expected.count, token != expected[count] {
            firstMismatch = count + 1
        }
        count += 1
    }
}

if let offset = firstMismatch {
    stop("Native text differs at token \(offset)", status: 1)
}
guard expected.count == count else {
    stop("Native token count differs: expected \(expected.count), got \(count)", status: 1)
}
print("Native sequence matches across \(document.pageCount) page(s), \(count) tokens")
