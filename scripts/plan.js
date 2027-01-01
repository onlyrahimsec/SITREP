// Writes docs/PLAN.md, the whole plan as one page to read, from the data the site uses: npm run plan
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { goalOf, plannedDays, tasksFor } from "../site/js/plan/index.js";
import { POSTS, TYPE, postOf } from "../site/js/plan/posts.js";
import { STUDY } from "../site/js/plan/study.js";
import { FIRST } from "../site/js/plan/milestones.js";
import { START, addDays, count, dow, label, mode, nice } from "../site/js/dates.js";

const DAILY = new Set(["post", "site", "reply"]); // said once at the top instead of every day
const range = (from, to) => (from === to ? nice(from, false) : nice(from, false) + " to " + nice(to, false));

export function planPage() {
  const days = plannedDays();
  const out = [
    "# What is planned so far: 1 January to 31 March 2027",
    count(days.flatMap(tasksFor).length, "job") +
      " and " +
      count(POSTS.length, "post") +
      ", written out day by day. This page comes from `npm run plan`.",
    "The list has no last day. From 1 April the weekly routine goes on by itself: study, comments, messages, applications, three posts a week and a Hack The Box machine on Saturday, until I plan the next months.",
    "Every day: answer the comments on my posts. Until 19 February also a post and the daily update for Career Crackerz. The day closes at 10 PM in Dhaka.",
    "## Milestones, one at a time",
    FIRST.map((aim, i) => i + 1 + ". " + aim.title + (aim.day ? ", " + nice(aim.day, false) : "")).join("\n"),
    "## Study",
    [
      "| When | What | Labs a day |",
      "|---|---|---|",
      ...STUDY.map(([from, to, topic, labs]) => "| " + range(from, to) + " | " + topic + " | " + (labs || "") + " |")
    ].join("\n")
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
      .map((t) => "- " + t.title);
    if (post) jobs.unshift("- Post, " + TYPE[post.type].name.toLowerCase() + ": " + post.topic);
    out.push("**" + nice(day) + ", " + label(day) + note + "**", jobs.join("\n"));
  }
  return out.filter(Boolean).join("\n\n") + "\n";
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  writeFileSync(new URL("../docs/PLAN.md", import.meta.url), planPage());
  console.log("docs/PLAN.md written");
}
