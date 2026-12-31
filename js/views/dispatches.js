// Dispatches: every planned LinkedIn post, and the link once it is out.
import { h, link } from "../dom.js";
import { POSTS, TYPE } from "../plan/posts.js";
import { challengeDay, nice } from "../dates.js";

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
      done = state.done[day + ":post"];
    const status = done
      ? post.url
        ? link(post.url, "Read it on LinkedIn")
        : "Published"
      : day < s.today
        ? "Skipped"
        : day === s.today
          ? "Today"
          : "Planned";
    return h(
      "li",
      { class: done ? "out" : day === s.today ? "today" : null },
      h("span", { class: "when", text: nice(day, false) }),
      h("span", { class: "muted", text: challengeDay(day) ? "Day " + challengeDay(day) : "" }),
      h("b", { text: topic }),
      h("span", { class: "muted", text: TYPE[kind].name }),
      h(
        "span",
        { class: "status" },
        status,
        post.imp ? h("small", { text: post.imp.toLocaleString("en-GB") + " impressions" }) : null
      )
    );
  };
  return [
    h(
      "div",
      { class: "head" },
      h("h1", { text: "Dispatches" }),
      h(
        "div",
        { class: "tabs", role: "group", "aria-label": "Type of post" },
        tab("all", "All"),
        Object.keys(TYPE).map((key) => tab(key, TYPE[key].name))
      )
    ),
    h("p", {
      class: "lead",
      text:
        "My LinkedIn posts: " +
        POSTS.length +
        " planned, " +
        out +
        " published." +
        (middle ? " The median is " + middle.toLocaleString("en-GB") + " impressions." : "")
    }),
    h("p", {
      class: "muted",
      text: "Only the topics are planned. I write each post on the day, from what happened that day."
    }),
    h("ul", { class: "posts" }, POSTS.filter(([, kind]) => type === "all" || kind === type).map(row))
  ];
}
