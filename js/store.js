// Holds the record in the page. Visitors get a copy to read.
// When I tick a job it shows at once. Eight seconds later it goes to GitHub, one commit at a time. Until then Undo takes
// it back without a trace. Without internet the changes wait here.
import { apply } from "./ops.js";
import { EMPTY } from "./engine.js";
import { addDays, dayKey, deadline, END, START } from "./dates.js";
import { logOf } from "./remind.js";
import * as repo from "./repo.js";
import * as key from "./key.js";

const WAITING = "ops-waiting";
export const PAUSE = 8000; // milliseconds
let saved = { ...EMPTY },
  sha = null,
  state = { ...EMPTY },
  waiting = [],
  sending = null, // the change that is on its way
  newest = null, // the last change, and what was waiting before it
  before = null,
  busy = false,
  timer = 0,
  tries = 0,
  logsDone = "";
let onchange = () => {},
  onproblem = () => {};

export const store = {
  get state() {
    return state;
  },
  get waiting() {
    return waiting.length;
  },
  owner: false,
  loaded: false,
  failed: false
};
export function listen(change, problem) {
  onchange = change;
  onproblem = problem;
}

const keep = () => localStorage.setItem(WAITING, JSON.stringify(waiting));
const withWaiting = (base) =>
  waiting.reduce((s, { at, ...op }) => {
    try {
      return apply(s, op, at).state;
    } catch {
      return s;
    }
  }, base);

async function pull() {
  const file = await repo.read(key.current(), repo.RECORD);
  sha = file.sha;
  saved = { ...EMPTY, ...(file.text ? JSON.parse(file.text) : {}) };
}

async function openAsOwner() {
  if (busy) return;
  waiting = JSON.parse(localStorage.getItem(WAITING) || "[]");
  before = null;
  await pull();
  state = withWaiting(saved);
  if (!state.started && dayKey(Date.now()) >= START) act({ op: "start" });
  flush(true);
}

export async function load() {
  store.owner = Boolean(key.current());
  if (store.owner) {
    try {
      await openAsOwner();
    } catch (e) {
      if (e.message !== "key") throw e;
      key.lock(); // expired or withdrawn: go on as a visitor
      store.owner = false;
      onproblem("key");
    }
  }
  if (!store.owner) state = { ...EMPTY, ...(await repo.look()) };
  store.loaded = true;
  store.failed = false;
}

export function act(op) {
  if (!store.owner) return false;
  const at = Date.now();
  try {
    state = apply(state, op, at).state;
  } catch (e) {
    onproblem(e.message);
    return false;
  }
  before = [...waiting];
  newest = { ...op, at };
  add(newest);
  show();
  return true;
}

// Takes the last change back, as long as it has not left.
export function undo() {
  if (!before) return false;
  waiting = before;
  before = null;
  show();
  return true;
}

function show() {
  state = withWaiting(saved);
  keep();
  onchange();
  later();
}

// Two changes to the same thing that have not left yet: a tick and its undo cancel out, a new number replaces the old one.
const OPPOSITE = { done: "undo", undo: "done", light: "full", full: "light" },
  NUMBER = new Set(["count", "labs", "reach", "link", "base", "metrics"]);
function add(op) {
  const mine = (w) => w !== sending;
  if (op.op === "drop" && waiting.some((w) => mine(w) && w.op === "own" && w.key === op.id)) {
    waiting = waiting.filter((w) => w.key !== op.id && w.id !== op.id); // a job of my own that nobody has seen yet
    return;
  }
  const old = waiting.findLast((w) => w.id === op.id),
    opposite = old && mine(old) && old.op === OPPOSITE[op.op];
  if (opposite || (old && mine(old) && old.op === op.op && NUMBER.has(op.op)))
    waiting = waiting.filter((w) => w !== old);
  if (!opposite) waiting = [...waiting, op];
}

function later() {
  clearTimeout(timer);
  if (waiting.length) timer = setTimeout(flush, Math.max(0, waiting[0].at + PAUSE - Date.now()));
}

function sent() {
  waiting = waiting.filter((w) => w !== sending);
  keep();
}

// all: send what is waiting now, because the page may be closed any moment
export async function flush(all = false) {
  if (busy || !store.owner) return;
  busy = true;
  try {
    while (waiting.length && (all === true || Date.now() - waiting[0].at >= PAUSE)) {
      sending = waiting[0];
      before = sending === newest ? null : before && before.filter((w) => w !== sending); // too late to take it back
      const { at, ...op } = sending;
      let next = null;
      try {
        next = apply(saved, op, at);
      } catch {
        sent(); // it no longer fits the record, for example a job removed on another device
        continue;
      }
      const same = JSON.stringify(next.state) === JSON.stringify(saved);
      const version = same
        ? sha
        : await repo.write(key.current(), repo.RECORD, JSON.stringify(next.state, null, 1) + "\n", sha, next.message);
      if (!version) {
        await pull(); // changed on another device: read it again and try on the new version
        continue;
      }
      sha = version;
      saved = next.state;
      sent();
      tries = 0;
      store.failed = false;
      state = withWaiting(saved);
      onchange();
    }
    sending = null;
    if (!waiting.length) await writeLogs();
    busy = false;
    later();
  } catch (e) {
    busy = false;
    sending = null;
    if (e.message === "key") {
      key.lock();
      store.owner = false;
      onproblem("key");
      return;
    }
    store.failed = waiting.length > 0;
    onchange();
    setTimeout(flush, Math.min(60000, 3000 * 2 ** tries++));
  }
}

// "SITREP 041: 5 of 5 jobs done by 10 PM in Dhaka"
const reportTitle = (text) => {
  const [title, , result] = text.split("\n");
  return title.slice(2).split(",")[0] + ": " + result.replace(/\.$/, "");
};
// Every closed day gets its report in log/, written once, the next time I open the site.
async function writeLogs() {
  const now = Date.now(),
    today = dayKey(now),
    last = now > deadline(today) ? today : addDays(today, -1);
  if (!saved.started || logsDone === last) return;
  const there = new Set(await repo.filesIn(key.current(), "log"));
  for (let day = saved.started > START ? saved.started : START; day <= last && day <= END; day = addDays(day, 1)) {
    const text = there.has(day + ".md") ? "" : logOf(saved, day);
    if (text) await repo.write(key.current(), "log/" + day + ".md", text, null, reportTitle(text));
  }
  logsDone = last;
}

addEventListener("online", () => {
  tries = 0;
  flush();
});
