/**
 * Normalizes spacing between Arabic words and English technical terms,
 * keeps symbols such as "C#", "C++", ".NET", "Equals()", and "int?" in order,
 * and isolates punctuation adjacent to English tokens inside RTL text.
 */
export const bidi = (text: string) =>
  text
    .replace(/([\u0621-\u064A]{2,})([A-Za-z])/g, "$1 $2")
    .replace(/([A-Za-z0-9+#)])([\u0621-\u064A]{2,})/g, "$1 $2")
    .replace(/(C#|F#|C\+\+)(?![\u200E\u2066-\u2069])/g, "$1\u200E")
    .replace(/(^|[\s(«"':،؛])\.NET\b/g, "$1\u200E.NET")
    .replace(/(\w(?:\(\)|\?|\+(?!\+)))(?![\u200E\u2066-\u2069])/g, "$1\u200E")
    .replace(/([A-Za-z0-9+#.*()[\]<>_/-]+)(?![\u200E\u2066-\u2069])(?=[؟،؛:!])/g, "$1\u200E");
