// One job as a row. Visitors see what happened to it, I can tick it and add what came of it.
import { h, link, button } from "../dom.js";
import { challengeDay, count, clockOf, dayKey, nice, span } from "../dates.js";
import { LATE } from "../engine.js";
import { shiftsOf } from "../plan/index.js";

export const nameOf = (t) => (t.kind === "post" ? "Post: " : "") + t.title;

// A name for something I add, "own-3k9x0a7b"
export const newKey = (kind) =>
  kind + "-" + Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => (b % 36).toString(36)).join("");

// Adds a job to a day.
export function ownJob(act, day, hint) {
  const input = h("input", { id: "own", maxlength: 100, placeholder: hint, "aria-label": "Add a job" });
  const submit = (e) => {
    e.preventDefault();
    if (input.value.trim()) act({ op: "own", key: newKey("own"), day, title: input.value });
  };
  return h("form", { class: "row own", onsubmit: submit }, input, h("button", { class: "btn small", text: "Add" }));
}

function status(t, { state, s }, { late, future }) {
  const mark = state.done[t.id];
  if (mark) {
    const when = Date.parse(mark.at),
      day = dayKey(when);
    return "Done at " + clockOf(when) + (day === t.day ? "" : " on " + nice(day, false));
  }
  if (future) return span(t.min);
  if (late) return "Open for " + count(late, "day");
  if (t.day < s.today) return "Not done";
  const n = t.labs ? solved(t, state) : state.count[t.id];
  return n ? n + " of " + (t.need || t.labs.length) + " so far" : "Open";
}
const solved = (t, state) => t.labs.filter((lab) => state.done[lab.id]).length;

// The box in front of a job or a lab. I can tick it, visitors see how it stands.
function box(id, name, { state, act }, mine, look = "tick") {
  const done = Boolean(state.done[id]);
  if (!mine) return h("span", { class: look, "aria-hidden": "true" });
  return h("button", {
    type: "button",
    class: look,
    id: "k-" + id,
    role: "checkbox",
    "aria-checked": String(done),
    "aria-label": name,
    onclick: () => act({ op: done ? "undo" : "done", id })
  });
}

// Labs by name, each with its own tick.
const level = (lab) =>
  (lab.mark === "easy" ? "Apprentice" : lab.mark === "exam" ? "Practitioner, named for the exam" : "Practitioner") +
  (lab.read ? ", after " + lab.read + " minutes on the topic" : "");
export const labList = (labs, ctx, mine) =>
  h(
    "ol",
    { class: "labs" },
    labs.map((lab) => {
      const done = Boolean(ctx.state.done[lab.id]),
        can = mine && lab.day <= ctx.s.today;
      return h(
        "li",
        { class: done ? "done" : null },
        box(lab.id, "Lab " + lab.no + ", " + lab.title, ctx, can, "tick small"),
        h("span", { class: "no", text: lab.no }),
        h(
          "p",
          null,
          link(lab.url, lab.title),
          " ",
          h("span", { class: "muted", text: level(lab) + (done && !can ? ", solved" : "") })
        )
      );
    })
  );

// What is inside a job: its labs, or what I watch, read or open for it.
function inside(t, ctx, mine) {
  if (t.labs) return labList(t.labs, ctx, mine);
  if (!t.url && !t.todo) return null;
  return h(
    "div",
    { class: "plan" },
    t.url ? h("p", null, link(t.url, t.video || t.source), t.by ? ", " + t.by : null) : null,
    t.todo ? h("p", { text: t.todo }) : null
  );
}

export function field(label, props) {
  return h("label", null, h("span", { text: label }), h("input", props));
}

// What I can add once a job is done.
function extras(t, { state, act }) {
  const post = state.posts[t.day] || {},
    more = [];
  if (t.kind === "post" && state.done[t.id]) {
    const submit = (e) => {
      e.preventDefault();
      const [url, imp, views] = [...e.target.elements].map((el) => el.value);
      if (url !== (post.url || "") && !act({ op: "link", id: t.id, url: url.trim() })) return;
      const reach = { imp: Math.round(Number(imp) || 0), views: Math.round(Number(views) || 0) };
      if (reach.imp !== (post.imp || 0) || reach.views !== (post.views || 0)) act({ op: "reach", id: t.id, ...reach });
    };
    const number = (id, value) => ({
      id: id + "-" + t.day,
      type: "number",
      min: 0,
      inputmode: "numeric",
      value: value ?? "",
      placeholder: "0"
    });
    more.push(
      h(
        "form",
        { class: "fields", onsubmit: submit },
        field("Link to the post", {
          id: "url-" + t.day,
          class: "wide",
          type: "url",
          value: post.url || "",
          placeholder: "https://www.linkedin.com/posts/..."
        }),
        field("Impressions", number("imp", post.imp)),
        field("Profile views", number("views", post.views)),
        h("button", { class: "btn small", text: "Save" })
      )
    );
  }
  if (t.kind === "metrics" && t.day === dayKey(Date.now())) more.push(numbers(t, state, act));
  if (t.own) more.push(remove(t, act));
  return more;
}
export const remove = (t, act) => {
  const b = button("Remove", () => act({ op: "drop", id: t.id }), "small quiet");
  b.setAttribute("aria-label", "Remove: " + t.title);
  return b;
};

