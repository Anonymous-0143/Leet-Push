/**
 * Unicode-safe Base64 encoding.
 * standard btoa() fails on characters outside Latin1 (e.g. emojis, non-English chars).
 */
export function utoa(str) {
  return btoa(unescape(encodeURIComponent(str)));
}

/**
 * Unicode-safe Base64 decoding.
 */
export function atou(b64) {
  return decodeURIComponent(escape(atob(b64)));
}
