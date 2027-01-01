// Where this is going: my milestones, one at a time, then nine numbers, the whole training plan and one objective a week.
import { h, band, button, link } from "../dom.js";
import { STUDY, CPTS, LABS_NEEDED, WRITEUPS } from "../plan/study.js";
import { OFF_DUTY, PLANNED_SESSIONS, THEMES } from "../plan/sessions.js";
import { GOALS, goalOf } from "../plan/index.js";
import { aimsOf } from "../engine.js";
import { median } from "./dispatches.js";
import { field, labList, newKey, remove } from "./job.js";
import { DOW, addDays, count, countdown, dayKey, dow, nice } from "../dates.js";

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
    ["Comments I write in a week", 13, week.comments, 33],
    ["Median impressions of a post", 268, median(posts.map((p) => p.imp)), 600],
    ["Profile views per 1,000 impressions", 4.1, reach ? Math.round((sum("views") / reach) * 10000) / 10 : null, 8],
    ["Applications sent", 3, 3 + (k.apply || 0), 40],
    ["Messages sent", 0, (k.dm || 0) + (k.recruiter || 0) + (k.follow || 0), 60],
    ["Web security labs solved", 0, s.labs, LABS_NEEDED]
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

// Every lab on the way to the exam: one row for each topic, one square for each lab. A row opens to the names.
const open = new Set(); // the page is drawn again after every tick
const keepOpen = (name) => (e) => (e.target.open ? open.add(name) : open.delete(name));
const fold = (name, summary, ...content) =>
  h("details", { open: open.has(name), ontoggle: keepOpen(name) }, h("summary", null, summary), content);

function training(ctx) {
  const { s, state, owner } = ctx;
  const look = (from, to) => (s.today > to ? "past" : s.today >= from ? "now" : null);
  const row = ([from, to, what, labs]) => {
    const words = [h("span", { class: "muted", text: range(from, to) }), h("span", { class: "topic", text: what })];
    if (!labs.length) return h("li", { class: look(from, to) }, h("div", { class: "line" }, words));
    const done = labs.filter((lab) => state.done[lab.id]).length;
    return h(
      "li",
      { class: look(from, to) },
      fold(
        what,
        [
          words,
          h(
            "span",
            { class: "squares", "aria-hidden": "true" },
            labs.map((lab) => h("i", { class: state.done[lab.id] ? "on" : null }))
          ),
          h("span", { class: "sum", text: done + " of " + labs.length })
        ],
        labList(labs, ctx, owner)
      )
    );
  };
  return h(
    "section",
    { id: "training" },
    h(
      "div",
      { class: "title" },
      h("h2", { text: "All " + LABS_NEEDED + " labs, topic by topic" }),
      h("p", {
        class: "muted",
        text: "PortSwigger's whole Web Security Academy up to the level of the exam, easy labs first. One square is one lab. Open a topic for the names, and for a link to each lab."
      })
    ),
    h("ol", { class: "study" }, STUDY.map(row)),
    fold(
      "write-ups",
      "The " + WRITEUPS.length + " labs I write up in full",
      h(
        "ol",
        { class: "listed" },
        WRITEUPS.map(({ day, lab }) =>
          h(
            "li",
            { class: state.done[day + ":writeup"] ? "done" : null },
            h("span", { class: "muted", text: nice(day, false) }),
            h("p", null, link(lab.url, lab.title), h("span", { class: "muted", text: ", " + lab.topic }))
          )
        )
      )
    )
  );
}

// Speaking, interviews, selling: half an hour a day.
function practice({ s, state }) {
  const week = OFF_DUTY.filter(({ from }) => from <= s.today).pop();
  return h(
    "section",
    { id: "practice" },
    h(
      "div",
      { class: "title" },
      h("h2", { text: "Half an hour a day, out loud" }),
      h("p", {
        class: "muted",
        text: "A bug only helps a client when I can explain it. So every day at 4:45 PM I watch one video, then say the same thing in my own words and record it."
      })
    ),
    h(
      "table",
      { class: "words" },
      h(
        "tbody",
        null,
        [...THEMES.keys()].map((i) =>
          h(
            "tr",
            { class: dow(s.today) === i ? "now" : null },
            h("th", { scope: "row", text: DOW[i] }),
            h("td", null, h("b", { text: THEMES[i][0] }), " " + THEMES[i][1] + ".")
          )
        )
      )
    ),
    fold(
      "sessions",
      "All " + PLANNED_SESSIONS.length + " sessions up to 31 March, with their videos",
      h(
        "ol",
        { class: "listed" },
        PLANNED_SESSIONS.map((t) =>
          h(
            "li",
            { class: state.done[t.day + ":session"] ? "done" : t.day === s.today ? "now" : null },
            h("span", { class: "muted", text: nice(t.day, false) }),
            h(
              "p",
              null,
              h("b", { text: t.title }),
              t.url ? h("span", null, link(t.url, t.video), ", " + t.by) : null,
              h("span", { class: "muted", text: t.todo })
            )
          )
        )
      )
    ),
    fold(
      "off duty",
      "Off duty: one podcast or talk a week",
      h(
        "ol",
        { class: "listed" },
        OFF_DUTY.map((t) =>
          h(
            "li",
            { class: t === week ? "now" : null },
            h("span", { class: "muted", text: "From " + nice(t.from, false) }),
            h("p", null, link(t.url, t.title), ", " + t.by)
          )
        )
      )
    )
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
          text: "Burp Suite Certified Practitioner is web and API testing, the work I already do. Two vulnerable apps, three stages each, four hours. I want to pass it the first time."
        }),
        h("p", {
          text: "Before it come 239 labs, 45 mystery labs where the name and the topic are hidden, and two practice exams. 21 labs get a full write-up."
        }),
        h("p", {
          text: "D-Day is 25 March if three things are true by then: every lab is done, I solved eight of the last ten mystery labs without the solution, and I passed a practice exam inside two hours. If one is missing, the date moves."
        }),
        h("p", {
          text: "Hack The Box CPTS covers more ground and takes about 340 hours. It starts the day after."
        })
      ],
      "prose"
    ),
    training(ctx),
    practice(ctx),
    h(
      "section",
      null,
      h("h2", { text: "One objective a week" }),
      h("ol", { class: "goals" }, Object.keys(GOALS).map(goal))
    ),
    h(
      "section",
      null,
      fold(
        "cpts",
        "The 28 CPTS modules, from 26 March",
        h(
          "ol",
          { class: "modules" },
          CPTS.map((name) => h("li", { text: name }))
        )
      )
    )
  ];
}
