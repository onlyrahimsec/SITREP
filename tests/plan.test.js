import test from "node:test";
import assert from "node:assert/strict";
import { plannedDays, tasksFor, goalOf, shiftsOf, GOALS } from "../site/js/plan/index.js";
import { POSTS, TYPE, postOf } from "../site/js/plan/posts.js";
import { STUDY, CPTS, LABS_NEEDED, WRITEUPS } from "../site/js/plan/study.js";
import { LABS, labsOn } from "../site/js/plan/labs.js";
import { OFF_DUTY, sessionOn } from "../site/js/plan/sessions.js";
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
    for (const kind of ["study", "session", "comment"]) assert.ok(kinds.includes(kind), day + " " + kind);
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
    assert.equal(rows.length > 0, mode(day) !== "rest", day);
  }
  assert.equal(CPTS.length, 28);
});

test("every lab of the Academy has one day, a number and an address, and is solved before its write-up", () => {
  assert.equal(LABS_NEEDED, 239);
  assert.equal(new Set(LABS.map((lab) => lab.url)).size, 239);
  assert.deepEqual(
    plannedDays()
      .flatMap(labsOn)
      .map((lab) => lab.no),
    LABS.map((lab, i) => i + 1)
  );
  for (const lab of LABS) {
    assert.match(lab.url, /^https:\/\/portswigger\.net\/web-security\/[a-z0-9/-]+\/lab(-[a-z0-9-]+)?$/, lab.title);
    assert.ok(labsOn(lab.day).includes(lab) && lab.min > 0 && lab.topic, lab.title);
  }
  assert.equal(WRITEUPS.length, 21);
  for (const { day, lab } of WRITEUPS) assert.ok(lab.day < day && tasksFor(day).some((t) => t.kind === "writeup"), day);
});

test("half an hour of practice every day, except on Eid and on the day of the exam", () => {
  for (const day of plannedDays()) {
    const session = sessionOn(day),
      job = tasksFor(day).find((t) => t.kind === "session");
    assert.equal(Boolean(session), Boolean(job), day);
    assert.equal(Boolean(session), mode(day) !== "rest" && day !== EXAM, day);
    if (session) assert.ok(session.title && session.todo && session.min <= 30, day);
    if (session && session.url) assert.ok(/^https:\/\//.test(session.url) && session.video && session.by, day);
  }
  for (const pick of OFF_DUTY) assert.ok(/^https:\/\//.test(pick.url) && pick.title && pick.by, pick.from);
});

test("the day begins with the labs, and in Ramadan with people", () => {
  const order = (day) => shiftsOf(day, tasksFor(day)).map(({ time, jobs }) => time + ": " + jobs[0].kind);
  assert.deepEqual(order("2027-01-08"), ["3 PM: study", "4:45 PM: session", "6:15 PM: post"]);
  assert.deepEqual(order("2027-02-15"), ["10 AM: post", "2:30 PM: study", "4:45 PM: session", "After iftar: writeup"]);
  assert.deepEqual(order("2027-03-16"), ["3 PM: study", "5:05 PM: session", "6:15 PM: comment"]); // two hours in one go
  for (const day of plannedDays()) {
    const shifts = shiftsOf(day, tasksFor(day)),
      starts = shifts.map(({ start }) => start).filter(Boolean);
    assert.equal(shifts.flatMap(({ jobs }) => jobs).length, tasksFor(day).length, day);
    assert.deepEqual(starts, [...starts].sort(), day); // the picture on the home page goes down from hour to hour
  }
});

test("the work fits between 3 PM and 10 PM with an hour and a half to spare, and a Ramadan day is shorter", () => {
  for (const day of daysOf("2027-01-01", "2027-12-31")) {
    const minutes = tasksFor(day).reduce((sum, t) => sum + t.min, 0);
    assert.ok(minutes <= (mode(day) === "ramadan" ? 220 : 330), day + ": " + minutes);
  }
});

test("every week has one goal, due on its Saturday", () => {
  for (const saturday of Object.keys(GOALS)) assert.equal(dow(saturday), 6);
  for (const day of plannedDays()) assert.equal(goalOf(day).id, "goal:" + addDays(day, 6 - dow(day)));
});
