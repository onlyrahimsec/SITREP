// The picture on the first page is the plan itself: one block for each day, in its own place, as high as its work.
import test from "node:test";
import assert from "node:assert/strict";
import { heightOf, order, tile } from "../site/js/board.js";
import { plannedDays, tasksFor } from "../site/js/plan/index.js";
import { EMPTY } from "../site/js/engine.js";
import { daysOf, season } from "../site/js/dates.js";

test("every day has its own tile, one column for each week", () => {
  const year = daysOf("2027-01-01", "2027-12-31");
  assert.equal(new Set(year.map((day) => tile(day).join())).size, 365);
  assert.deepEqual(tile("2027-01-01"), [0, 5]); // a Friday
  assert.deepEqual(tile("2027-01-03"), [1, 0]);
  assert.deepEqual(tile("2027-03-31"), [13, 3]);
  assert.deepEqual(tile("2026-11-22"), [-5, 0]); // the empty tiles before Day 1 begin here, on a Sunday
});

test("the map holds three months, whichever they are", () => {
  for (const day of daysOf("2027-01-01", "2029-12-31")) {
    const { from, to } = season(day),
      weeks = tile(to)[0] - tile(from)[0];
    assert.ok(from <= day && day <= to && weeks >= 12 && weeks <= 13, day);
  }
});

test("a block is as high as the work of its day, and flat on Eid", () => {
  const minutes = (day) => tasksFor(day).reduce((sum, t) => sum + t.min, 0);
  const rise = heightOf(EMPTY, "2027-01-04") / minutes("2027-01-04");
  for (const day of plannedDays()) assert.equal(heightOf(EMPTY, day), minutes(day) * rise, day);
  assert.equal(heightOf(EMPTY, "2027-03-12"), 0);
  assert.ok(Math.max(...plannedDays().map((day) => heightOf(EMPTY, day))) < 120); // no block hides the week behind it
});

test("blocks are drawn from back to front", () => {
  const drawn = order(plannedDays());
  const place = new Map(drawn.map((day, i) => [tile(day).join(), i]));
  for (const day of plannedDays()) {
    const [week, column] = tile(day),
      here = place.get([week, column].join());
    for (const front of [[week, column + 1].join(), [week - 1, column].join()])
      if (place.has(front)) assert.ok(place.get(front) > here, day);
  }
});
