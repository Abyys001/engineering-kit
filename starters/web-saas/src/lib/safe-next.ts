/** Only same-origin relative paths may be used as a post-login destination (no open redirect). */
export function safeNext(value: string | null | undefined, fallback = "/projects"): string {
  return value && value.startsWith("/") && !value.startsWith("//") && !value.startsWith("/\\") ? value : fallback
}
