// The orders: my list for today, this week's objective and the milestone they lead to.
import { h, link, button, band, calm } from "../dom.js";
import { LANDING, board } from "../board.js";
import { sparks } from "../lock.js";
import { job, ownJob } from "./job.js";
import { record, latest } from "./record.js";
import { lineOf } from "../lines.js";
import { HOME } from "../repo.js";
import { aimsOf, listOf, canGoFull, canGoLight } from "../engine.js";
import { goalOf } from "../plan/index.js";
import { addDays, at, count, countdown, dayNo, deadline, label, mode, nice, reportNo, span } from "../dates.js";

const OWED = 3; // more than this at once is a wall, not a list
let arrived = 0, // when this page was drawn first
  last = null, // how far today was, so that the lock can move on from there
  shown = null, // the picture on the page
  allOwed = false;

function move({ picture, scene }, from, finished) {
  requestAnimationFrame(() => {
    if (finished && !calm()) scrollTo({ top: 0, behavior: "smooth" }); // the last job of the day: watch the lock open
    picture.play(from, () => finished && sparks(scene, picture.lock), finished ? 500 : 0);
  });
}

function hero(ctx, list, done) {
  const { s, state, owner, now, loaded } = ctx,
    key = s.today;
  const open = list.filter((t) => !state.done[t.id]),
    minutes = open.reduce((sum, t) => sum + t.min, 0);
  const opened = list.length > 0 && !open.length,
    part = list.length ? done / list.length : 0;
  const mine =
    mode(key) === "rest"
      ? "Stand down. Charlie Mike is safe."
      : opened
        ? "All orders done. The rest of the day is yours."
        : now >= deadline(key)
          ? "The day is closed. What is still open comes back tomorrow with a penalty."
          : count(open.length, "job") + " left, about " + span(minutes) + ".";
  const about =
    "I'm Md Rahim Rahman, a penetration tester in Dhaka. This is my to-do list for today: what I planned, what got done, and what didn't. Everyone can read it, and only I can change it.";

  const looks = JSON.stringify([key, part, opened, loaded, s.days]);
  if (!shown || shown.looks !== looks) {
    const since = arrived ? performance.now() - arrived : 0,
      first = loaded && !(last && last.loaded); // the record is here
    if (!arrived) arrived = performance.now();
    const picture = board({
        state,
        days: s.days,
        today: key,
        part,
        open: opened,
        lights: first,
        since: since < LANDING ? since : null
      }),
      [x, y] = picture.shift;
    shown = { looks, picture, scene: h("div", { class: "scene", style: { "--x": x, "--y": y } }, picture.el) };
    if (last && last.key === key && last.part !== part) move(shown, last, !first && opened && !last.open && owner);
  } else shown.picture.el.classList.remove("lights", "landing"); // the same picture again: it does not start over
  last = { key, part, open: opened, loaded };

  return h(
    "section",
    { class: "hero" + (owner ? " mine" : "") },
    shown.scene,
    h(
      "div",
      { class: "copy" },
      h(
        "p",
        { class: "date" },
        "Situation report " + reportNo(key) + ", ",
        h("span", { class: "keep-together", text: nice(key) + " " + key.slice(0, 4) })
      ),
      h("h1", { text: label(key) }),
      h("p", { class: "lead", text: owner ? (loaded ? mine : "") : about }),
      owner
        ? null
        : h(
            "p",
            { class: "row" },
            link("https://www.linkedin.com/in/rahimsec", "Find me on LinkedIn", "btn lime"),
            link(HOME + "/commits/main", "See every commit", "btn")
          )
    )
  );
}

// The numbers that matter today, in one line across the page.
function status(ctx, list, done) {
  const { s, state, now, loaded } = ctx,
    key = s.today,
    { now: aim, reached } = aimsOf(state);
  const known = (value) => (loaded ? value : "\u00a0"); // no number before the record is here
  const recent = Array.from({ length: 14 }, (_, i) => addDays(key, i - 13));
  const mark = (d) => (!d ? "" : d.ok ? "ok" : d.shield ? "saved" : d.rest ? "rest" : d.closed ? "miss" : "now");
  const cell = (value, label, more = null) =>
    h(
      "div",
      null,
      h("dt", null, label),
      h("dd", null, value),
      more && h("dd", { class: "drawn", "aria-hidden": "true" }, more)
    );
  return h(
    "dl",
    { class: "status-bar" },
    cell(known(done + " of " + list.length), "jobs done today"),
    cell(h("span", { id: "clock" }), now >= deadline(key) ? "until the next orders" : "left, orders close at 10 PM"),
    cell(
      known(count(s.streak, "day")),
      "in a row, Charlie Mike",
      h(
        "span",
        { class: "dots" },
        recent.map((d) => h("i", { class: mark(s.days[d]) || null, title: nice(d, false) }))
      )
    ),
    cell(
      known(s.levelName),
      loaded ? "level " + (s.level + 1) + ", " + s.toNext.toLocaleString("en-GB") + " points to go" : "level",
      h("span", { class: "bar" }, h("i", { style: { width: Math.round(s.levelPart * 100) + "%" } }))
    ),
    aim && aim.day
      ? cell(known(countdown(key, aim.day)), loaded ? aim.title + ", " + nice(aim.day, false) : "to the milestone")
      : cell(known(String(reached.length)), "milestones reached")
  );
}

