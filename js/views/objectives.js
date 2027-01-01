// Where this is going: my milestones, one at a time, then nine numbers, the training plan and one objective for each week.
import { h, band, button } from "../dom.js";
import { STUDY, CPTS, LABS_NEEDED } from "../plan/study.js";
import { GOALS, goalOf } from "../plan/index.js";
import { aimsOf } from "../engine.js";
import { median } from "./dispatches.js";
import { field, newKey, remove } from "./job.js";
import { addDays, count, countdown, dayKey, nice } from "../dates.js";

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
    ["Profile viewers in three months", 573, week.viewers, 900],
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

// The one I work on stands on top, what I reached at the bottom. I set a new one here.
function milestones({ s, state, owner, act }) {
  const { open, reached } = aimsOf(state),
    full = (day) => nice(day, false) + " " + day.slice(0, 4);
  const row = (aim, i) => {
    const when = aim.at
      ? "Reached on " + full(dayKey(Date.parse(aim.at)))
      : (i ? "Next" : "Now") + (aim.day ? ", by " + full(aim.day) + ", " + countdown(s.today, aim.day) : "");
    return h(
      "li",
      { class: aim.at ? "done" : i ? null : "now" },
      h("p", { class: "topic", text: aim.title }),
      h("p", { class: "muted", text: when }),
      owner
        ? h(
            "div",
            { class: "row" },
            button(aim.at ? "Undo" : "Reached it", () => act({ op: aim.at ? "undo" : "done", id: aim.id }), "small"),
            aim.own ? remove(aim, act) : null
          )
        : null
    );
  };
  const set = (e) => {
    e.preventDefault();
    const [title, day] = [...e.target.elements].map((el) => el.value);
    if (title.trim()) act({ op: "aim", key: newKey("aim"), title, day: day || null });
  };
  return band(
    "Milestones",
    h("p", {
      class: "muted",
      text:
        "One at a time. When I reach it, the next one moves up. " +
        (reached.length ? count(reached.length, "milestone") + " reached so far." : "None reached yet.")
    }),
    [
      owner
        ? h(
            "form",
            { class: "fields", onsubmit: set },
            field("Set a milestone", {
              id: "aim",
              class: "wide",
              maxlength: 100,
              required: true,
              placeholder: "Everyone can read it"
            }),
            field("By, if it has a date", { id: "aim-day", type: "date", min: s.today }),
            h("button", { class: "btn small", text: "Set it" })
          )
        : null,
      h("ol", { class: "milestones" }, open.map(row), reached.map(row))
    ]
  );
}

export function view(ctx) {
  const { s, state, owner, act } = ctx;
  const aim = ([what, start, now, target]) => {
    const value = now ?? start,
      part = Math.max(0, Math.min(1, (value - start) / (target - start || 1)));
    return h(
      "li",
      null,
      h("h3", { text: what }),
      h("p", { class: "value" }, h("b", { text: value }), h("small", { text: "of " + target })),
      h("div", { class: "bar" }, h("i", { style: { width: Math.round(part * 100) + "%" } })),
      h("p", {
        class: "muted",
        text: now === null || now === undefined ? "Where I start. No new count yet." : "I started at " + start + "."
      })
    );
  };
  const goal = (saturday) => {
    const g = goalOf(saturday),
      done = state.done[g.id],
      now = s.today <= saturday && addDays(saturday, -6) <= s.today;
    return h(
      "li",
      { class: done ? "done" : now ? "now" : null },
      h("p", { class: "muted" }, nice(g.day, false), done ? ", reached" : s.today > g.day ? ", not reached" : ""),
      h("p", { class: "topic", text: g.title }),
      owner && addDays(saturday, -6) <= s.today
        ? h("button", {
            type: "button",
            class: "undo",
            text: done ? "Undo" : "Reached it",
            "aria-label": (done ? "Undo: " : "Reached it: ") + g.title,
            onclick: () => act({ op: done ? "undo" : "done", id: g.id })
          })
        : null
    );
  };
  return [
    h(
      "div",
      { class: "head" },
      h("h1", { text: "Objectives" }),
      h("p", {
        class: "lead",
        text: "One mission: a full-time penetration testing role. I go for it one milestone at a time. When I get there the list goes on, with the next one."
      })
    ),
    milestones(ctx),
    h(
      "section",
      null,
      h("h2", { text: "Nine numbers by 31 March" }),
      h("ul", { class: "aims" }, targets(s, state).map(aim))
    ),
    band(
      "BSCP first, then CPTS",
      [
        h("p", { class: "value" }, h("b", { text: s.labs }), h("small", { text: "of " + LABS_NEEDED + " labs" })),
        h(
          "div",
          { class: "bar" },
          h("i", { style: { width: Math.min(100, Math.round((s.labs / LABS_NEEDED) * 100)) + "%" } })
        )
      ],
      [
        h("p", {
          text:
            "Burp Suite Certified Practitioner is web and API testing, the work I already do. Its " +
            LABS_NEEDED +
            " labs fit into eleven weeks, and each one gives me something to write about."
        }),
        h("p", {
          text: "Hack The Box CPTS covers more ground and takes about 340 hours, so it starts on 26 March. Until then four Hack The Box machines keep that side warm."
        }),
        h("p", { text: "D-Day is 25 March. If I don't pass a practice exam first, the date moves." })
      ],
      "prose"
    ),
    band(
      "Training, week by week",
      null,
      h(
        "ol",
        { class: "study" },
        STUDY.map(([from, to, topic]) =>
          h(
            "li",
            { class: s.today > to ? "past" : s.today >= from ? "now" : null },
            h("span", { class: "muted", text: range(from, to) }),
            h("span", { class: "topic", text: topic })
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
