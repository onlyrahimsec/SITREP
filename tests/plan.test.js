import test from "node:test";
import assert from "node:assert/strict";
import { allDays, tasksFor, goalOf, GOALS } from "../site/js/plan/index.js";
import { POSTS, TYPE } from "../site/js/plan/posts.js";
import { STUDY, CPTS } from "../site/js/plan/study.js";
import { EXAM, addDays, challengeDay, dow, mode } from "../site/js/dates.js";

test("the plan covers 90 days, and every day until Day 90 has a post", () => {
  const days = allDays();
  assert.equal(days.length, 90);
  assert.equal(challengeDay("2027-01-01"), 41);
  assert.equal(challengeDay("2027-02-19"), 90);
  for (const day of days) {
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
  const days = allDays();
  for (const [day, type, topic] of POSTS) assert.ok(TYPE[type] && days.includes(day) && topic.length < 60, day);
  assert.equal(new Set(POSTS.map(([day]) => day)).size, POSTS.length);
});

test("the study plan has no gap except Eid", () => {
  for (const day of allDays()) {
    const rows = STUDY.filter(([from, to]) => day >= from && day <= to);
    assert.equal(rows.length, mode(day) === "rest" ? 0 : 1, day);
  }
  assert.equal(CPTS.length, 28);
});

test("a normal day stays under four hours, a Ramadan day under two hours forty", () => {
  for (const day of allDays()) {
    const minutes = tasksFor(day).reduce((sum, t) => sum + t.min, 0);
    if (day !== EXAM) assert.ok(minutes <= (mode(day) === "ramadan" ? 160 : 240), day + ": " + minutes);
  }
});

test("every week has one goal, due on its Saturday", () => {
  for (const saturday of Object.keys(GOALS)) assert.equal(dow(saturday), 6);
  for (const day of allDays()) assert.equal(goalOf(day).id, "goal:" + addDays(day, 6 - dow(day)));
});
