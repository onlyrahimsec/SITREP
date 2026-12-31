import test from "node:test";
import assert from "node:assert/strict";
import { apply, postLink } from "../site/js/ops.js";
import { score, EMPTY } from "../site/js/engine.js";
import { compose, due, logOf } from "../site/js/remind.js";
import { tasksFor } from "../site/js/plan/index.js";
import { START } from "../site/js/dates.js";
import { doneOn, time } from "./helpers.js";

const now = time("2027-01-05T18:00:00");
const run = (...ops) => ops.reduce((r, op) => apply(r.state, op, now), { state: { ...EMPTY, started: START } });

test("counters, labs, own jobs and undo", () => {
  const four = run({ op: "count", id: "2027-01-05:comment", n: 4 });
  assert.ok(!four.state.done["2027-01-05:comment"]);
  assert.equal(four.message, "Day 45: Comment on 5 posts, 4 of 5");
  assert.ok(run({ op: "count", id: "2027-01-05:comment", n: 5 }).state.done["2027-01-05:comment"]);

  const study = { op: "done", id: "2027-01-05:study" };
  assert.equal(score(run(study).state, now).labs, 3);
  assert.equal(score(run(study, { op: "labs", id: study.id, n: 5 }).state, now).labs, 5);
  assert.equal(score(run(study, { op: "undo", id: study.id }).state, now).labs, 0);

  const own = { op: "own", key: "own-abcd1234", day: "2027-01-06", title: " Read\none paper " };
  assert.equal(run(own).state.own[0].title, "Read one paper");
  assert.equal(run(own, { op: "drop", id: own.key }).state.own.length, 0);
});

test("a commit message says what was done, never with whom", () => {
  assert.equal(run({ op: "done", id: "2027-01-05:post" }).message, "Day 45: Post, Following up on an application");
  assert.equal(run({ op: "done", id: "2027-01-04:recruiter" }).message, "Day 44: Message one recruiter");
  assert.equal(
    run({ op: "done", id: "goal:2027-01-09" }).message,
    "Weekly objective reached: List 30 people worth learning from"
  );
});

test("bad input is refused", () => {
  const bad = [
    { op: "wipe" },
    { op: "done", id: "2027-01-09:post" },
    { op: "done", id: "__proto__" },
    { op: "base", n: -1 },
    { op: "labs", id: "2027-01-05:post", n: 2 },
    null
  ];
  for (const op of bad) assert.throws(() => run(op), JSON.stringify(op));
});

test("only a LinkedIn address can be linked, and its tracking part is dropped", () => {
  assert.equal(
    postLink("https://www.linkedin.com/posts/rahimsec_a-activity-728-xY?utm_source=share&rcm=1"),
    "https://www.linkedin.com/posts/rahimsec_a-activity-728-xY"
  );
  assert.equal(
    postLink("https://www.linkedin.com/feed/update/urn:li:activity:728/"),
    "https://www.linkedin.com/feed/update/urn:li:activity:728/"
  );
  for (const url of [
    "javascript:alert(1)",
    "http://www.linkedin.com/posts/a-b-c",
    "https://linkedin.com.evil.example/posts/abc",
    "https://www.linkedin.com/posts/<script>"
  ])
    assert.equal(postLink(url), null, url);
});

test("reminders are due three times a day, never on Eid, and name what is open", () => {
  assert.equal(due(time("2027-01-05T09:04:00")), "morning");
  assert.equal(due(time("2027-01-05T19:00:00")), "evening");
  assert.equal(due(time("2027-01-05T19:21:00")), null);
  assert.equal(due(time("2027-02-15T21:03:00")), "last");
  assert.equal(due(time("2027-01-05T15:00:00")), null);
  assert.equal(due(time("2027-03-11T09:00:00")), null);

  const jobs = tasksFor("2027-01-05"),
    some = run(...jobs.slice(0, 2).map((t) => ({ op: "done", id: t.id }))).state;
  const text = compose("evening", { ...some, started: "2027-01-05" }, time("2027-01-05T19:00:00"));
  assert.match(text, /^3 hours left, 2 of 9 done/);
  assert.ok(text.includes(jobs[8].title) && !text.includes(jobs[0].title));
  assert.equal(compose("last", doneOn(["2027-01-05"]), time("2027-01-05T21:30:00")), "");
});

test("the log of a day holds what was done by 10 PM, and an empty day has none", () => {
  const record = doneOn([START]);
  record.done["2027-01-01:reply"].at = new Date(time("2027-01-01T22:40:00")).toISOString();
  const log = logOf(record, START);
  assert.match(log, /^# SITREP 041, Friday, 1 January 2027, Day 41 of 90\n\n4 of 5 jobs done by 10 PM/);
  assert.match(log, /- \[ \] Answer the comments/);
  assert.equal(logOf({ ...EMPTY, started: START }, START), "");
});