function orders(ctx, list) {
  const { s, state, owner, act, draw } = ctx,
    key = s.today,
    rest = mode(key) === "rest";
  const owed = rest ? [] : [...s.overdue].sort((a, b) => Number(b.core) - Number(a.core) || a.late - b.late);
  const shown = allOwed ? owed : owed.slice(0, OWED),
    isOpen = (t) => !state.done[t.id];
  const first = rest ? null : owed[0] || list.find((t) => t.core && isOpen(t)) || list.find(isOpen);
  const toggle = () => {
    allOwed = !allOwed;
    draw();
  };
  const carried = owed.length
    ? band(
        "Overdue orders",
        h("p", { class: "muted", text: "These were due earlier. Each one costs points every night until it is done." }),
        [
          h(
            "ul",
            { class: "jobs" },
            shown.map((t) => job(t, ctx, { late: t.late, next: owner && t === first }))
          ),
          owed.length > OWED
            ? button(allOwed ? "Show fewer" : "Show " + (owed.length - OWED) + " more", toggle, "small quiet")
            : null
        ],
        "debt"
      )
    : null;
  const choice = (text, action, op) =>
    h(
      "div",
      { class: "light" },
      h("p", { class: "muted", text }),
      button(action, () => act({ op }), "small")
    );
  const [line, source] = lineOf(dayNo(key));
  const note = owner
    ? [
        h("blockquote", null, h("p", { text: line }), h("footer", { class: "muted", text: source })),
        canGoFull(state, key)
          ? choice(
              "Light duty: three small jobs today. Until the first one is done you can still change your mind.",
              "Back to the full list",
              "full"
            )
          : s.begun && canGoLight(state, key) && !rest
            ? choice(
                "Low on energy? Once in seven days the orders can shrink to three small jobs. Charlie Mike stays.",
                "Switch to light duty",
                "light"
              )
            : null
      ]
    : [
        h("p", {
          class: "muted",
          text: "New orders every day, closed at 2200 Foxtrot, 10 PM in Dhaka. A missed job comes back and costs points. Every tick is a commit."
        }),
        h("p", null, link("./rules", "Read the rules"))
      ];
  const now = band(
    "Orders of the day" + (state.light[key] ? ", light duty" : ""),
    note,
    [
      list.length
        ? h(
            "ul",
            { class: "jobs" },
            list.map((t) => job(t, { ...ctx, mine: owner }, { next: owner && t === first }))
          )
        : h("p", { class: "muted", text: "No orders today. Stand down." }),
      owner ? ownJob(act, key, "Add a job for today. Everyone can read it.") : null
    ],
    "orders"
  );
  return owner ? [carried, now] : [now, carried]; // I pay what I owe first, visitors want to see today first
}

const reach = (t, done, act) =>
  button(done ? "Undo" : "Reached it", () => act({ op: done ? "undo" : "done", id: t.id }), "small");

function objective({ s, state, owner, act }) {
  const goal = goalOf(s.today);
  if (!goal) return null;
  const reached = Boolean(state.done[goal.id]);
  return band(
    "This week's objective",
    h("p", { class: "muted", text: (reached ? "Reached. It was due " : "Due ") + nice(goal.day) + "." }),
    [
      h("p", { class: "statement" + (reached ? " reached" : ""), text: goal.title }),
      owner ? reach(goal, reached, act) : null
    ],
    "objective"
  );
}

// What all of it is for right now. The next ones are on the objectives page.
function milestone({ s, state, owner, act }) {
  const { now: aim, reached } = aimsOf(state);
  return band(
    "The milestone",
    [
      h("p", {
        class: "muted",
        text:
          (aim && aim.day ? "By " + nice(aim.day) + ", " + countdown(s.today, aim.day) + ". " : "") +
          (reached.length ? count(reached.length, "milestone") + " reached so far." : "One at a time.")
      }),
      h("p", null, link("./objectives", owner ? "Set the next one" : "See all of them"))
    ],
    aim
      ? [h("p", { class: "statement", text: aim.title }), owner ? reach(aim, false, act) : null]
      : h("p", { class: "statement", text: "No milestone is open" }),
    "objective"
  );
}

export function view(ctx) {
  const { s, state, loaded } = ctx,
    key = s.today;
  const list = listOf(state, key),
    done = list.filter((t) => state.done[t.id]).length;
  const top = [hero(ctx, list, done), status(ctx, list, done)];
  if (!loaded) return top; // the date and the plan are known at once, the rest waits for the record
  return [...top, orders(ctx, list), objective(ctx), milestone(ctx), record(ctx), latest(ctx)];
}

// The clock on this page: time left until 10 PM, or until the next day.
export function tick(now, day) {
  const el = document.getElementById("clock");
  if (!el) return;
  const closed = now >= deadline(day),
    left = Math.max(0, (closed ? at(addDays(day, 1), "00:00") : deadline(day)) - now);
  el.textContent = [left / 36e5, (left / 6e4) % 60, (left / 1e3) % 60]
    .map((n) => String(Math.floor(n)).padStart(2, "0"))
    .join(":");
  const done = last && last.open;
  el.className = closed ? "off" : done ? "" : left < 36e5 ? "red" : left < 3 * 36e5 ? "amber" : "";
}
