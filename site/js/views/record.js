// The service record: a square for every day, the numbers, the medals and the latest posts.
import { h, link } from "../dom.js";
import { tasksFor, allDays } from "../plan/index.js";
import { LABS_NEEDED } from "../plan/study.js";
import { START, dow, nice } from "../dates.js";

export function record({ s }) {
  const k = s.kinds,
    worked = Object.values(s.days).filter((d) => d.done).length;
  const shade = (d) =>
    !d
      ? null
      : d.rest
        ? "rest"
        : d.ratio >= 1
          ? "l4"
          : d.ratio > 0.66
            ? "l3"
            : d.ratio > 0.33
              ? "l2"
              : d.ratio > 0
                ? "l1"
                : "l0";
  const about = (d) => nice(d, false) + (s.days[d] ? ": " + s.days[d].done + " of " + s.days[d].total + " done" : "");
  const numbers = [
    ["Days worked", worked],
    ["Longest Charlie Mike", s.best],
    ["Jobs done", s.finished],
    ["Done by 10 PM", s.finished ? Math.round((s.onTime / s.finished) * 100) + "%" : "0%"],
    ["Posts published", k.post || 0],
    ["Comments written", k.comment || 0],
    ["People messaged", (k.dm || 0) + (k.recruiter || 0)],
    ["Applications sent", k.apply || 0],
    ["Web security labs", s.labs + " of " + LABS_NEEDED]
  ];
  return h(
    "section",
    { class: "record" },
    h("h2", { text: "Service record" }),
    h("p", {
      class: "muted",
      text: s.begun
        ? "One square is one day, from 1 January to 31 March. Brighter means more of that day's list was done."
        : "One square is one day. The record starts on 1 January 2027 and runs to 31 March."
    }),
    h(
      "div",
      { class: "heat" },
      Array.from({ length: dow(START) }, () => h("i", { class: "blank" })),
      allDays().map((d) =>
        h("a", { href: "./campaign#" + d, class: shade(s.days[d]), title: about(d), "aria-label": about(d) })
      )
    ),
    s.begun
      ? [
          h(
            "dl",
            { class: "numbers" },
            numbers.map(([label, value]) => h("div", null, h("dt", { text: label }), h("dd", { text: value })))
          ),
          h("h3", { text: "Medals" }),
          h(
            "ul",
            { class: "milestones" },
            s.milestones.map((m) => h("li", { class: m.got ? "got" : null, text: m.name }))
          )
        ]
      : null
  );
}

// The last three posts that are out.
export function latest({ state }) {
  const posts = Object.entries(state.posts)
    .filter(([, p]) => p.url)
    .sort(([a], [b]) => (a < b ? 1 : -1))
    .slice(0, 3);
  if (!posts.length) return null;
  return h(
    "section",
    null,
    h("h2", { text: "Latest dispatches" }),
    h(
      "ul",
      { class: "latest" },
      posts.map(([day, p]) => {
        const t = tasksFor(day).find((x) => x.kind === "post");
        return h("li", null, h("span", { class: "muted", text: nice(day, false) }), link(p.url, t ? t.title : "Post"));
      })
    )
  );
}
