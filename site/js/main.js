// Starts every page: loads the record, draws it, and keeps the clock running.
import { h, toast, button } from "./dom.js";
import { store, load, act as send, flush, listen } from "./store.js";
import { current, isSealed } from "./key.js";
import { score } from "./engine.js";
import { nudge } from "./nudge.js";
import { START, dayKey, count } from "./dates.js";
import * as today from "./views/today.js";
import * as campaign from "./views/campaign.js";
import * as dispatches from "./views/dispatches.js";
import * as objectives from "./views/objectives.js";
import * as owner from "./views/owner.js";

const page = { today, campaign, dispatches, objectives, owner }[document.body.dataset.page]; // the rules are plain HTML
const app = document.getElementById("app"),
  status = document.getElementById("status");
let day = dayKey(Date.now());

// A tick answers at once: the points it gave, or the new level.
function act(op) {
  const before = score(store.state, Date.now());
  if (!send(op)) return false;
  const after = score(store.state, Date.now());
  if (after.level > before.level) toast("New level: " + after.levelName);
  else if (after.xp > before.xp) toast("+" + (after.xp - before.xp) + " points");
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
  const now = Date.now(),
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
  app.replaceChildren(...[parts].flat(Infinity).filter(Boolean));
  const el = focused && document.getElementById(focused);
  if (el) el.focus({ preventScroll: true });
  clock();
}

function clock() {
  const now = Date.now();
  if (dayKey(now) !== day) {
    day = dayKey(now);
    refresh(); // midnight in Dhaka: a new list, without a reload
    return;
  }
  if (page === today) today.tick(now, day);
  if (store.owner && store.loaded && day >= START) nudge(store.state, now);
}

async function refresh() {
  try {
    await load();
  } catch {
    if (store.loaded) return;
    if (page && page !== owner) {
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
  if (document.hidden) flush(true);
  else if (!store.waiting) refresh();
});
setInterval(clock, 1000);
setInterval(() => {
  if (!document.hidden && !store.owner) refresh(); // visitors see new ticks without a reload
}, 5 * 6e4);
if (page === today) {
  store.owner = Boolean(current());
  draw(); // the date and the board don't have to wait for the record
}
refresh();