export const METRICS = [
  ["search", "Search appearances"],
  ["pentester", "Of those, for Penetration Tester"],
  ["viewers", "Profile viewers, last 90 days"],
  ["comments", "Comments I wrote this week"]
];
function numbers(t, state, act) {
  const old = state.metrics[t.day] || Object.values(state.metrics).pop() || {};
  const submit = (e) => {
    e.preventDefault();
    const values = [...e.target.elements].slice(0, 4).map((el) => Math.round(Number(el.value) || 0));
    if (act({ op: "metrics", ...Object.fromEntries(METRICS.map(([key], i) => [key, values[i]])) }) && !state.done[t.id])
      act({ op: "done", id: t.id });
  };
  return h(
    "form",
    { class: "fields", onsubmit: submit },
    METRICS.map(([key, label]) =>
      field(label, {
        id: "m-" + key,
        type: "number",
        min: 0,
        required: true,
        inputmode: "numeric",
        value: old[key] ?? ""
      })
    ),
    h("button", { class: "btn small", text: "Save the numbers" })
  );
}

export function job(t, ctx, { late = 0, future = false, next = false } = {}) {
  const { state, act, owner } = ctx,
    done = Boolean(state.done[t.id]),
    mine = owner && !future;
  const url = t.kind === "post" && (state.posts[t.day] || {}).url,
    n = done ? t.need : state.count[t.id] || 0;
  const pips =
    t.need &&
    (mine || n > 0) &&
    h(
      "div",
      { class: "pips", role: "group", "aria-label": n + " of " + t.need },
      Array.from({ length: t.need }, (_, i) =>
        mine
          ? h("button", {
              type: "button",
              class: i < n ? "on" : null,
              "aria-label": i + 1 + " of " + t.need,
              onclick: () => act({ op: "count", id: t.id, n: n === i + 1 ? i : i + 1 })
            })
          : h("i", { class: i < n ? "on" : null })
      )
    );
  const facts =
    mine && !done
      ? [
          late ? h("span", { class: "owed", text: "Open for " + count(late, "day") }) : null,
          t.labs && solved(t, state) ? h("span", { text: solved(t, state) + " of " + t.labs.length }) : null,
          t.kind === "site" ? h("span", { text: "Day " + challengeDay(t.day) + "/90" }) : null, // what to write there
          h("span", { text: span(t.min) }),
          h("span", { text: "+" + (late ? Math.round(t.xp * LATE) : t.xp) + " points" }),
          t.core && !late ? h("span", { class: "keep", text: "keeps Charlie Mike" }) : null
        ]
      : [
          h("span", { class: late ? "owed" : null, text: status(t, ctx, { late, future }) }),
          done && ctx.mine
            ? h("button", {
                type: "button",
                class: "undo",
                text: "Undo",
                "aria-label": "Undo: " + nameOf(t),
                onclick: () => act({ op: "undo", id: t.id })
              })
            : null
        ];
  const more = [inside(t, ctx, mine), pips, mine ? extras(t, ctx) : owner && t.own ? remove(t, act) : null]
    .flat()
    .filter(Boolean);
  return h(
    "li",
    { class: "job" + (done ? " done" : "") + (late ? " late" : "") },
    box(t.id, nameOf(t), ctx, mine),
    h(
      "p",
      { class: "name" },
      next ? h("b", { class: "first", text: "Start here" }) : null,
      url ? link(url, nameOf(t)) : nameOf(t)
    ),
    h("p", { class: "facts" }, facts),
    more.length ? h("div", { class: "more" }, more) : null
  );
}

// A day's list in the order of the day: labs from 3 PM, half an hour of practice, the rest in the evening.
export const shifts = (key, { state }, list, row) =>
  (state.light[key] ? [{ jobs: list }] : shiftsOf(key, list)).map(({ time, name, jobs }) => [
    time ? h("h3", { class: "shift" }, time, h("span", { text: name })) : null,
    h("ul", { class: "jobs" }, jobs.map(row))
  ]);
