import test from "node:test";
import assert from "node:assert/strict";
import { plannedDays, tasksFor, goalOf, GOALS } from "../site/js/plan/index.js";
import { POSTS, TYPE, postOf } from "../site/js/plan/posts.js";
import { STUDY, CPTS } from "../site/js/plan/study.js";
import { EXAM, PLANNED, addDays, challengeDay, dayNo, daysOf, dow, label, mode } from "../site/js/dates.js";

test("the count starts on 1 January and has no end, and Career Crackerz keeps its own", () => {
  assert.equal(label("2027-01-01"), "Day 1");
  assert.equal(label("2027-04-10"), "Day 100");
  assert.equal(label("2030-01-01"), "Day 1097");
  assert.equal(dayNo("2026-12-31"), 0);
  assert.equal(challengeDay("2027-01-01"), 41);
  assert.equal(challengeDay("2027-02-19"), 90);
  assert.equal(challengeDay("2027-02-20"), 0);
});

test("the list goes on after the planned days: work every day, three posts a week, a machine on Saturday", () => {
  const week = daysOf(addDays(PLANNED, 4), addDays(PLANNED, 10)); // a Sunday to a Saturday
  assert.equal(dow(week[0]), 0);
  assert.equal(week.filter(postOf).length, 3);
  assert.ok(tasksFor(week[6]).some((t) => t.title === "One Hack The Box machine"));
  for (const day of daysOf(addDays(PLANNED, 1), "2029-12-31")) {
    const kinds = tasksFor(day).map((t) => t.kind);
    if (mode(day) === "rest") continue;
    assert.ok(kinds.includes("study") && kinds.includes("comment"), day);
    assert.equal(new Set(kinds).size, kinds.length, day);
  }
  assert.deepEqual(tasksFor("2027-05-17"), []); // Eid
  assert.deepEqual(tasksFor("2026-12-31"), []);
});

test("every planned day has jobs, and a post until Career Crackerz ends", () => {
  for (const day of plannedDays()) {
    const jobs = tasksFor(day);
    assert.ok(jobs.length || mode(day) === "rest", day);
    assert.equal(new Set(jobs.map((t) => t.id)).size, jobs.length, day);
    if (challengeDay(day))
      assert.ok(
        jobs.some((t) => t.kind === "post"),
        day
      );
  }
});

test("posts have a known type, a day in the plan and a short topic", () => {
  const days = plannedDays();
  for (const [day, type, topic] of POSTS) assert.ok(TYPE[type] && days.includes(day) && topic.length < 60, day);
  assert.equal(new Set(POSTS.map(([day]) => day)).size, POSTS.length);
});

test("the study plan has no gap except Eid", () => {
  for (const day of plannedDays()) {
    const rows = STUDY.filter(([from, to]) => day >= from && day <= to);
    assert.equal(rows.length, mode(day) === "rest" ? 0 : 1, day);
  }
  assert.equal(CPTS.length, 28);
});

test("a normal day stays under four hours, a Ramadan day under two hours forty", () => {
  for (const day of daysOf("2027-01-01", "2027-12-31")) {
    const minutes = tasksFor(day).reduce((sum, t) => sum + t.min, 0);
    if (day !== EXAM) assert.ok(minutes <= (mode(day) === "ramadan" ? 160 : 240), day + ": " + minutes);
  }
});

test("every week has one goal, due on its Saturday", () => {
  for (const saturday of Object.keys(GOALS)) assert.equal(dow(saturday), 6);
  for (const day of plannedDays()) assert.equal(goalOf(day).id, "goal:" + addDays(day, 6 - dow(day)));
});
