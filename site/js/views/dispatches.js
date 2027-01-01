// Dispatches: my LinkedIn posts, month by month, and the link once one is out.
import { h, link } from "../dom.js";
import { postOf, TYPE } from "../plan/posts.js";
import { PLANNED, START, daysOf, label, lastOf, monthOf, season } from "../dates.js";

let type = "all";
export const median = (values) => {
  const v = values.filter(Boolean).sort((a, b) => a - b),
    n = v.length;
  if (!n) return null;
  return Math.round(n % 2 ? v[(n - 1) / 2] : (v[n / 2 - 1] + v[n / 2]) / 2);
};

// Every post up to the end of the plan, or of this month.
export function posts(today) {
  const end = lastOf(today.slice(0, 7));
  return daysOf(START, end > PLANNED ? end : PLANNED)
    .map(postOf)
    .filter(Boolean);
}

export function view({ s, state, draw }) {
  const all = posts(s.today),
    out = all.filter(({ day }) => state.done[day + ":post"]).length,
    middle = median(Object.values(state.posts).map((p) => p.imp));
  const show = (key) => () => {
    type = key;
    draw();
  };
  const tab = (key, name) =>
    h("button", { type: "button", "aria-pressed": String(key === type), text: name, onclick: show(key) });

  const row = ({ day, type: kind, topic }) => {
    const post = state.posts[day] || {},
      done = state.done[day + ":post"],
      today = day === s.today;
    const status = done ? (post.url ? null : "Published") : today ? "Today" : day < s.today ? "Skipped" : null;
    return h(
      "li",
      { class: done ? "out" : today ? "today" : day < s.today ? "skipped" : null },
      h("span", { class: "date", text: Number(day.slice(8)) }),
      h(
        "div",
        null,
        h("p", { class: "topic" }, post.url ? link(post.url, topic) : topic),
        h("p", { class: "muted", text: TYPE[kind].name + ", " + label(day) })
      ),
      status || post.imp
        ? h(
            "p",
            { class: "status" },
            status,
            post.imp ? h("small", { text: post.imp.toLocaleString("en-GB") + " impressions" }) : null
          )
        : null
    );
  };
  const month = (m) => {
    const rows = all.filter((p) => p.day.startsWith(m) && (type === "all" || p.type === type));
    if (!rows.length) return null;
    const name = monthOf(m + "-01") + (m.slice(0, 4) === s.today.slice(0, 4) ? "" : " " + m.slice(0, 4));
    return h("section", null, h("h2", { text: name }), h("ul", { class: "posts" }, rows.map(row)));
  };
  const months = [...new Set(all.map((p) => p.day.slice(0, 7)))],
    now = season(s.today).from.slice(0, 7),
    earlier = months.filter((m) => m < now);
  return [
    h(
      "div",
      { class: "head" },
      h("h1", { text: "Dispatches" }),
      h("p", {
        class: "lead",
        text:
          "My LinkedIn posts: " +
          all.length +
          " planned so far, " +
          out +
          " published." +
          (middle ? " The median is " + middle.toLocaleString("en-GB") + " impressions." : "") +
          " Only the topics are planned. I write each post on the day, from what happened that day."
      })
    ),
    h(
      "div",
      { class: "tabs", role: "group", "aria-label": "Type of post" },
      tab("all", "All"),
      Object.keys(TYPE).map((key) => tab(key, TYPE[key].name))
    ),
    h("div", { class: "months" }, months.filter((m) => m >= now).map(month)),
    earlier.length
      ? h(
          "details",
          null,
          h("summary", { text: "Earlier months" }),
          h("div", { class: "months" }, earlier.reverse().map(month))
        )
      : null
  ];
}
