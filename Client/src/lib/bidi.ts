/** Keeps names such as "C#" and ".NET" in order inside right-to-left text (left-to-right marks). */
export const bidi = (text: string) => text.replace(/(C#|F#|C\+\+)/g, "$1\u200E").replace(/(^|\s)\.NET\b/g, "$1\u200E.NET");
