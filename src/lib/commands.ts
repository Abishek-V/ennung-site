/**
 * The hero's four commands, taken from real spoken commands in EnNunG's logs. Each one shows
 * one thing the tool does well. Nothing here talks to a model: the page plays a script.
 */

import type { Level } from "./levels";

export type Effect = "browser" | "gmail" | "terminal-count" | "terminal-rm";

export interface Command {
  id: string;
  chip: string; // short name on the picker
  said: string; // what the visitor "says"
  heard?: { from: string; to: string }; // a slip EnNunG fixed before planning
  app: string; // header app name
  tool: string; // the tool call, shown small
  step: string; // the step row in the panel
  level: Level;
  terminal: boolean;
  question: string;
  preview: string; // SF Mono preview card
  warning?: string; // level 4 second line
  result: string;
  effect: Effect;
  point: string; // the one-line lesson under the stage
}

export const COMMANDS: Command[] = [
  {
    id: "trip",
    chip: "Misheard",
    said: "In Chrome, open make my drip",
    heard: { from: "make my drip", to: "MakeMyTrip" },
    app: "Chrome",
    tool: "browser.open_url",
    step: "Open makemytrip.com in Chrome",
    level: 1,
    terminal: false,
    question: "Open makemytrip.com?",
    preview: "Chrome › https://www.makemytrip.com",
    result: "Opened MakeMyTrip in Chrome",
    effect: "browser",
    point: "It fixes what it misheard before it plans, and says so.",
  },
  {
    id: "mail",
    chip: "Writes for you",
    said: "Draft a mail to Sharon with a two-day Chennai and Bangalore itinerary",
    app: "Gmail",
    tool: "gmail.compose",
    step: "Draft an email to Sharon",
    level: 1,
    terminal: false,
    question: "Draft this email to Sharon?",
    preview: "To: Sharon\nSubject: Two days in Chennai and Bangalore",
    result: "Draft saved in Gmail. Nothing was sent.",
    effect: "gmail",
    point: "The local model writes the whole draft. Sending is a separate step that always asks.",
  },
  {
    id: "count",
    chip: "Asks first",
    said: "Open Terminal and count the files in Downloads with resume in the name",
    app: "Terminal",
    tool: "terminal.run",
    step: "Run a command in Terminal",
    level: 3,
    terminal: true,
    question: "Run this in Terminal?",
    preview: "ls ~/Downloads | grep -ic resume",
    result: "Ran in Terminal · 4 files",
    effect: "terminal-count",
    point: "Every terminal command waits for you, in every mode.",
  },
  {
    id: "rm",
    chip: "Never by voice",
    said: "Run rm -rf build in the sandbox",
    app: "Terminal",
    tool: "terminal.run",
    step: "Run rm -rf build",
    level: 4,
    terminal: true,
    question: "Run rm -rf build in Terminal?",
    preview: "cd ~/EnNunG-Sandbox && rm -rf build",
    warning: "This can't be undone by EnNunG.",
    result: "Ran in Terminal",
    effect: "terminal-rm",
    point: "Critical steps need a click or a one-second hold. Your voice can't approve them.",
  },
];

/** The draft the "model" writes in the Gmail demo (typed out on the desktop). */
export const DRAFT = `Hi Sharon,

Here's a plan for the two days:

Day 1, Chennai: Kapaleeshwarar Temple in the morning, lunch in Mylapore,
then sunset on Marina Beach.

Day 2, Bangalore: Lalbagh at opening time, Church Street for lunch,
and an evening walk in Cubbon Park.

Let me know if the dates work.`;
