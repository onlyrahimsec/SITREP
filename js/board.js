// The days as a board of blocks. One block is one day: as high as the work planned for it, and lit as far as it got done.
// The padlock stands on today.
import { s } from "./dom.js";
import { aimsOf, listOf } from "./engine.js";
import { START, addDays, daysOf, diff, dow, monthOf, nice } from "./dates.js";
import { solid, tween } from "./lock.js";
import { ALONG, DOWN, face, lime, white } from "./solid.js";

const WIDE = 1920,
  HIGH = 900,
  EYE = [1280, 640]; // the picture, and the point on it that the board is held to
const TILE = 200, // one tile from its left corner to its right one, twice as wide as it is high
  ROOM = 0.055, // the gap around a block
  RISE = 0.42, // how much a minute of work adds to its height
  FLOAT = 42, // how far above its block the lock stands
  LOCK = 0.41,
  FOLLOW = 0.35, // the board moves a little with the day of the week, so that the lock never leaves the picture
  NEAR = 84; // days before and after today that can be in the picture

// Weeks go up to the right, the days of a week come down to the right.
export const tile = (day) => {
  const i = diff(START, day) + dow(START);
  return [Math.floor(i / 7), ((i % 7) + 7) % 7];
};
export const heightOf = (state, day) => listOf(state, day).reduce((sum, t) => sum + t.min, 0) * RISE;
// From back to front, so that a block covers what stands behind it.
export const order = (days) => {
  const depth = (day) => tile(day)[1] - tile(day)[0];
  return [...days].sort((a, b) => depth(a) - depth(b));
};

