/** The safety mode the visitor picked, shared by the hero demo and the modes section. */

import type { Mode } from "../lib/levels";

const EVENT = "ennung:mode";
let current: Mode = "balanced";

export const getMode = (): Mode => current;

export function setMode(mode: Mode): void {
  current = mode;
  document.dispatchEvent(new CustomEvent<Mode>(EVENT, { detail: mode }));
}

export function onMode(fn: (mode: Mode) => void): void {
  document.addEventListener(EVENT, (e) => fn((e as CustomEvent<Mode>).detail));
}
