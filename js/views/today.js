// The first page: where I am today and what is on the list.
import { h, link, button } from "../dom.js";
import { padlock, sparks } from "../lock.js";
import { job } from "./job.js";
import { record, latest } from "./record.js";
import { lineOf } from "../lines.js";
import { HOME } from "../repo.js";
import { listOf, canGoLight, MAX_SHIELDS } from "../engine.js";
import { tasksFor, goalOf } from "../plan/index.js";
import {
  START,
  END,
  EXAM,
  addDays,
  at,
  challengeDay,
  count,
  deadline,
  diff,
  mode,
  nice,
  planDay,
  reportNo,
  span
} from "../dates.js";

const OWED = 3; // more than this at once is a wall, not a list
let wasOpen = null,
  allOwed = false;

function headline(day) {
  const left = diff(day, EXAM),
    n = challengeDay(day);
  if (day > END) return "90 days done";
  if (!n && left === 0) return ["D-Day", h("small", { text: "BSCP exam" })];
  if (!n && left > 0) return ["D-" + left, h("small", { text: "to the BSCP exam" })];
  return ["Day " + (n || planDay(day)), h("small", { text: "/90" })];
}

function hero(ctx, list, done) {
  const { s, owner, now } = ctx,
    key = s.today,
    before = key < START,
    after = key > END;
  const open = list.filter((t) => !ctx.state.done[t.id]),
    minutes = open.reduce((sum, t) => sum + t.min, 0);
  const opened = !before && list.length > 0 && !open.length,
    over = now >= deadline(key);
  const mine = before
    ? "The campaign starts tomorrow. These are the first orders."
    : mode(key) === "rest"
      ? "Stand down. Charlie Mike is safe."
      : opened
        ? "All orders done. The rest of the day is yours."
        : over
          ? "The day is closed. What is still open comes back tomorrow with a penalty."
          : count(open.length, "job") + " left, about " + span(minutes) + ".";
  const about =
    "I'm Md Rahim Rahman, a penetration tester in Dhaka. I'm working toward a full-time role, and I do it in the open: the plan, what got done today, and what didn't.";

  const pad = h(
    "figure",
    { class: "pad" },
    padlock(list.length ? done / list.length : 0, opened),
    h(
      "figcaption",
      null,
      before ? count(list.length, "job") + " tomorrow" : [h("b", { text: done + " of " + list.length }), " done today"]
    )
  );
  if (opened && wasOpen === false) requestAnimationFrame(() => sparks(pad));
  wasOpen = opened;

  return h(
    "section",
    { class: "hero" },
    h(
      "div",
      null,
      h(
        "p",
        { class: "date" },
        before || after ? null : "Situation report " + reportNo(key) + ", ",
        h("span", { class: "keep-together", text: nice(key) + " " + key.slice(0, 4) })
      ),
      h("h1", { class: !challengeDay(key) && key <= EXAM ? "countdown" : null }, headline(key)),
      h("p", { class: "lead", text: owner && !after ? mine : about }),
      owner
        ? null
        : h(
            "p",
            { class: "row" },
            link("https://www.linkedin.com/in/rahimsec", "Find me on LinkedIn", "btn lime"),
            link(HOME + "/commits/main", "See every commit", "btn")
          ),
      after
        ? null
        : h(
            "p",
            { class: "clock" },
            h("span", { id: "clock" }),
            before
              ? h("span", { text: "until the first orders" })
              : over
                ? h("span", { text: "until the next orders" })
                : h(
                    "span",
                    null,
                    "left, orders close at 2200 Foxtrot, ",
                    h("span", { class: "keep-together", text: "10 PM in Dhaka" })
                  )
          )
    ),
    after ? null : pad
  );
}

function todayList(ctx, list) {
  const { s, state, owner, act, draw } = ctx,
    key = s.today,
    before = key < START,
    rest = mode(key) === "rest";
  const owed = rest ? [] : [...s.overdue].sort((a, b) => Number(b.core) - Number(a.core) || a.late - b.late);
  const shown = allOwed ? owed : owed.slice(0, OWED),
    isOpen = (t) => !state.done[t.id];
  const first = before || rest ? null : owed[0] || list.find((t) => t.core && isOpen(t)) || list.find(isOpen);
  const toggle = () => {
    allOwed = !allOwed;
    draw();
  };
  const title = before
    ? "The first orders, " + nice(START, false)
    : "Orders of the day" + (state.light[key] ? ", light duty" : "");
  const carried = owed.length
    ? h(
        "section",
        { class: "debt" },
        h("h2", { text: "Overdue orders" }),
        h("p", { class: "muted", text: "These were due earlier. Each one costs points every night until it is done." }),
        h(
          "ul",
          { class: "jobs" },
          shown.map((t) => job(t, ctx, { late: t.late, next: owner && t === first }))
        ),
        owed.length > OWED
          ? button(allOwed ? "Show fewer" : "Show " + (owed.length - OWED) + " more", toggle, "small quiet")
          : null
      )
    : null;
  const now = h(
    "section",
    null,
    h("h2", { text: title }),
    list.length
      ? h(
          "ul",
          { class: "jobs" },
          list.map((t) => job(t, ctx, { future: before, next: owner && t === first }))
        )
      : h("p", { class: "muted", text: "No orders today. Stand down." }),
    owner && !before ? ownJob(act, key) : null
  );
  return owner ? [carried, now] : [now, carried]; // I pay what I owe first, visitors want to see today first
}