// The orders page stands close to today. With whole, the picture holds three months: { from, to }.
// lights: the days light up one after the other. since: how long ago the lock began to land, or null once it stands.
export const LANDING = 1100; // milliseconds
export function board({ state, days, today, part, open, lights, since, whole = null }) {
  const now = today < START ? START : today,
    [week, column] = tile(now),
    middle = whole ? [tile(whole.from)[0] + 7, 3.5] : [week + 0.5, 3.5 + (column - 3) * FOLLOW];
  const first = addDays(now, -NEAR),
    shown = whole ? daysOf(whole.from, whole.to) : daysOf(first < START ? START : first, addDays(now, NEAR));
  const target = (aimsOf(state).now || {}).day; // the day my milestone is due
  const spot = (w, d, up = 0) => [
    EYE[0] + ((w - middle[0] + d - middle[1]) * TILE) / 2,
    EYE[1] + ((d - middle[1] - w + middle[0]) * TILE) / 4 - up
  ];
  const top = ([w, d], up) => [
    spot(w + ROOM, d + ROOM, up),
    spot(w + 1 - ROOM, d + ROOM, up),
    spot(w + 1 - ROOM, d + 1 - ROOM, up),
    spot(w + ROOM, d + 1 - ROOM, up)
  ];
  // the two sides that show, from the floor up
  const sides = (at, up) => {
    const [left, , right, front] = top(at, up),
      [left0, , right0, front0] = top(at, 0);
    return [
      [left, front, front0, left0],
      [front, right, right0, front0]
    ];
  };
  // a word painted flat on the board
  const word = (text, look, at) => {
    const turn = TILE / Math.SQRT2 / 100,
      matrix = [ALONG * turn, -DOWN * turn, ALONG * turn, DOWN * turn, ...at].map((n) => n.toFixed(4));
    return s("text", { class: look, transform: "matrix(" + matrix.join(" ") + ")" }, text);
  };

  const worked = shown.filter((day) => day <= now && days[day]);
  function block(day) {
    const at = tile(day),
      up = heightOf(state, day),
      d = days[day],
      share = d ? d.ratio : 0,
      away = whole ? 0 : Math.abs(at[0] - week);
    const dark = Math.max(0.5, 1 - 0.07 * away), // the weeks close to today stand out
      light = Math.max(0.42, 1 - 0.09 * away),
      edge = white(0.27 * dark);
    const looks = ["block"]; // what a page can point at: this week, today, the milestone
    if (at[0] === week) looks.push("week");
    if (day === now) looks.push("today");
    if (day === target) looks.push("aim");
    const [left, right] = sides(at, up),
      [litLeft, litRight] = sides(at, up * share);
    return s(
      "a",
      { href: "./campaign#" + day, tabindex: -1, class: looks.join(" ") },
      s("title", null, nice(day) + (d ? ": " + d.done + " of " + d.total + " done" : "")),
      face(left, { class: "left", fill: white(0.09 * dark), stroke: edge }),
      face(right, { class: "right", fill: white(0.045 * dark), stroke: edge }),
      face(top(at, up), { class: "top", fill: white(0.14 * dark), stroke: edge }),
      share > 0 &&
        s(
          "g",
          { class: "on", style: lights && { "--d": Math.round((worked.indexOf(day) / worked.length) * 800) + "ms" } },
          face(litLeft, { fill: lime(0.44 * light), stroke: lime(0.6 * light) }),
          face(litRight, { fill: lime(0.26 * light), stroke: lime(0.46 * light) }),
          share >= 1 && face(top(at, up), { class: "top", fill: lime(light), stroke: "#000" })
        ),
      day === target && word("D-DAY", "sign", spot(at[0] + 0.12, at[1] + 0.57, up))
    );
  }

  const height = heightOf(state, now),
    foot = spot(week + 0.5, column + 0.5, height + FLOAT),
    ground = spot(week + 0.5, column + 0.5, height),
    lock = solid(foot, LOCK),
    marker = s("g", { class: "marker" }, s("path", { d: "M" + foot + "L" + ground, class: "pole" }), lock.el),
    blocks = new Map(shown.map((day) => [day, block(day)]));
  lock.set(part, open ? 1 : 0);

  // the six weeks before Day 1: empty tiles
  const before = whole || first > START ? [] : daysOf(addDays(START, -40), addDays(START, -1));
  const months = shown
    .filter((day, i) => !i || day.endsWith("-01"))
    .map((day) => word(monthOf(day).slice(0, 3).toUpperCase(), "floor", spot(tile(day)[0] + 0.1, 8.15)));
  const here = spot(week + 0.5, column + 0.5),
    frame = whole ? [EYE[0] - 970, EYE[1] - 690, 1940, 1130] : [0, 0, WIDE, HIGH];

  return {
    el: s(
      "svg",
      {
        class: "board" + (lights ? " lights" : "") + (since === null ? "" : " landing"),
        style: since !== null && { "--since": Math.round(since) + "ms" },
        viewBox: frame.join(" "),
        preserveAspectRatio: "xMaxYMid meet",
        "aria-hidden": "true" // the numbers and the calendar say the same in words
      },
      before.map((day) => face(top(tile(day), 0), { class: "flat" })),
      months,
      order(shown).flatMap((day) => (day === now ? [blocks.get(day), marker] : [blocks.get(day)]))
    ),
    lock: lock.el,
    // where today is, as a part of the picture: on a phone it stands in the middle
    shift: [(here[0] - EYE[0]) / WIDE, (here[1] - EYE[1]) / HIGH],
    // after a tick the light in today's block rises, and the shackle with it
    play(from, done, wait) {
      const lit = blocks.get(now).querySelector(".on"),
        between = (a, b, p) => a + (b - a) * p;
      tween(
        open === from.open ? 450 : 620,
        (p) => {
          const level = between(from.part, part, p);
          lock.set(level, between(from.open ? 1 : 0, open ? 1 : 0, p));
          if (lit)
            sides([week, column], height * level).forEach((side, i) =>
              lit.children[i].setAttribute("points", face(side).getAttribute("points"))
            );
        },
        done,
        wait
      );
    }
  };
}
