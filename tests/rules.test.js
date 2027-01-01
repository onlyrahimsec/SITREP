import test from "node:test";
import assert from "node:assert/strict";
import { score, canGoLight, levelAt, listOf, EMPTY, LEVELS, LIGHT } from "../site/js/engine.js";
import { apply } from "../site/js/ops.js";
import { tasksFor } from "../site/js/plan/index.js";
import { START } from "../site/js/dates.js";
import { doneOn, range, time } from "./helpers.js";

test("a full week gives a streak of seven and a shield, and the shield saves one missed day", () => {
  const record = doneOn(range(7));
  let s = score(record, time("2027-01-07T21:00:00"));
  assert.deepEqual([s.streak, s.shields, s.penalty], [7, 1, 0]);
  s = score(record, time("2027-01-08T23:00:00"));
  assert.deepEqual([s.streak, s.shields, s.days["2027-01-08"].shield], [7, 0, true]);
  s = score(record, time("2027-01-09T23:00:00"));
  assert.deepEqual([s.streak, s.best], [0, 7]);
});

test("after 10 PM a job gives half its points, costs a penalty and does not count for the streak", () => {
  const now = time("2027-01-01T22:30:00");
  const onTime = score(doneOn([START], "21:59:00"), now),
    late = score(doneOn([START], "22:20:00"), now);
  assert.deepEqual([onTime.penalty, onTime.streak], [0, 1]);
  assert.equal(
    late.xp,
    tasksFor(START).reduce((sum, t) => sum + Math.round(t.xp / 2), 0)
  );
  assert.ok(late.penalty > 0);
  assert.equal(late.streak, 0);
});

test("a missed job comes back for three days, a comment for one, and then it is gone", () => {
  const record = { ...EMPTY, started: START };
  const back = (at) =>
    score(record, time(at))
      .overdue.filter((t) => t.day === START)
      .map((t) => t.kind);
  assert.deepEqual(back("2027-01-02T10:00:00"), ["study", "session", "post", "site", "comment", "reply"]);
  assert.deepEqual(back("2027-01-03T10:00:00"), ["study", "post"]);
  assert.deepEqual(back("2027-01-04T23:00:00"), []);
  assert.ok(score(record, time("2027-01-05T10:00:00")).lost.some((t) => t.day === START));
});

test("the count, the streak and the levels go on after the planned months", () => {
  const days = range(200),
    s = score(doneOn(days), time("2027-07-19T21:00:00"));
  assert.equal(days[199], "2027-07-19");
  assert.equal(Object.keys(s.days).length, 200);
  assert.equal(s.streak, 200 - 6); // both Eids are days off
  assert.ok(s.toNext > 0 && s.levelName.startsWith("Prestige"));
  assert.deepEqual(levelAt(LEVELS.length), [LEVELS[LEVELS.length - 1][0] + 2500, "Prestige 1"]);
});

test("nothing counts before the first day", () => {
  assert.equal(score(EMPTY, time("2027-01-09T10:00:00")).penalty, 0);
  assert.equal(score({ ...EMPTY, started: "2027-01-09" }, time("2027-01-09T10:00:00")).overdue.length, 0);
});

test("Eid neither helps nor breaks the streak, and its nights cost nothing", () => {
  const record = doneOn(range(7, "2027-03-04"));
  assert.equal(score(record, time("2027-03-10T21:00:00")).streak, 7);
  assert.equal(score(record, time("2027-03-13T23:30:00")).streak, 7);
  const missed = { ...EMPTY, started: "2027-03-10" };
  assert.equal(score(missed, time("2027-03-11T10:00:00")).penalty, score(missed, time("2027-03-14T10:00:00")).penalty);
});

test("a light day has three small jobs, keeps the streak, and comes once in seven days", () => {
  const now = time("2027-01-05T18:00:00");
  let record = apply({ ...EMPTY, started: START }, { op: "light" }, now).state;
  for (const t of LIGHT("2027-01-05")) record = apply(record, { op: "done", id: t.id }, now).state;
  assert.ok(score(record, now).days["2027-01-05"].ok);
  assert.throws(() => apply(record, { op: "light" }, time("2027-01-10T10:00:00")));
  assert.ok(canGoLight(record, "2027-01-12"));
});

test("light duty can be taken back until its first job is done", () => {
  const now = time("2027-01-05T18:00:00"),
    start = { ...EMPTY, started: START };
  const light = apply(start, { op: "light" }, now).state,
    back = apply(light, { op: "full" }, now);
  assert.deepEqual(back.state, start);
  assert.equal(back.message, "Day 5: Back to the full list");
  assert.ok(canGoLight(back.state, "2027-01-05"));
  const worked = apply(light, { op: "done", id: "2027-01-05:lpost" }, now).state;
  assert.throws(() => apply(worked, { op: "full" }, now));
  assert.throws(() => apply(start, { op: "full" }, now));
});

test("work finished before a day goes light keeps its points", () => {
  const now = time("2027-01-05T18:00:00");
  const record = apply({ ...EMPTY, started: "2027-01-05" }, { op: "done", id: "2027-01-05:post" }, now).state;
  const light = apply(record, { op: "light" }, now).state;
  assert.equal(score(light, now).xp, score(record, now).xp);
  assert.deepEqual(
    listOf(light, "2027-01-05").map((t) => t.kind),
    ["post", "lcomment", "lstudy"]
  );
});
