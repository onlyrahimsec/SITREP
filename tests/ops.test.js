import test from "node:test";
import assert from "node:assert/strict";
import { apply, postLink } from "../site/js/ops.js";
import { aimsOf, score, EMPTY } from "../site/js/engine.js";
import { compose, due, logOf } from "../site/js/remind.js";
import { tasksFor } from "../site/js/plan/index.js";
import { START } from "../site/js/dates.js";
import { doneOn, time } from "./helpers.js";

const now = time("2027-01-05T18:00:00");
const run = (...ops) => ops.reduce((r, op) => apply(r.state, op, now), { state: { ...EMPTY, started: START } });

test("counters, own jobs and undo", () => {
  const four = run({ op: "count", id: "2027-01-05:comment", n: 4 });
  assert.ok(!four.state.done["2027-01-05:comment"]);
  assert.equal(four.message, "Day 5: Comment on 5 posts, 4 of 5");
  assert.ok(run({ op: "count", id: "2027-01-05:comment", n: 5 }).state.done["2027-01-05:comment"]);

  const own = { op: "own", key: "own-abcd1234", day: "2027-01-06", title: " Read\none paper " };
  assert.equal(run(own).state.own[0].title, "Read one paper");
  assert.equal(run(own, { op: "drop", id: own.key }).state.own.length, 0);
});

test("every lab has its own tick, and the last one closes the study of the day", () => {
  const study = "2027-01-05:study", // labs 21 to 23
    tick = (...labs) => labs.map((no) => ({ op: "done", id: "lab:" + no })),
    labs = (state) => score(state, now).labs;
  const two = run(...tick(21, 23));
  assert.equal(two.message, "Day 5: Lab 23, Offline password cracking");
  assert.deepEqual([labs(two.state), Boolean(two.state.done[study])], [2, false]);

  const all = run(...tick(21, 23, 22)).state;
  assert.deepEqual([labs(all), Boolean(all.done[study])], [3, true]);
  const later = (op) => apply(all, op, now + 6e4).state;
  assert.equal(later({ op: "undo", id: study }).done[study], undefined);

  // the job ticked on its own means all three, and one of them can be taken out again
  const whole = run({ op: "done", id: study }).state;
  assert.equal(labs(whole), 3);
  const less = apply(whole, { op: "undo", id: "lab:22" }, now).state;
  assert.deepEqual([labs(less), Boolean(less.done[study])], [2, true]);
  assert.equal(labs(apply(whole, { op: "undo", id: study }, now).state), 0);

  // two labs, then the job: the third stays open, and opening the job again keeps the two
  const some = apply(two.state, { op: "done", id: study }, now + 6e4).state;
  assert.equal(labs(some), 2);
  assert.equal(labs(apply(some, { op: "undo", id: study }, now + 12e4).state), 2);
  // the last lab taken back opens the job
  const last = apply(two.state, { op: "done", id: "lab:22" }, now + 6e4).state;
  assert.ok(last.done[study]);
  assert.equal(apply(last, { op: "undo", id: "lab:22" }, now + 12e4).state.done[study], undefined);

  for (const id of ["lab:24", "lab:0", "lab:240", "lab:1e1"]) assert.throws(() => run({ op: "done", id }), id); // 24 is tomorrow
});

test("a commit message says what was done, never with whom", () => {
  assert.equal(run({ op: "done", id: "2027-01-05:post" }).message, "Day 5: Post, Following up on an application");
  assert.equal(run({ op: "done", id: "2027-01-04:recruiter" }).message, "Day 4: Message one recruiter");
  assert.equal(
    run({ op: "done", id: "goal:2027-01-09" }).message,
    "Weekly objective reached: List 30 people worth learning from"
  );
});

test("a job can be planned for a later day, also after the planned months", () => {
  const own = { op: "own", key: "own-abcd1234", day: "2027-06-15", title: "Renew my passport photo" };
  assert.equal(run(own).message, "Day 166: Add a job, Renew my passport photo");
  assert.throws(() => run({ ...own, day: "2027-01-04" })); // the past stays as it was
  assert.throws(() => run({ ...own, day: "2029-01-01" }));
});

