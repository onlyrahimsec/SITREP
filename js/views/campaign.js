// Every day on a calendar, one month at a time, with no last one. A day opens its orders, and has its own address:
// campaign#2027-01-05
import { h, button } from "../dom.js";
import { job, ownJob } from "./job.js";
import { board } from "../board.js";
import { aimsOf, listOf } from "../engine.js";
import { postOf, TYPE } from "../plan/posts.js";
import { DOW, PLANNED, START, addDays, count, daysOf, dow, label, lastOf } from "../dates.js";
import { mode, monthOf, nextMonth, nice, reportNo, season, span } from "../dates.js";

const AHEAD = 365; // days from today that can be opened
let month = "", // "2027-01"
  picked = "",
  drawn = false;

function cell(day, { s, state, draw }) {
  const d = s.days[day],
    post = postOf(day),
    own = state.own.find((t) => t.day === day),
    study = listOf(state, day).find((t) => t.kind === "study"),
    aim = aimsOf(state).all.find((t) => t.day === day);
  // what the day is about: a milestone, the post, or what I study; browsers never split a word with a capital, so one gets help
  const text = aim
    ? aim.title
    : post
      ? post.topic.replace("Internat", "Interna\u00adt")
      : study
        ? study.title
        : own
          ? own.title
          : "Stand down";
  const look = d && (d.ok ? "ok" : d.shield ? "saved" : d.closed && !d.rest ? "miss" : "");
  const pick = () => {
    picked = day;
    history.replaceState(null, "", "#" + day);
    draw();
  };
  return h(
    "button",
    {
      type: "button",
      id: "d-" + day,
      class: ["day", mode(day), day === s.today && "today", look].filter(Boolean).join(" "),
      "aria-pressed": String(day === picked),
      onclick: pick
    },
    h("span", { class: "n" }, String(Number(day.slice(8))), h("small", { text: label(day) })),
    h("span", { class: aim ? "what exam" : post ? "what" : "what quiet", text }),
    d ? h("i", { class: "fill", style: { width: Math.round(d.ratio * 100) + "%" } }) : null
  );
}

// The day on the right: its list, and for me a line to add something to it.
function orders(ctx) {
  const { s, state, owner, act } = ctx,
    future = picked > s.today,
    list = listOf(state, picked),
    post = postOf(picked);
  const note =
    mode(picked) === "rest"
      ? "Stand down for Eid. The date can move with the moon."
      : (future
          ? "About " + span(list.reduce((a, t) => a + t.min, 0)) + " of work"
          : count(list.filter((t) => state.done[t.id]).length, "job") + " done of " + list.length) +
        (mode(picked) === "ramadan" ? ". A shorter list for Ramadan." : ".") +
        (state.light[picked] ? " Light duty." : "") +
        (future && picked > PLANNED ? " The weekly routine, until I plan this day." : "");
  return h(
    "section",
    { class: "pick", "aria-live": "polite" },
    h("h2", { text: nice(picked) }),
    h("p", {
      class: "muted",
      text:
        "SITREP " +
        reportNo(picked) +
        ". " +
        note +
        (post ? " Post type: " + TYPE[post.type].name.toLowerCase() + "." : "")
    }),
    h(
      "ul",
      { class: "jobs" },
      list.map((t) => job(t, { ...ctx, mine: owner, owner: owner && (picked === s.today || future) }, { future }))
    ),
    owner && picked >= s.today ? ownJob(act, picked, "Add a job to this day") : null
  );
}

export function view(ctx) {
  const { s, state, draw } = ctx,
    last = addDays(s.today, AHEAD),
    asked = location.hash.slice(1);
  if (/^\d{4}-\d\d-\d\d$/.test(asked) && asked >= START && asked <= last && asked !== picked) {
    picked = asked;
    month = asked.slice(0, 7);
    requestAnimationFrame(() => document.querySelector(".cal").scrollIntoView()); // the day was picked somewhere else
  }
  if (!picked) picked = s.today;
  if (!month) month = picked.slice(0, 7);
  const first = month + "-01",
    now = listOf(state, s.today),
    part = now.length ? now.filter((t) => state.done[t.id]).length / now.length : 0;
  const turn = (by, name) => {
    const next = nextMonth(month, by);
    const go = () => {
      month = next;
      draw();
    };
    const b = button(name, go, "small");
    b.id = "turn" + by;
    b.disabled = next < START.slice(0, 7) || next > last.slice(0, 7);
    return b;
  };
  const home = () => {
    picked = s.today;
    month = s.today.slice(0, 7);
    history.replaceState(null, "", location.pathname);
    draw();
  };
  const map = board({
    state,
    days: s.days,
    today: s.today,
    part,
    open: part === 1,
    lights: !drawn,
    since: drawn ? null : 0,
    whole: season(first)
  });
  drawn = true;
  return [
    h(
      "div",
      { class: "head map" },
      h(
        "div",
        null,
        h("h1", { text: "Campaign" }),
        h("p", {
          class: "lead",
          text: "Every day since 1 January 2027, and every day ahead. One block is one day: its height is the work planned for it, and the lit part is what got done. The map shows three months at a time. Pick a day to see its orders."
        })
      ),
      map.el
    ),
    h(
      "div",
      { class: "turn" },
      h("h2", { "aria-live": "polite", text: monthOf(first) + " " + first.slice(0, 4) }),
      h("div", { class: "row" }, turn(-1, "Previous"), button("Today", home, "small"), turn(1, "Next"))
    ),
    h(
      "div",
      { class: "cal" },
      h(
        "div",
        { class: "grid" },
        DOW.map((d) => h("span", { class: "dow", text: d.slice(0, 3) })),
        Array.from({ length: dow(first) }, () => h("span")),
        daysOf(first, lastOf(month)).map((day) => cell(day, ctx))
      ),
      orders(ctx)
    )
  ];
}
