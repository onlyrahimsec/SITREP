// Starts every page: loads the record, draws it, and keeps the clock running.
import { h, toast, hush, button } from "./dom.js";
import { PAUSE, store, load, act as send, flush, listen, undo } from "./store.js";
import { current, isSealed } from "./key.js";
import { score } from "./engine.js";
import { nudge } from "./nudge.js";
import { LABS_NEEDED } from "./plan/study.js";
import { START, at, dayKey, count } from "./dates.js";
import * as home from "./views/home.js";
import * as today from "./views/today.js";
import * as campaign from "./views/campaign.js";
import * as dispatches from "./views/dispatches.js";
import * as objectives from "./views/objectives.js";
import * as owner from "./views/owner.js";

const page = { home, today, campaign, dispatches, objectives, owner }[document.body.dataset.page]; // the rules are plain HTML
const app = document.getElementById("app"),
  status = document.getElementById("status");
const clockNow = () => Math.max(Date.now(), at(START, "00:00")); // a computer with a wrong clock sees Day 1
let day = dayKey(clockNow());

// Every change answers at once with what it did, and can be taken back for as long as it has not left.
const SAID = {
  undo: "Open again",
  light: "Light duty",
  full: "The full list is back",
  own: "Job added",
  aim: "Milestone set",
  drop: "Removed",
  link: "Link saved",
  reach: "Numbers saved",
  metrics: "Numbers saved"
};
function act(op) {
  const before = score(store.state, clockNow());
  if (!send(op)) return false;
  const after = score(store.state, clockNow()),
    points = after.xp - before.xp;
  const text =
    after.level > before.level
      ? "New level: " + after.levelName
      : points
        ? (points > 0 ? "+" : "") + points + " points"
        : after.labs !== before.labs
          ? after.labs + " of " + LABS_NEEDED + " labs"
          : SAID[op.op] || "Saved";
  toast(text, false, () => toast(undo() ? "Taken back" : "It is already saved. Use Undo beside the job."), PAUSE);
  return true;
}

function header(s) {
  const saving = store.failed
    ? h("span", { class: "bad", text: "No internet, saving later" })
    : store.waiting
      ? h("span", { text: "Saving" })
      : null;
  const unlock = !store.owner && isSealed() ? h("a", { href: "./owner", text: "Unlock" }) : null;
  status.replaceChildren(
    ...[
      saving,
      unlock,
      s.streak ? h("span", { class: "flame" }, count(s.streak, "day"), h("i", { text: " in a row" })) : null
    ].filter(Boolean)
  );
}

function draw() {
  const now = clockNow(),
    s = score(store.state, now);
  header(s);
  if (!page) return;
  const focused = document.activeElement && document.activeElement.id;
  const parts = page.view({
    s,
    now,
    state: store.state,
    loaded: store.loaded,
    owner: store.owner,
    act,
    draw,
    reload: refresh
  });
  if (parts) {
    app.replaceChildren(...[parts].flat(Infinity).filter(Boolean));
    const el = focused && document.getElementById(focused);
    if (el) el.focus({ preventScroll: true });
  }
  clock();
}

function clock() {
  const now = clockNow();
  if (dayKey(now) !== day) {
    day = dayKey(now);
    refresh(); // midnight in Dhaka: a new list, without a reload
    return;
  }
  if (page && page.tick) page.tick(now, day);
  if (store.owner && store.loaded) nudge(store.state, now);
}

async function refresh() {
  try {
    await load();
  } catch {
    if (store.loaded) return;
    if (page && page !== owner && page !== home) {
      const again = () => {
        app.replaceChildren();
        refresh();
      };
      app.replaceChildren(
        h("p", { class: "lead", text: "The record did not load. Check the connection and try again." }),
        button("Try again", again)
      );
      return;
    }
  }
  draw();
}

listen(draw, (problem) =>
  toast(
    problem === "key" ? "The key no longer works. Add a new one on the owner page." : "That can't be done now",
    true
  )
);
addEventListener("hashchange", draw);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    flush(true);
    hush();
  } else if (!store.waiting) refresh();
});
setInterval(clock, 1000);
setInterval(() => {
  if (!document.hidden && !store.owner) refresh(); // visitors see new ticks without a reload
}, 5 * 6e4);
if (page === today || page === home) {
  store.owner = Boolean(current());
  draw(); // the date and the board don't have to wait for the record
}
refresh();