test("milestones: I set one, the nearest date comes first, and a reached one makes room for the next", () => {
  const labs = { op: "aim", key: "aim-abcd1234", title: " Solve\n20 labs ", day: "2027-01-12" },
    idea = { op: "aim", key: "aim-zzzz9999", title: "Speak at a meetup", day: null };
  const two = run(labs, idea);
  assert.equal(run(labs).message, "New milestone: Solve 20 labs, by 12 January 2027");
  assert.equal(two.message, "New milestone: Speak at a meetup");
  assert.deepEqual(
    aimsOf(two.state).open.map((aim) => aim.id),
    ["aim-abcd1234", "aim:bscp", "aim-zzzz9999", "aim:cpts", "aim:role"]
  );

  const done = run(labs, { op: "done", id: labs.key });
  assert.equal(done.message, "Milestone reached: Solve 20 labs");
  assert.equal(aimsOf(done.state).now.id, "aim:bscp");
  assert.equal(aimsOf(done.state).reached[0].id, labs.key);
  assert.equal(score(done.state, now).xp - score(run(labs).state, now).xp, 200);
  const back = run(labs, { op: "done", id: labs.key }, { op: "undo", id: labs.key });
  assert.equal(back.message, "Milestone reopened: Solve 20 labs");
  assert.equal(aimsOf(back.state).now.id, labs.key);

  assert.equal(run(labs, { op: "drop", id: labs.key }).message, "Milestone removed: Solve 20 labs");
  assert.equal(run({ op: "done", id: "aim:bscp" }).message, "Milestone reached: Pass the BSCP exam"); // before its day
  for (const op of [
    { op: "drop", id: "aim:bscp" },
    { op: "done", id: "aim-nobody00" },
    { ...labs, title: " " },
    { ...labs, day: "2027-01-04" },
    { ...labs, day: "soon" },
    { ...labs, key: "aim:bscp" }
  ])
    assert.throws(() => run(op), JSON.stringify(op));
});

test("bad input is refused", () => {
  const bad = [
    { op: "wipe" },
    { op: "done", id: "2027-01-09:post" },
    { op: "done", id: "__proto__" },
    { op: "count", id: "2027-01-05:comment", n: -1 },
    { op: "count", id: "2027-01-05:post", n: 2 },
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
  assert.equal(due(time("2027-01-05T15:04:00")), "start");
  assert.equal(due(time("2027-02-15T10:04:00")), "start");
  assert.equal(due(time("2027-01-05T19:00:00")), "evening");
  assert.equal(due(time("2027-01-05T19:21:00")), null);
  assert.equal(due(time("2027-02-15T21:03:00")), "last");
  assert.equal(due(time("2027-01-05T09:00:00")), null);
  assert.equal(due(time("2027-03-11T15:00:00")), null);
  assert.equal(due(time("2028-07-05T15:04:00")), "start"); // the reminders go on with the list

  const jobs = tasksFor("2027-01-05"),
    some = run(...jobs.slice(0, 2).map((t) => ({ op: "done", id: t.id }))).state;
  const text = compose("evening", { ...some, started: "2027-01-05" }, time("2027-01-05T19:00:00"));
  assert.match(text, /^3 hours left, 2 of 10 done/);
  assert.ok(text.includes(jobs[9].title) && !text.includes(jobs[0].title));
  assert.equal(compose("last", doneOn(["2027-01-05"]), time("2027-01-05T21:30:00")), "");
});

test("the log of a day holds what was done by 10 PM, and an empty day has none", () => {
  const record = doneOn([START]);
  record.done["2027-01-01:reply"].at = new Date(time("2027-01-01T22:40:00")).toISOString();
  const log = logOf(record, START);
  record.done["lab:2"] = record.done["lab:1"] = { at: "2027-01-01T10:00:00Z" };
  assert.match(log, /^# SITREP 001, Friday, 1 January 2027\n\n5 of 6 jobs done by 10 PM/);
  assert.match(logOf(record, START), /- \[x\] Access control: 5 labs\n {2}- \[x\] Lab 1, .*\n.*\n {2}- \[ \] Lab 3, /);
  assert.match(logOf(record, START), /Web security labs so far: 2 of 239\./);
  assert.match(log, /- \[ \] Answer the comments/);
  assert.equal(logOf({ ...EMPTY, started: START }, START), "");
});
