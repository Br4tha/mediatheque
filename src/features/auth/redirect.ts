/** redirect vient de l'URL : on n'accepte qu'un chemin interne (pas « //site.com » ni « https://… »). */
export function safeRedirect(value: string | null): string {
  if (value && value.startsWith("/") && !value.startsWith("//") && !value.startsWith("/\\")) {
    return value;
  }
  return "/catalogue";
}
