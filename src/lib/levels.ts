/**
 * EnNunG's safety rules, as the page shows them. A mirror of src/ennung/safety/levels.py
 * (`decide()`) for the four demo commands; the tool's code is the code of record.
 */

import type { SymbolName } from "./symbols";

export type Level = 0 | 1 | 2 | 3 | 4;
export type Mode = "easy" | "balanced" | "deep" | "present";
export type Decision = "run" | "ask" | "hold" | "blocked";

export const LEVELS: Record<Level, { name: string; symbol: SymbolName }> = {
  0: { name: "Look", symbol: "eye" },
  1: { name: "Create", symbol: "plus" },
  2: { name: "Edit", symbol: "pencil" },
  3: { name: "Outward", symbol: "plane" },
  4: { name: "Critical", symbol: "warning" },
};

export const MODES: { id: Mode; name: string; note: string }[] = [
  { id: "easy", name: "Easy", note: "Runs looks, creates and edits. Asks before sends, Trash and commands." },
  { id: "balanced", name: "Balanced", note: "The default. Runs looks and creates, asks before anything that changes or leaves." },
  { id: "deep", name: "Deep work", note: "Runs only looks. Everything else asks first." },
  { id: "present", name: "Present", note: "Runs only looks. Everything else is blocked, not asked, so nothing pops up on a shared screen." },
];

/** Run, ask, ask with a click or hold (level 4), or block. Same table as the tool. */
export function decide(level: Level, mode: Mode): Decision {
  if (level === 0) return "run";
  if (mode === "present") return "blocked";
  if (level === 4) return "hold";
  const runsUpTo: Record<Exclude<Mode, "present">, Level> = { easy: 2, balanced: 1, deep: 0 };
  return level <= runsUpTo[mode] ? "run" : "ask";
}

export function waitReason(level: Level, mode: Mode, terminal: boolean): string {
  if (terminal) return "Terminal commands always ask, in every mode.";
  const name = LEVELS[level].name.toLowerCase();
  const m = MODES.find((x) => x.id === mode)!.name;
  return `${m} asks before ${name === "create" ? "anything that creates" : name + "s"}.`;
}

export const DECISION_WORDS: Record<Decision, string> = {
  run: "Runs",
  ask: "Asks you",
  hold: "Asks · click or hold",
  blocked: "Blocked",
};
