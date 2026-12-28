// The documents a person can keep on the profile page. The database allows the
// same names (see the create_documents migration), one file of each.
export const DOCUMENTS = {
  resume: { label: "Resume / CV", file: "Resume" },
  cover_letter: { label: "Cover letter", file: "Cover letter" },
  transcript: { label: "Academic transcript", file: "Transcript" },
  placement_letter: { label: "Surat penempatan (placement letter)", file: "Surat penempatan" },
} as const;

export type DocumentKind = keyof typeof DOCUMENTS;
export const DOCUMENT_KINDS = Object.keys(DOCUMENTS) as DocumentKind[];

export function isDocumentKind(value: unknown): value is DocumentKind {
  return typeof value === "string" && Object.hasOwn(DOCUMENTS, value);
}

// Vercel accepts at most 4.5 MB in one request, so stay a little below.
export const MAX_FILE_MB = 4;
export const MAX_FILE_BYTES = MAX_FILE_MB * 1024 * 1024;
export const ACCEPTED_FILES = ".pdf,.doc,.docx,.jpg,.jpeg,.png";
const WRONG_TYPE = "Use a PDF, Word, JPG or PNG file.";

const TYPES = {
  pdf: "application/pdf",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  jpg: "image/jpeg",
  png: "image/png",
} as const;
type Extension = keyof typeof TYPES;

// How each kind of file begins. A renamed file gives itself away here.
const FIRST_BYTES: [Extension, number[]][] = [
  ["pdf", [0x25, 0x50, 0x44, 0x46, 0x2d]],
  ["png", [0x89, 0x50, 0x4e, 0x47]],
  ["jpg", [0xff, 0xd8, 0xff]],
  ["docx", [0x50, 0x4b, 0x03, 0x04]],
  ["doc", [0xd0, 0xcf, 0x11, 0xe0]],
];

export function checkSize(size: number): string | null {
  if (size === 0) return "Choose a file. An empty file cannot be saved.";
  if (size > MAX_FILE_BYTES) return `Use a file of ${MAX_FILE_MB} MB or less.`;
  return null;
}

export function checkFile(
  name: string,
  bytes: Uint8Array,
): { type: string } | { error: string } {
  const sizeError = checkSize(bytes.length);
  if (sizeError) return { error: sizeError };
  const ending = name.split(".").pop()?.toLowerCase().replace("jpeg", "jpg");
  const found = FIRST_BYTES.find(([, start]) => start.every((byte, i) => bytes[i] === byte))?.[0];
  if (!found || found !== ending) return { error: WRONG_TYPE };
  return { type: TYPES[found] };
}

// The name of the downloaded file, such as "Resume.pdf".
export function downloadName(kind: DocumentKind, type: string): string {
  const extension = (Object.keys(TYPES) as Extension[]).find((key) => TYPES[key] === type);
  return extension ? `${DOCUMENTS[kind].file}.${extension}` : DOCUMENTS[kind].file;
}

export function describeSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
