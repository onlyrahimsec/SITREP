// Where this is going: nine objectives, the training plan and one objective for each week.
import { h } from "../dom.js";
import { STUDY, CPTS, LABS_NEEDED } from "../plan/study.js";
import { GOALS, goalOf } from "../plan/index.js";
import { median } from "./dispatches.js";
import { addDays, nice } from "../dates.js";

// [what, start, now, target]
export function targets(s, state) {
  const k = s.kinds,
    posts = Object.values(state.posts),
    sum = (key) => posts.reduce((a, p) => a + (p[key] || 0), 0);
  const week =
      Object.keys(state.metrics)
        .sort()
        .map((day) => state.metrics[day])
        .pop() || {},
    reach = sum("imp");
  return [
    ["LinkedIn search appearances in a week", 216, week.search, 400],
    ["Of those, for Penetration Tester", 7, week.pentester, 20],
    ["Profile viewers in 90 days", 573, week.viewers, 900],
    ["Comments I write in a week", 13, week.comments, 35],
    ["Median impressions of a post", 268, median(posts.map((p) => p.imp)), 600],
    ["Profile views per 1,000 impressions", 4.1, reach ? Math.round((sum("views") / reach) * 10000) / 10 : null, 8],
    ["Applications sent", 3, 3 + (k.apply || 0), 40],
    ["Messages sent", 0, (k.dm || 0) + (k.recruiter || 0) + (k.follow || 0), 60],
    ["Web security labs solved", state.labs.base || 0, s.labs, LABS_NEEDED]
  ];
}

const range = (from, to) =>
  from === to
    ? nice(from, false)
    : from.slice(5, 7) === to.slice(5, 7)
      ? Number(from.slice(8)) + " to " + nice(to, false)
      : nice(from, false) + " to " + nice(to, false);

export function view({ s, state }) {
  const row = ([what, start, now, target]) => {
    const value = now ?? start,
      part = Math.max(0, Math.min(1, (value - start) / (target - start || 1)));
    return h(
      "tr",
      null,
      h("th", { scope: "row", text: what }),
      h("td", { text: start }),
      h("td", { class: "now", text: now ?? "not yet" }),
      h("td", { text: target }),
      h("td", null, h("div", { class: "bar" }, h("i", { style: { width: Math.round(part * 100) + "%" } })))
    );
  };
  const goal = (saturday) => {
    const g = goalOf(saturday),
      done = state.done[g.id],
      now = s.today <= saturday && addDays(saturday, -6) <= s.today;
    return h(
      "li",
      { class: done ? "done" : now ? "now" : null },
      h("span", { class: "muted", text: nice(g.day, false) }),
      h("b", { text: g.title }),
      h("span", { class: "muted", text: done ? "Reached" : s.today > g.day ? "Not reached" : "" })
    );
  };
  return [
    h("div", { class: "head" }, h("h1", { text: "Objectives" })),
    h("p", { class: "lead", text: "One mission: a full-time penetration testing role. Everything here serves it." }),
    h(
      "section",
      null,
      h("h2", { text: "Nine objectives for 31 March" }),
      h(
        "table",
        null,
        h(
          "thead",
          null,
          h(
            "tr",
            null,
            ["", "Start", "Now", "Target", ""].map((x) => h("th", { scope: "col", text: x }))
          )
        ),
        h("tbody", null, targets(s, state).map(row))
      )
    ),
    h(
      "div",
      { class: "two" },
      h(
        "section",
        null,
        h("h2", { text: "BSCP first, then CPTS" }),
        h("p", {
          text:
            "Burp Suite Certified Practitioner is web and API testing, the work I already do. Its " +
            LABS_NEEDED +
            " labs fit into eleven weeks, and each one gives me something to write about."
        }),
        h("p", {
          text: "Hack The Box CPTS covers more ground and takes about 340 hours, so it starts on 26 March. Until then four Hack The Box machines keep that side warm."
        }),
        h("p", { text: "D-Day is 25 March. If I don't pass a practice exam first, the date moves." }),
        h("p", { class: "big", text: s.labs + " of " + LABS_NEEDED + " labs" }),
        h(
          "div",
          { class: "bar" },
          h("i", { style: { width: Math.min(100, Math.round((s.labs / LABS_NEEDED) * 100)) + "%" } })
        )
      ),
      h(
        "section",
        null,
        h("h2", { text: "Training, week by week" }),
        h(
          "ol",
          { class: "study" },
          STUDY.map(([from, to, topic]) =>
            h(
              "li",
              { class: s.today > to ? "past" : s.today >= from ? "now" : null },
              h("span", { class: "muted", text: range(from, to) }),
              h("b", { text: topic })
            )
          )
        )
      )
    ),
    h(
      "section",
      null,
      h("h2", { text: "One objective a week" }),
      h("ol", { class: "goals" }, Object.keys(GOALS).map(goal))
    ),
    h(
      "section",
      null,
      h(
        "details",
        null,
        h("summary", { text: "The 28 CPTS modules, from 26 March" }),
        h(
          "ol",
          { class: "modules" },
          CPTS.map((name) => h("li", { text: name }))
        )
      )
    )
  ];
}
