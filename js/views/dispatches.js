// Dispatches: every planned LinkedIn post, month by month, and the link once it is out.
import { h, link } from "../dom.js";
import { POSTS, TYPE } from "../plan/posts.js";
import { MONTH, challengeDay, diff, EXAM } from "../dates.js";

let type = "all";
export const median = (values) => {
  const v = values.filter(Boolean).sort((a, b) => a - b),
    n = v.length;
  if (!n) return null;
  return Math.round(n % 2 ? v[(n - 1) / 2] : (v[n / 2 - 1] + v[n / 2]) / 2);
};

export function view({ s, state, draw }) {
  const out = POSTS.filter(([day]) => state.done[day + ":post"]).length,
    middle = median(Object.values(state.posts).map((p) => p.imp));
  const show = (key) => () => {
    type = key;
    draw();
  };
  const tab = (key, name) =>
    h("button", { type: "button", "aria-pressed": String(key === type), text: name, onclick: show(key) });

  const row = ([day, kind, topic]) => {
    const post = state.posts[day] || {},
      done = state.done[day + ":post"],
      today = day === s.today,
      left = diff(day, EXAM);
    const note = challengeDay(day) ? "Day " + challengeDay(day) : left > 0 ? "D-" + left : "";
    const status = done ? (post.url ? null : "Published") : today ? "Today" : day < s.today ? "Skipped" : null;
    return h(
      "li",
      { class: done ? "out" : today ? "today" : day < s.today ? "skipped" : null },
      h("span", { class: "date", text: Number(day.slice(8)) }),
      h(
        "div",
        null,
        h("p", { class: "topic" }, post.url ? link(post.url, topic) : topic),
        h("p", { class: "muted", text: [TYPE[kind].name, note].filter(Boolean).join(", ") })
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
    const posts = POSTS.filter(([day, kind]) => Number(day.slice(5, 7)) === m && (type === "all" || kind === type));
    if (!posts.length) return null;
    return h("section", null, h("h2", { text: MONTH[m - 1] }), h("ul", { class: "posts" }, posts.map(row)));
  };
  return [
    h(
      "div",
      { class: "head" },
      h("h1", { text: "Dispatches" }),
      h("p", {
        class: "lead",
        text:
          "My LinkedIn posts: " +
          POSTS.length +
          " planned, " +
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
    h("div", { class: "months" }, [1, 2, 3].map(month))
  ];
}
