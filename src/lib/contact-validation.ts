export type ContactField = "name" | "email" | "message";

export function contactError(field: ContactField, raw: unknown): string {
  if (typeof raw !== "string" || !raw.trim()) return "Required.";
  const value = raw.trim();
  if (field === "name" && (value.length < 2 || value.length > 100 || !/\p{L}/u.test(value) || /[\r\n\u0000-\u001f\u007f]/.test(value))) return "Enter a valid name.";
  if (field === "email" && (value.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))) return "Enter a valid email.";
  if (field === "message") {
    const prose = value.replace(/(?:https?:\/\/|www\.)\S+/gi, "").trim();
    const letters = prose.match(/\p{L}/gu) ?? [];
    const uniqueLetters = new Set(letters.map(letter => letter.toLocaleLowerCase()));
    const words = prose.toLocaleLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
    if (value.length < 10 || value.length > 3000 || letters.length < 5 || uniqueLetters.size < 3 || /(.)\1{7,}/u.test(prose) || (words.length >= 6 && new Set(words).size <= 2)) return "Add a meaningful message.";
  }
  return "";
}
