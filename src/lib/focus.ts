/** Focus something that only exists, or only settles, after the next render. */
export function focusSoon(id: string) {
  requestAnimationFrame(() => document.getElementById(id)?.focus());
}
