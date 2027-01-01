import test, { mock } from "node:test";
import assert from "node:assert/strict";
import { browser, github, KEY, time } from "./helpers.js";

browser();
const key = await import("../site/js/key.js");
const { PAUSE, store, load, act, flush, listen, undo } = await import("../site/js/store.js");
const settled = async () => {
  for (let i = 0; i < 60; i++) await new Promise((next) => setImmediate(next));
};
// a change leaves a few seconds after the click
const sent = async () => {
  mock.timers.tick(PAUSE);
  await settled();
};
const problems = [];
listen(
  () => {},
  (problem) => problems.push(problem)
);
mock.timers.enable({ apis: ["Date", "setTimeout"], now: time("2027-01-05T18:00:00") });

test("a visitor reads the record and can't change it", async () => {
  const world = github({ started: "2027-01-01", done: { "2027-01-04:post": { at: "2027-01-04T10:00:00Z" } } });
  await load();
  assert.ok(!store.owner && store.state.done["2027-01-04:post"]);
  assert.equal(act({ op: "done", id: "2027-01-05:post" }), false);
  assert.equal(world.commits.length, 0);
});

test("the key is encrypted at rest, and only the right passphrase opens it", async () => {
  await key.seal(KEY, "correct horse");
  assert.ok(!localStorage.getItem("ops-key").includes("github_pat"));
  key.lock();
  assert.equal(await key.unlock("wrong horse"), false);
  assert.equal(key.current(), null);
  assert.equal(await key.unlock("correct horse"), true);
  assert.equal(key.current(), KEY);
  assert.ok(key.looksRight(KEY) && !key.looksRight("ghp_" + "a".repeat(36)));
});

test("a tick is one commit, and a change from another device is kept", async () => {
  const world = github({ started: "2027-01-05" });
  await load();
  await settled();
  act({ op: "done", id: "2027-01-05:post" });
  await sent();
  assert.deepEqual(world.commits, ["Day 5: Post, Following up on an application"]);

  const other = { ...world.record(), count: { "2027-01-05:comment": 2 } };
  world.files.set("data/state.json", { text: JSON.stringify(other), sha: "phone" });
  act({ op: "done", id: "2027-01-05:site" });
  await sent();
  assert.ok(world.record().done["2027-01-05:site"] && world.record().done["2027-01-05:post"]);
  assert.equal(world.record().count["2027-01-05:comment"], 2);
});

test("a slip taken back at once is no commit, and three clicks on a counter are one", async () => {
  const world = github({ started: "2027-01-05", done: { "2027-01-05:site": { at: "2027-01-05T08:00:00Z" } } });
  await load();
  await settled();
  act({ op: "done", id: "2027-01-05:post" });
  act({ op: "undo", id: "2027-01-05:post" });
  act({ op: "light" });
  act({ op: "full" });
  act({ op: "undo", id: "2027-01-05:site" });
  act({ op: "done", id: "2027-01-05:site" });
  act({ op: "own", key: "own-a1b2c3d4", day: "2027-01-05", title: "Typed in the wrong window" });
  act({ op: "done", id: "own-a1b2c3d4" });
  act({ op: "drop", id: "own-a1b2c3d4" });
  assert.equal(store.waiting, 0);
  assert.equal(store.state.own.length, 0);
  assert.equal(store.state.done["2027-01-05:site"].at, "2027-01-05T08:00:00Z"); // the first time stays
  for (const n of [1, 2, 3]) act({ op: "count", id: "2027-01-05:comment", n });
  await sent();
  assert.deepEqual(world.commits, ["Day 5: Comment on 5 posts, 3 of 5"]);
});

test("a milestone is one commit, and one taken back at once is none", async () => {
  const world = github({ started: "2027-01-05" });
  await load();
  await settled();
  act({ op: "aim", key: "aim-a1b2c3d4", title: "Typed in the wrong window", day: null });
  act({ op: "drop", id: "aim-a1b2c3d4" });
  assert.equal(store.waiting, 0);
  act({ op: "aim", key: "aim-e5f6g7h8", title: "Solve 20 labs", day: "2027-01-12" });
  await sent();
  assert.deepEqual(world.commits, ["New milestone: Solve 20 labs, by 12 January 2027"]);
  assert.equal(world.record().aims[0].title, "Solve 20 labs");
});

test("undo takes the last change back until it has left", async () => {
  const world = github({ started: "2027-01-05", count: { "2027-01-05:comment": 1 } });
  await load();
  await settled();
  act({ op: "done", id: "2027-01-05:post" });
  mock.timers.tick(PAUSE / 2);
  act({ op: "count", id: "2027-01-05:comment", n: 2 });
  act({ op: "count", id: "2027-01-05:comment", n: 4 });
  assert.ok(undo()); // the four, not the two and not the post
  assert.equal(store.state.count["2027-01-05:comment"], 2);
  assert.ok(!undo()); // one step only
  mock.timers.tick(PAUSE / 2);
  await settled();
  assert.deepEqual(world.commits, ["Day 5: Post, Following up on an application"]);
  await sent();
  assert.deepEqual(world.commits.slice(1), ["Day 5: Comment on 5 posts, 2 of 5"]);

  act({ op: "undo", id: "2027-01-05:post" }); // later the job itself is opened again, with a commit of its own
  act({ op: "done", id: "2027-01-05:site" });
  await sent();
  assert.ok(!undo());
  assert.deepEqual(world.commits.slice(2), [
    "Day 5: Reopen, Post, Following up on an application",
    "Day 5: Daily update for Career Crackerz"
  ]);
});

test("closing the page sends what is still waiting", async () => {
  const world = github({ started: "2027-01-05" });
  await load();
  await settled();
  act({ op: "done", id: "2027-01-05:reply" });
  await settled();
  assert.equal(world.commits.length, 0);
  await flush(true);
  assert.equal(world.commits.length, 1);
});

test("without internet a tick waits, keeps its own time, and is sent later", async () => {
  const world = github({ started: "2027-01-05" });
  await load();
  await settled();
  world.status = -1;
  act({ op: "done", id: "2027-01-05:dm" });
  await sent();
  assert.ok(store.failed && store.waiting === 1 && store.state.done["2027-01-05:dm"]);
  world.status = 0;
  mock.timers.tick(3000);
  await settled();
  assert.equal(store.waiting, 0);
  const minutes = (Date.parse(world.record().done["2027-01-05:dm"].at) - time("2027-01-05T18:00:00")) / 6e4;
  assert.ok(minutes >= 0 && minutes < 1);
});

test("the log of a closed day is written once", async () => {
  mock.timers.setTime(time("2027-01-06T09:00:00"));
  const world = github({ started: "2027-01-05", done: { "2027-01-05:post": { at: "2027-01-05T12:00:00Z" } } });
  await load();
  await settled();
  assert.ok(world.files.get("log/2027-01-05.md").text.includes("- [x] Post: Following up on an application"));
  assert.deepEqual(world.commits, ["SITREP 005: 1 of 10 jobs done by 10 PM in Dhaka"]);
  act({ op: "done", id: "2027-01-06:post" });
  await sent();
  assert.equal(world.commits.filter((message) => message.startsWith("SITREP")).length, 1);
});

test("a key that no longer works locks the page and leaves it readable", async () => {
  const world = github({ started: "2027-01-05" });
  world.status = 401;
  await load();
  assert.ok(!store.owner && store.loaded && key.current() === null);
  assert.equal(problems.pop(), "key");
});
