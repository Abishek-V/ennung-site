/**
 * Line symbols standing in for the SF Symbols the app uses (eye, plus.circle, pencil,
 * paperplane, exclamationmark.triangle.fill, checkmark, xmark, wifi, lock). 16 × 16 drawings
 * in currentColor, shared by the Astro components and the demo script.
 */

export type SymbolName =
  | "eye" | "plus" | "pencil" | "plane" | "warning" | "check" | "cross" | "wifi" | "lock";

const BODY: Record<SymbolName, string> = {
  eye: '<path d="M1.5 8s2.4-4.5 6.5-4.5S14.5 8 14.5 8 12.1 12.5 8 12.5 1.5 8 1.5 8z"/><circle cx="8" cy="8" r="2"/>',
  plus: '<circle cx="8" cy="8" r="6.3"/><path d="M8 5v6M5 8h6"/>',
  pencil: '<path d="M10.8 2.7l2.5 2.5-7.6 7.6-3.2.7.7-3.2zM9.6 3.9l2.5 2.5"/>',
  plane: '<path d="M14.2 1.8L1.8 7l5 1.9 1.9 5zM6.8 8.9l7.4-7.1"/>',
  warning:
    '<path d="M8 1.9l6.6 11.6H1.4z" fill="currentColor" stroke="none"/><path d="M8 6.2v3.3M8 11.4v.1" stroke="var(--lid)" stroke-width="1.6"/>',
  check: '<path d="M3.2 8.4l3 3 6.6-6.8" stroke-width="1.8"/>',
  cross: '<path d="M4 4l8 8M12 4l-8 8" stroke-width="1.8"/>',
  wifi: '<path d="M1.8 6.2a9 9 0 0 1 12.4 0M4 8.6a5.8 5.8 0 0 1 8 0M6.2 11a2.6 2.6 0 0 1 3.6 0"/><circle cx="8" cy="13" r="0.6" fill="currentColor"/>',
  lock: '<rect x="3.3" y="7" width="9.4" height="7" rx="1.6"/><path d="M5.4 7V5a2.6 2.6 0 0 1 5.2 0v2"/>',
};

export function symbolSvg(name: SymbolName, size = 16, cls = ""): string {
  return (
    `<svg class="${cls}" width="${size}" height="${size}" viewBox="0 0 16 16" fill="none" ` +
    `stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" ` +
    `aria-hidden="true">${BODY[name]}</svg>`
  );
}

/** The EnNunG mark (capsule outline with an N), as the menu bar draws it. */
export function markSvg(width = 20, cls = ""): string {
  return (
    `<svg class="${cls}" width="${width}" height="${(width * 12) / 20}" viewBox="0 0 20 12" ` +
    `fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" ` +
    `stroke-linejoin="round" aria-hidden="true"><rect x="0.7" y="0.7" width="18.6" ` +
    `height="10.6" rx="5.3"/><path d="M7.4 8.4V3.6l5.2 4.8V3.6"/></svg>`
  );
}
