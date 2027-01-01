// The service record: a square for every day, the numbers, the medals and the latest posts.
import { h, link } from "../dom.js";
import { tasksFor } from "../plan/index.js";
import { MAX_SHIELDS } from "../engine.js";
import { daysOf, diff, dow, monthOf, nice, season } from "../dates.js";

const title = (text, note) => h("div", { class: "title" }, h("h2", { text }), h("p", { class: "muted", text: note }));

// The three months around today: one row for each month on a wide screen, one column for each week on a phone.
function squares({ s }) {
  const { from, to, months } = season(s.today),
    weekOf = (day) => Math.floor((diff(from, day) + dow(from)) / 7) + 1;
  const shade = (d) =>
    !d
      ? ""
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
  const square = (day) => {
    const month = months.indexOf(day.slice(0, 7)) + 1,
      date = Number(day.slice(8));
    return h("a", {
      href: "./campaign#" + day,
      class: (shade(s.days[day]) + (day === s.today ? " today" : "")).trim() || null,
      title: about(day),
      "aria-label": about(day),
      text: date,
      style: { "--month": month, "--date": date + 1, "--week": weekOf(day), "--weekday": dow(day) + 1 }
    });
  };
  return h(
    "div",
    { class: "heat" },
    months.map((month, i) => {
      const first = month + "-01";
      return h("span", { text: monthOf(first), style: { "--month": i + 1, "--from": weekOf(first) } });
    }),
    daysOf(from, to).map(square)
  );
}

export function record(ctx) {
  const { s } = ctx,
    k = s.kinds,
    worked = Object.values(s.days).filter((d) => d.done).length;
  const numbers = [
    ["Days worked", worked],
    ["Longest Charlie Mike", s.best],
    ["Armor plates", s.shields + " of " + MAX_SHIELDS],
    ["Jobs done", s.finished],
    ["Done by 10 PM", s.finished ? Math.round((s.onTime / s.finished) * 100) + "%" : "0%"],
    ["Points", s.xp],
    ["Lost to penalties", s.penalty],
    ["Posts published", k.post || 0],
    ["Comments written", k.comment || 0],
    ["People messaged", (k.dm || 0) + (k.recruiter || 0)],
    ["Applications sent", k.apply || 0],
    ["Milestones reached", k.aim || 0]
  ];
  return h(
    "section",
    { class: "record" },
    title(
      "Service record",
      s.begun
        ? "One square is one day. Brighter means more of that day's orders were done. These are the three months around today, and the campaign has every day since 1 January 2027."
        : "One square is one day. The record starts on 1 January 2027 and has no end date."
    ),
    squares(ctx),
    s.begun
      ? [
          h(
            "dl",
            { class: "numbers" },
            numbers.map(([label, value]) =>
              h("div", null, h("dt", { text: label }), h("dd", { text: value.toLocaleString("en-GB") }))
            )
          ),
          h("h3", { text: "Medals" }),
          h(
            "ul",
            { class: "medals" },
            s.medals.map((m) => h("li", { class: m.got ? "got" : null, text: m.name }))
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
    { class: "record" },
    title("Latest dispatches", "The last posts I published on LinkedIn."),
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
