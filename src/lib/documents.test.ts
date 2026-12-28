import { expect, test } from "vitest";
import { checkFile, describeSize, downloadName, isDocumentKind, MAX_FILE_BYTES } from "./documents";

const pdf = new TextEncoder().encode("%PDF-1.7 hello");

test("accepts a real PDF, also with capital letters in the name", () => {
  expect(checkFile("My CV.v2.PDF", pdf)).toEqual({ type: "application/pdf" });
});

test.each([
  ["photo.jpeg", [0xff, 0xd8, 0xff, 0xe0], "image/jpeg"],
  ["scan.png", [0x89, 0x50, 0x4e, 0x47], "image/png"],
  ["old.doc", [0xd0, 0xcf, 0x11, 0xe0], "application/msword"],
])("accepts %s", (name, bytes, type) => {
  expect(checkFile(name, new Uint8Array(bytes))).toEqual({ type });
});

test.each([
  ["a web page renamed to PDF", "cv.pdf", new TextEncoder().encode("<html><script>")],
  ["a PDF with the wrong ending", "cv.html", pdf],
  ["a file without an ending", "cv", pdf],
  ["a zip file", "cv.zip", new Uint8Array([0x50, 0x4b, 0x03, 0x04])],
])("refuses %s", (_, name, bytes) => {
  expect(checkFile(name, bytes)).toEqual({ error: expect.stringMatching(/PDF, Word/) });
});

test("refuses empty and too large files", () => {
  expect(checkFile("a.pdf", new Uint8Array())).toEqual({ error: expect.stringMatching(/empty/) });
  const large = new Uint8Array(MAX_FILE_BYTES + 1);
  large.set(pdf);
  expect(checkFile("a.pdf", large)).toEqual({ error: "Use a file of 4 MB or less." });
});

test("names, sizes and kinds", () => {
  expect(downloadName("resume", "application/pdf")).toBe("Resume.pdf");
  expect(downloadName("placement_letter", "text/html")).toBe("Surat penempatan");
  expect(describeSize(10)).toBe("1 KB");
  expect(describeSize(240 * 1024)).toBe("240 KB");
  expect(describeSize(2.5 * 1024 * 1024)).toBe("2.5 MB");
  expect(isDocumentKind("resume")).toBe(true);
  expect(isDocumentKind("toString")).toBe(false);
  expect(isDocumentKind("../resume")).toBe(false);
});
