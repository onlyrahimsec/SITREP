import test, { mock } from "node:test";
import assert from "node:assert/strict";
import { browser, github, KEY, time } from "./helpers.js";

browser();
const key = await import("../site/js/key.js");
const { store, load, act, listen } = await import("../site/js/store.js");
const settled = async () => {
  for (let i = 0; i < 60; i++) await new Promise((next) => setImmediate(next));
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
  await settled();
  assert.deepEqual(world.commits, ["Day 45: Post, Following up on an application"]);

  const other = { ...world.record(), labs: { base: 9, log: {} } };
  world.files.set("data/state.json", { text: JSON.stringify(other), sha: "phone" });
  act({ op: "done", id: "2027-01-05:site" });
  await settled();
  assert.ok(world.record().done["2027-01-05:site"] && world.record().done["2027-01-05:post"]);
  assert.equal(world.record().labs.base, 9);
});

test("without internet a tick waits, keeps its own time, and is sent later", async () => {
  const world = github({ started: "2027-01-05" });
  await load();
  await settled();
  world.status = -1;
  act({ op: "done", id: "2027-01-05:dm" });
  await settled();
  assert.ok(store.failed && store.waiting === 1 && store.state.done["2027-01-05:dm"]);
  world.status = 0;
  mock.timers.tick(3000);
  await settled();
  assert.equal(store.waiting, 0);
  assert.equal(world.record().done["2027-01-05:dm"].at, "2027-01-05T12:00:00.000Z");
});

test("the log of a closed day is written once", async () => {
  mock.timers.setTime(time("2027-01-06T09:00:00"));
  const world = github({ started: "2027-01-05", done: { "2027-01-05:post": { at: "2027-01-05T12:00:00Z" } } });
  await load();
  await settled();
  assert.ok(world.files.get("log/2027-01-05.md").text.includes("- [x] Post: Following up on an application"));
  assert.deepEqual(world.commits, ["SITREP 045: 1 of 9 jobs done by 10 PM in Dhaka"]);
  act({ op: "done", id: "2027-01-06:post" });
  await settled();
  assert.equal(world.commits.filter((message) => message.startsWith("SITREP")).length, 1);
});

test("a key that no longer works locks the page and leaves it readable", async () => {
  const world = github({ started: "2027-01-05" });
  world.status = 401;
  await load();
  assert.ok(!store.owner && store.loaded && key.current() === null);
  assert.equal(problems.pop(), "key");
});