function ownJob(act, day) {
  const input = h("input", {
    id: "own",
    maxlength: 100,
    placeholder: "Add a job. Everyone can read it.",
    "aria-label": "Add a job"
  });
  const submit = (e) => {
    e.preventDefault();
    const key = "own-" + Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => (b % 36).toString(36)).join("");
    if (input.value.trim()) act({ op: "own", key, day, title: input.value });
  };
  return h("form", { class: "row own", onsubmit: submit }, input, h("button", { class: "btn small", text: "Add" }));
}

function side(ctx) {
  const { s, state, owner, act } = ctx,
    key = s.today,
    before = key < START,
    goal = goalOf(before ? START : key),
    reached = goal && state.done[goal.id];
  const recent = Array.from({ length: 14 }, (_, i) => addDays(key, i - 13));
  const mark = (d) => (!d ? "" : d.ok ? "ok" : d.shield ? "saved" : d.rest ? "rest" : d.closed ? "miss" : "now");
  const light = owner && s.begun && canGoLight(state, key) && mode(key) !== "rest" && key <= END;
  if (before) {
    return h(
      "aside",
      null,
      h(
        "section",
        null,
        h("h2", { text: "Rules of engagement" }),
        h("p", {
          class: "muted",
          text: "New orders every day, closed at 10 PM. A missed job comes back and costs points. Every tick is a commit."
        }),
        h("p", null, link("./rules", "Read the rules"))
      ),
      h(
        "section",
        null,
        h("h2", { text: "This week's objective" }),
        h("p", { class: "big", text: goal.title }),
        h("p", { class: "muted", text: "By " + nice(goal.day) + "." })
      )
    );
  }
  return h(
    "aside",
    null,
    h(
      "section",
      null,
      h("h2", { text: "Charlie Mike" }),
      h("p", { class: "big", text: count(s.streak, "day") }),
      h(
        "div",
        { class: "dots", "aria-hidden": "true" },
        recent.map((d) => h("i", { class: mark(s.days[d]) || null, title: nice(d, false) }))
      ),
      h("p", {
        class: "muted",
        text:
          "“Continue mission”: days in a row with the post, the comments and the study done by 10 PM. Longest " +
          s.best +
          ". Armor plates " +
          s.shields +
          " of " +
          MAX_SHIELDS +
          "."
      })
    ),
    h(
      "section",
      null,
      h("h2", { text: "Level " + (s.level + 1) }),
      h("p", { class: "big", text: s.levelName }),
      h(
        "div",
        { class: "bar", "aria-hidden": "true" },
        h("i", { style: { width: Math.round(s.levelPart * 100) + "%" } })
      ),
      h("p", {
        class: "muted",
        text:
          s.xp.toLocaleString("en-GB") +
          " points" +
          (s.toNext ? ", " + s.toNext.toLocaleString("en-GB") + " to the next level" : "") +
          (s.penalty ? ". Penalties so far: " + s.penalty.toLocaleString("en-GB") : "") +
          "."
      })
    ),
    goal
      ? h(
          "section",
          { class: reached ? "goal done" : "goal" },
          h("h2", { text: "This week's objective" }),
          h("p", { class: "big", text: goal.title }),
          h("p", { class: "muted", text: reached ? "Reached." : "By " + nice(goal.day) + "." }),
          owner
            ? button(
                reached ? "Not reached after all" : "Reached it",
                () => act({ op: reached ? "undo" : "done", id: goal.id }),
                "small"
              )
            : null
        )
      : null,
    challengeDay(key) // later the headline counts down to it
      ? h(
          "section",
          null,
          h("h2", { text: "D-Day" }),
          h("p", { class: "big", text: "D-" + diff(key, EXAM) }),
          h("p", { class: "muted", text: "The BSCP exam, planned for " + nice(EXAM, false) + "." })
        )
      : null,
    light
      ? h(
          "section",
          null,
          h("h2", { text: "Low on energy?" }),
          h("p", {
            class: "muted",
            text: "Once in seven days the orders can shrink to three small jobs. Charlie Mike stays."
          }),
          button("Switch to light duty", () => act({ op: "light" }), "small")
        )
      : null,
    owner
      ? h(
          "section",
          { class: "line" },
          h("p", { class: "big", text: lineOf(planDay(key))[0] }),
          h("p", { class: "muted", text: lineOf(planDay(key))[1] })
        )
      : null
  );
}

export function view(ctx) {
  const { s, state } = ctx,
    key = s.today;
  const list = key < START ? tasksFor(START) : listOf(state, key),
    done = list.filter((t) => state.done[t.id]).length;
  return [
    hero(ctx, list, done),
    key > END ? null : h("div", { class: "cols" }, h("div", { class: "main" }, todayList(ctx, list)), side(ctx)),
    record(ctx),
    latest(ctx)
  ];
}

// The clock on this page: time left until 10 PM, or until the next day.
export function tick(now, day) {
  const el = document.getElementById("clock");
  if (!el) return;
  const before = day < START,
    end = before ? at(START, "00:00") : now < deadline(day) ? deadline(day) : at(addDays(day, 1), "00:00");
  const left = Math.max(0, end - now),
    two = (n) => String(n).padStart(2, "0"),
    days = Math.floor(left / 864e5);
  el.textContent =
    (days ? count(days, "day") + " " : "") +
    two(Math.floor(left / 36e5) % 24) +
    ":" +
    two(Math.floor(left / 6e4) % 60) +
    ":" +
    two(Math.floor(left / 1e3) % 60);
  const done = document.querySelector(".lock.open");
  el.className =
    before || now >= deadline(day) ? "off" : done ? "" : left < 36e5 ? "red" : left < 3 * 36e5 ? "amber" : "";
}
