// The whole campaign on a calendar. A day opens its orders, and has its own address: campaign#2027-01-05
import { h } from "../dom.js";
import { job } from "./job.js";
import { board } from "../board.js";
import { listOf } from "../engine.js";
import { tasksFor } from "../plan/index.js";
import { postOn, TYPE } from "../plan/posts.js";
import {
  START,
  END,
  EXAM,
  MONTH,
  DOW,
  addDays,
  challengeDay,
  count,
  diff,
  dow,
  mode,
  nice,
  reportNo,
  span
} from "../dates.js";

let month = 0,
  picked = null,
  drawn = false;
const inPlan = (day) => /^\d{4}-\d\d-\d\d$/.test(day) && day >= START && day <= END;

function cell(day, { s, draw }) {
  const d = s.days[day],
    post = postOn.get(day),
    n = challengeDay(day),
    study = tasksFor(day).find((t) => t.kind === "study"),
    left = diff(day, EXAM);
  const note = n ? "Day " + n : left > 0 ? "D-" + left : left === 0 ? "D-Day" : "";
  // the post, or what I study when there is none; browsers never split a word with a capital, so one gets help
  const text = post ? post.topic.replace("Internat", "Interna\u00adt") : study ? study.title : "Stand down";
  const state = d && (d.ok ? "ok" : d.shield ? "saved" : d.closed && !d.rest ? "miss" : "");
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
      class: ["day", mode(day), day === s.today && "today", state].filter(Boolean).join(" "),
      "aria-pressed": String(day === picked),
      onclick: pick
    },
    h("span", { class: "n" }, String(Number(day.slice(8))), note ? h("small", { text: note }) : null),
    h("span", { class: day === EXAM ? "what exam" : post ? "what" : "what quiet", text }),
    d ? h("i", { class: "fill", style: { width: Math.round(d.ratio * 100) + "%" } }) : null
  );
}

export function view(ctx) {
  const { s, state, draw } = ctx,
    asked = location.hash.slice(1);
  if (inPlan(asked) && asked !== picked) {
    picked = asked;
    month = Number(asked.slice(5, 7));
    requestAnimationFrame(() => document.querySelector(".cal").scrollIntoView()); // the day was picked somewhere else
  }
  if (!picked) picked = s.today < START ? START : s.today > END ? END : s.today;
  if (!month) month = Number(picked.slice(5, 7));
  const first = "2027-0" + month + "-01",
    length = new Date(Date.UTC(2027, month, 0)).getUTCDate();
  const show = (m) => () => {
    month = m;
    draw();
  };
  const future = picked > s.today,
    list = future ? tasksFor(picked) : listOf(state, picked),
    post = postOn.get(picked);
  const note =
    mode(picked) === "rest"
      ? "Stand down for Eid. The date can move with the moon."
      : (future
          ? "About " + span(list.reduce((a, t) => a + t.min, 0)) + " of work"
          : count(list.filter((t) => state.done[t.id]).length, "job") + " done of " + list.length) +
        (mode(picked) === "ramadan" ? ". A shorter list for Ramadan." : ".") +
        (state.light[picked] ? " Light duty." : "");
  const now = listOf(state, s.today),
    done = now.filter((t) => state.done[t.id]).length,
    part = now.length ? done / now.length : 0;
  const map = board({
    state,
    days: s.days,
    today: s.today,
    part,
    open: part === 1,
    lights: !drawn,
    since: drawn ? null : 0,
    whole: true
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
          text: "90 days, from 1 January to 31 March 2027. Every day was planned before the first one began. One block is one day: its height is the work planned for it, and the lit part is what got done. Pick one to see its orders."
        })
      ),
      map.el
    ),
    h(
      "div",
      { class: "tabs", role: "group", "aria-label": "Month" },
      [1, 2, 3].map((m) =>
        h("button", { type: "button", "aria-pressed": String(m === month), text: MONTH[m - 1], onclick: show(m) })
      )
    ),
    h(
      "div",
      { class: "cal" },
      h(
        "div",
        { class: "grid" },
        DOW.map((d) => h("span", { class: "dow", text: d.slice(0, 3) })),
        Array.from({ length: dow(first) }, () => h("span")),
        Array.from({ length }, (_, i) => cell(addDays(first, i), ctx))
      ),
      h(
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
          list.map((t) => job(t, { ...ctx, mine: ctx.owner, owner: ctx.owner && picked === s.today }, { future }))
        )
      )
    )
  ];
}
