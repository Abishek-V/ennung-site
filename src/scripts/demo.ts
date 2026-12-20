/**
 * The hero demo: a scripted replay of one EnNunG command, driven by the visitor.
 *
 * Hold Right Option (or the keycap) -> listening; release -> heard -> planning -> the same
 * run / ask / hold / blocked decision the tool makes for the current mode -> working ->
 * result -> the capsule shrinks back into the notch. While a panel waits, Enter approves,
 * Esc cancels, holding Right Option is "voice" (refused at level 4), and 30 s is a reject.
 */

import { COMMANDS, DRAFT, type Command } from "../lib/commands";
import { LEVELS, MODES, decide, waitReason, type Mode } from "../lib/levels";
import { symbolSvg } from "../lib/symbols";
import { getMode, onMode } from "./mode";

type State = "idle" | "listening" | "heard" | "planning" | "waiting" | "working" | "result" | "gone";
type Answer = "approve" | "cancel" | "timeout";

const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = <T extends Element>(sel: string, root: ParentNode = document) =>
  root.querySelector(sel) as T;

class Cancelled extends Error {}

export function startDemo(): void {
  const stage = $<HTMLElement>("#stage");
  if (!stage) return;
  const island = $<HTMLElement>(".island", stage);
  const bars = Array.from(island.querySelectorAll<HTMLElement>(".wave i"));
  const said = $<HTMLElement>(".said", island);
  const working = $<HTMLElement>(".working", island);
  const result = $<HTMLElement>(".result", island);
  const panel = $<HTMLElement>(".panel", island);
  const hApp = $<HTMLElement>(".h-app", island);
  const hStage = $<HTMLElement>(".h-stage", island);
  const glyph = $<HTMLElement>(".mb-glyph", stage);
  const talk = $<HTMLButtonElement>("#talk");
  const chips = Array.from(document.querySelectorAll<HTMLButtonElement>(".chip"));
  const point = $<HTMLElement>(".point-text");
  const live = $<HTMLElement>("#live");
  const wins = {
    browser: $<HTMLElement>(".win-browser", stage),
    gmail: $<HTMLElement>(".win-gmail", stage),
    terminal: $<HTMLElement>(".win-terminal", stage),
  };

  let index = 0;
  let state: State = "idle";
  let busy = false;
  let run = 0; // bumps on every new run, so stale timers stop
  let answer: ((a: Answer) => void) | null = null;
  let level4 = false;
  let voiceDown = false;
  let releaseListening: (() => void) | null = null;

  // ---- small helpers --------------------------------------------------------------------

  const wait = (ms: number, id: number) =>
    new Promise<void>((resolve, reject) => {
      setTimeout(() => (id === run ? resolve() : reject(new Cancelled())), reduced() ? ms * 0.5 : ms);
    });

  function setState(s: State, stageWord = "", app = ""): void {
    state = s;
    island.dataset.state = s;
    hStage.textContent = stageWord;
    hApp.textContent = app;
    glyph.dataset.state =
      s === "listening" ? "listening"
      : s === "waiting" ? "waiting"
      : s === "planning" || s === "working" || s === "heard" ? "working"
      : "idle";
  }

  function say(text: string): void {
    live.textContent = text;
  }

  function choose(i: number): void {
    index = (i + COMMANDS.length) % COMMANDS.length;
    chips.forEach((c, n) => c.setAttribute("aria-checked", String(n === index)));
  }

  function closeWindows(): void {
    Object.values(wins).forEach((w) => (w.dataset.open = "false"));
  }

  // ---- listening: a waveform that answers the key being held ------------------------------

  let raf = 0;
  function startWave(): void {
    const heights = bars.map(() => 0.12);
    const t0 = performance.now();
    const tick = (t: number) => {
      const s = (t - t0) / 1000;
      bars.forEach((bar, i) => {
        const voice = 0.5 + 0.5 * Math.sin(s * 7 + i * 0.55) * Math.sin(s * 2.3 + i * 0.21);
        const target = 0.15 + 0.85 * voice * (0.6 + 0.4 * Math.random());
        heights[i] += (target - heights[i]) * 0.25; // eased so it never jitters
        bar.style.transform = `scaleY(${heights[i].toFixed(3)})`;
      });
      raf = requestAnimationFrame(tick);
    };
    if (reduced()) {
      bars.forEach((b, i) => (b.style.transform = `scaleY(${i % 4 === 0 ? 0.6 : 0.3})`));
      return;
    }
    raf = requestAnimationFrame(tick);
  }
  function stopWave(): void {
    cancelAnimationFrame(raf);
    bars.forEach((b) => (b.style.transform = "scaleY(0.12)"));
  }

  // ---- the run -----------------------------------------------------------------------------

  async function play(cmd: Command, held: boolean): Promise<void> {
    const id = ++run;
    busy = true;
    closeWindows();
    point.textContent = `“${cmd.said}”`;

    setState("listening", "Listening");
    say("Listening");
    startWave();
    // Held: listen until released (at least 0.7 s). Clicked: listen for 1.4 s.
    const minimum = wait(held ? 700 : 1400, id);
    if (held) await new Promise<void>((r) => (releaseListening = r));
    await minimum;
    stopWave();

    setState("heard", "Heard");
    if (cmd.heard) {
      const [before, after] = cmd.said.split(cmd.heard.from);
      said.innerHTML = `${esc(before)}<span class="slip">${esc(cmd.heard.from)}</span>${esc(after)}`;
      say(`Heard: ${cmd.said}`);
      await wait(1100, id);
      said.innerHTML = `${esc(before)}<span class="fixed">${esc(cmd.heard.to)}</span>${esc(after)}`;
      say(`Heard "${cmd.heard.from}", using "${cmd.heard.to}"`);
      await wait(1400, id);
    } else {
      said.textContent = cmd.said;
      say(`Heard: ${cmd.said}`);
      await wait(1600, id);
    }

    setState("planning", "Understanding");
    await wait(1000, id);

    const mode = getMode();
    const decision = decide(cmd.level, mode);
    if (decision === "blocked") {
      return finish(id, false, "Present mode is on, so nothing ran", "Blocked", cmd);
    }
    if (decision !== "run") {
      const a = await ask(cmd, mode, id);
      if (a !== "approve") {
        const text = a === "timeout" ? "No answer in 30 seconds, so nothing ran" : "Cancelled. 1 step didn't run";
        return finish(id, false, text, "Cancelled", cmd);
      }
    }

    setState("working", "Acting", cmd.app);
    working.textContent = `Step 1 of 1 · ${cmd.step}`;
    say(`Acting: ${cmd.step}`);
    await wait(700, id);
    await effect(cmd, id);
    return finish(id, true, cmd.result, "Done", cmd);
  }

  async function finish(id: number, ok: boolean, text: string, word: string, cmd: Command) {
    setState("result", word, ok ? cmd.app : "");
    result.dataset.ok = String(ok);
    $(".result-sym", result).innerHTML = symbolSvg(ok ? "check" : "cross", 16);
    $(".result-text", result).textContent = text;
    say(`${word}: ${text}`);
    if (!ok && word === "Blocked") glyph.dataset.state = "blocked";
    await wait(2500, id);
    setState("gone");
    await wait(220, id);
    setState("idle");
    point.textContent = cmd.point;
    busy = false;
    choose(index + 1);
  }

  // ---- approval ----------------------------------------------------------------------------

  function ask(cmd: Command, mode: Mode, id: number): Promise<Answer> {
    level4 = cmd.level === 4;
    const lv = LEVELS[cmd.level];
    const modeName = MODES.find((m) => m.id === mode)!.name;
    const hint = level4 ? "Voice can't approve this one." : "Hold ⌥ and say approve or cancel";
    const approve = level4
      ? `<button class="p-btn primary hold" data-act="approve" data-holding="false" type="button">
           <svg class="ring" viewBox="0 0 16 16" aria-hidden="true"><circle class="track" cx="8" cy="8" r="6"/><circle class="fill" cx="8" cy="8" r="6"/></svg>
           Approve <kbd>hold ⏎</kbd></button>`
      : `<button class="p-btn primary" data-act="approve" type="button">Approve <kbd>⏎</kbd></button>`;

    panel.innerHTML = `
      <div class="p-head">
        <h3 class="p-q">${level4 ? symbolSvg("warning", 16) : ""}${esc(cmd.question)}</h3>
        ${level4 ? "" : `<span class="p-mode">${esc(modeName)}</span>`}
      </div>
      ${cmd.warning ? `<p class="p-warn">${esc(cmd.warning)}</p>` : ""}
      <ul class="p-steps"><li>
        <span style="color: var(--level-${cmd.level})">${symbolSvg(lv.symbol, 16)}</span>
        <span>${esc(cmd.step)}</span><span class="p-level">${lv.name}</span>
      </li></ul>
      <pre class="p-card">${esc(cmd.preview)}</pre>
      <p class="p-why">${esc(level4 ? "Critical steps ask in every mode." : waitReason(cmd.level, mode, cmd.terminal))}</p>
      <div class="p-actions">
        <span class="p-hint">${hint}</span>
        <button class="p-btn" data-act="cancel" type="button">Cancel <kbd>esc</kbd></button>
        ${approve}
      </div>
      <div class="p-timer"></div>`;

    setState("waiting", "Waiting for you", cmd.app);
    // The panel's height fits its content; the capsule springs to it.
    island.style.setProperty("--h", `calc(var(--notch-h) + ${panel.scrollHeight}px)`);
    say(`Waiting for you. ${cmd.question} ${level4 ? "Click and hold Approve, or hold Return for a second." : "Press Return to approve or Escape to cancel."}`);

    const approveBtn = $<HTMLButtonElement>('[data-act="approve"]', panel);
    const cancelBtn = $<HTMLButtonElement>('[data-act="cancel"]', panel);
    approveBtn.focus({ preventScroll: true });

    return new Promise<Answer>((resolve) => {
      const timer = setTimeout(() => done("timeout"), 30_000);
      function done(a: Answer) {
        clearTimeout(timer);
        answer = null;
        island.style.removeProperty("--h");
        talk.focus({ preventScroll: true });
        resolve(a);
      }
      answer = (a) => id === run && done(a);
      cancelBtn.onclick = () => answer?.("cancel");
      if (!level4) {
        approveBtn.onclick = () => answer?.("approve");
      } else {
        bindHold(approveBtn, () => answer?.("approve"));
      }
    });
  }

  // Level 4: approve only after a one-second press (pointer or Return), never a tap or voice.
  let holdTimer = 0;
  let holdBtn: HTMLButtonElement | null = null;
  function bindHold(btn: HTMLButtonElement, ok: () => void): void {
    holdBtn = btn;
    const start = () => {
      btn.dataset.holding = "true";
      holdTimer = window.setTimeout(ok, 1000);
    };
    const stop = () => {
      if (btn.dataset.holding !== "true") return;
      btn.dataset.holding = "false";
      clearTimeout(holdTimer);
    };
    btn.addEventListener("pointerdown", start);
    btn.addEventListener("pointerup", stop);
    btn.addEventListener("pointerleave", stop);
    btn.addEventListener("click", (e) => e.preventDefault());
    btn.addEventListener("keydown", (e) => e.key === " " && e.preventDefault());
  }

  function hintOnce(text: string): void {
    const el = panel.querySelector(".p-hint");
    if (el) el.textContent = text;
    say(text);
  }

  // ---- what happens on the desktop ------------------------------------------------------

  async function effect(cmd: Command, id: number): Promise<void> {
    if (cmd.effect === "browser") {
      wins.browser.dataset.open = "true";
    } else if (cmd.effect === "gmail") {
      const body = $<HTMLElement>(".mail-body", wins.gmail);
      body.textContent = DRAFT; // EnNunG pastes the model's text in one go
      wins.gmail.dataset.open = "true";
    } else {
      const term = $<HTMLElement>(".term", wins.terminal);
      const line = cmd.preview;
      term.innerHTML = `<span class="prompt">sandbox %</span> ${esc(line)}\n`;
      wins.terminal.dataset.open = "true";
      await wait(450, id);
      term.innerHTML +=
        cmd.effect === "terminal-count"
          ? `       4\n<span class="prompt">sandbox %</span> `
          : `<span class="prompt">sandbox %</span> `;
    }
    await wait(300, id);
  }

  // ---- input ---------------------------------------------------------------------------

  function press(held: boolean): void {
    if (state === "waiting") {
      // Holding ⌥ while a panel waits is voice: "approve".
      if (level4) hintOnce("Voice can't approve this one. Click and hold Approve.");
      else answer?.("approve");
      return;
    }
    if (busy) return;
    play(COMMANDS[index], held).catch((e) => {
      if (!(e instanceof Cancelled)) throw e;
    });
  }
  function release(): void {
    talk.dataset.down = "false";
    releaseListening?.();
    releaseListening = null;
  }

  talk.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    talk.dataset.down = "true";
    press(true);
  });
  talk.addEventListener("pointerup", release);
  talk.addEventListener("pointercancel", release);
  talk.addEventListener("pointerleave", () => talk.dataset.down === "true" && release());
  talk.addEventListener("keydown", (e) => {
    if ((e.key === "Enter" || e.key === " ") && !e.repeat && state !== "waiting") {
      e.preventDefault();
      press(false);
    }
  });

  chips.forEach((chip, i) =>
    chip.addEventListener("click", () => {
      if (!busy) choose(i);
    }),
  );

  document.addEventListener("keydown", (e) => {
    if (e.code === "AltRight" && !e.repeat && !voiceDown) {
      voiceDown = true;
      talk.dataset.down = "true";
      press(true);
      return;
    }
    if (state !== "waiting") return;
    if (e.key === "Escape") {
      e.preventDefault();
      answer?.("cancel");
    } else if (e.key === "Enter" && !e.repeat) {
      e.preventDefault();
      if (!level4) answer?.("approve");
      else if (holdBtn) {
        holdBtn.dataset.holding = "true";
        holdTimer = window.setTimeout(() => answer?.("approve"), 1000);
      }
    }
  });
  document.addEventListener("keyup", (e) => {
    if (e.code === "AltRight") {
      voiceDown = false;
      release();
    }
    if (e.key === "Enter" && level4 && holdBtn?.dataset.holding === "true" && state === "waiting") {
      holdBtn.dataset.holding = "false";
      clearTimeout(holdTimer);
      hintOnce("Hold Return for a second");
    }
  });

  onMode((m) => {
    if (state === "waiting") {
      const el = panel.querySelector(".p-mode");
      if (el) el.textContent = MODES.find((x) => x.id === m)!.name;
    }
  });
}

const ENTITIES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };

function esc(s: string): string {
  return s.replace(/[&<>"]/g, (c) => ENTITIES[c] ?? c);
}
