// Writes docs/PLAN.md, the whole plan as one page to read, from the data the site uses: npm run plan
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { goalOf, plannedDays, tasksFor } from "../site/js/plan/index.js";
import { POSTS, TYPE, postOf } from "../site/js/plan/posts.js";
import { LABS_NEEDED, STUDY, WRITEUPS } from "../site/js/plan/study.js";
import { OFF_DUTY, PLANNED_SESSIONS, THEMES } from "../site/js/plan/sessions.js";
import { FIRST } from "../site/js/plan/milestones.js";
import { DOW, START, addDays, count, dow, label, mode, nice } from "../site/js/dates.js";

const DAILY = new Set(["post", "site", "reply"]); // said once at the top instead of every day
const range = (from, to) => (from === to ? nice(from, false) : nice(from, false) + " to " + nice(to, false));

const at = ({ url, video, source, by }) => "[" + (video || source) + "](" + url + ")" + (by ? ", " + by : "");
// A job with what is inside it: its labs, its video and what I do after it
const lines = (t) => [
  "- " + t.title + (t.url ? ": " + at(t) : ""),
  ...(t.labs || []).map((lab) => "  - " + lab.no + " [" + lab.title + "](" + lab.url + ")"),
  ...(t.todo ? ["  - " + t.todo] : [])
];

export function planPage() {
  const days = plannedDays();
  const out = [
    "# What is planned so far: 1 January to 31 March 2027",
    count(days.flatMap(tasksFor).length, "job") +
      " and " +
      count(POSTS.length, "post") +
      ", written out day by day. This page comes from `npm run plan`.",
    "The list has no last day. From 1 April the weekly routine goes on by itself: study, half an hour of practice, comments, messages, applications, three posts a week and a Hack The Box machine on Saturday, until I plan the next months.",
    "I work from 3 PM and the day closes at 10 PM in Dhaka: labs first, practice out loud at 4:45 PM, everything else from 6:15 PM. In Ramadan the day turns around: messages and applications from 10 AM, labs at 2:30 PM, practice at 4:45 PM, the rest after iftar.",
    "Every day: answer the comments on my posts. Until 19 February also a post and the daily update for Career Crackerz.",
    "## Milestones, one at a time",
    FIRST.map((aim, i) => i + 1 + ". " + aim.title + (aim.day ? ", " + nice(aim.day, false) : "")).join("\n"),
    "## Study",
    "All " +
      LABS_NEEDED +
      " labs are in PortSwigger's Web Security Academy, easy ones first. " +
      WRITEUPS.length +
      " of them get a full write-up.",
    [
      "| When | What | Labs |",
      "|---|---|---|",
      ...STUDY.map(
        ([from, to, what, labs]) => "| " + range(from, to) + " | " + what + " | " + (labs.length || "") + " |"
      )
    ].join("\n"),
    "## Half an hour a day, out loud",
    PLANNED_SESSIONS.length +
      " sessions, one theme for each weekday: a video first, then the same thing in my own words.",
    [
      "| Day | Theme | What |",
      "|---|---|---|",
      ...THEMES.map(([theme, what], i) => "| " + DOW[i] + " | " + theme + " | " + what + " |")
    ].join("\n"),
    "For walks and meals, one podcast or talk a week:",
    OFF_DUTY.map((t) => "- From " + nice(t.from, false) + ": [" + t.title + "](" + t.url + "), " + t.by).join("\n")
  ];
  for (const day of days) {
    if (dow(day) === 0 || day === START) {
      const end = addDays(day, 6 - dow(day)),
        last = days[days.length - 1];
      out.push("## " + range(day, end > last ? last : end), "Objective of the week: **" + goalOf(day).title + "**");
    }
    const post = postOf(day);
    const note = { ramadan: ", Ramadan", rest: ", stand down", normal: "" }[mode(day)];
    const jobs = tasksFor(day)
      .filter((t) => !DAILY.has(t.kind))
      .flatMap(lines);
    if (post) jobs.unshift("- Post, " + TYPE[post.type].name.toLowerCase() + ": " + post.topic);
    out.push("**" + nice(day) + ", " + label(day) + note + "**", jobs.join("\n"));
  }
  return out.filter(Boolean).join("\n\n") + "\n";
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  writeFileSync(new URL("../docs/PLAN.md", import.meta.url), planPage());
  console.log("docs/PLAN.md written");
}
