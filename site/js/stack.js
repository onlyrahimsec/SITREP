// Today, taken apart: one plate for each job, as thick as its work, in the order of the day. A plate is lit once its job is
// done. The ring is the time in Dhaka: it moves down from the first hour to 10 PM, where the day ends on the floor.
import { h, s } from "./dom.js";
import { nameOf } from "./views/job.js";
import { shiftsOf } from "./plan/index.js";
import { START, addDays, at, clockOf, count, deadline, dow, mode, nice, reportNo, span } from "./dates.js";
import { solid } from "./lock.js";
import { face, lime, white } from "./solid.js";

// Sizes for a wide screen and for a phone: the picture, where the first plate is, the middle and half the width of a plate,
// the least room between two of them, the gap under a thick one, a break, the floor, where the words begin, and the lock.
const WIDE = { width: 920, top: 290, middle: 252, half: 148, room: 47, gap: 24, rest: 16, words: 448, lock: 0.215 },
  NARROW = { width: 358, top: 166, middle: 62, half: 58, room: 52, gap: 18, rest: 8, words: 140, lock: 0.1 };
const MINUTE = 0.42, // how thick a minute of work is
  RING = 1.2, // the ring is a little wider than the plates
  TILE = 1.13; // and so is a tile of the floor

// How far a job is, from 0 to 1, and what the row says about it.
const solved = (t, state) => t.labs.filter((lab) => state.done[lab.id]).length;
function progress(t, state) {
  const mark = state.done[t.id],
    all = t.labs ? t.labs.length : t.need,
    n = t.labs ? solved(t, state) : state.count[t.id] || 0;
  if (mark) return [1, "Done " + clockOf(Date.parse(mark.at))];
  return n ? [n / all, n + " of " + all] : [0, t.min + " min"];
}

export function stack({ key, list, state, loaded, now, narrow }) {
  const size = narrow ? NARROW : WIDE,
    { middle: x, half } = size;
  const corners = (y, r = half, mid = x) => [
    [mid - r, y],
    [mid, y - r / 2],
    [mid + r, y],
    [mid, y + r / 2]
  ];

  // from the top down: where each plate is, and where each hour begins
  let y = size.top;
  const plates = [],
    hours = [];
  for (const { time, start, jobs } of state.light[key] ? [{ jobs: list }] : shiftsOf(key, list)) {
    if (plates.length) y += size.rest;
    if (jobs.length) hours.push({ time: time || "3 PM", at: at(key, start || "15:00"), y });
    for (const t of jobs) {
      const thick = Math.max(size.half / 15, Math.min(half / 2, (t.min * MINUTE * half) / WIDE.half)),
        [lit, note] = progress(t, state);
      plates.push({ t, y, thick, lit, note });
      y += Math.max(size.room, thick + size.gap);
    }
  }
  const floor = y + half / 3,
    height = Math.round(floor + half * 0.9);
  hours.push({ time: "10 PM", at: deadline(key), y: floor });

  // between two hours the ring moves evenly, and before the first one it waits above the plates
  const ringAt = (time) => {
    const next = hours.findIndex((hour) => hour.at > time);
    if (next < 0) return floor;
    if (!next) return hours[0].y - (plates.length ? half * 0.3 : 0);
    const [from, to] = [hours[next - 1], hours[next]];
    return from.y + ((time - from.at) / (to.at - from.at)) * (to.y - from.y);
  };

  // closed, the plates lie on each other: a block on the tile of today. Opening goes fast at first and then gathers pace.
  let pile = floor;
  [...plates].reverse().forEach((plate) => {
    pile -= plate.thick;
    plate.closed = (pile - plate.y).toFixed(1) + "px";
  });
  const turn = (i) => ({ "--at": Math.round(420 * (1 - (1 - i / plates.length) ** 1.7)) + "ms" });

  const draw = ({ y, thick, lit, closed }, i) => {
    const [left, back, right, front] = corners(y),
      side = ([a, b], [c, d], top, props) =>
        face(
          [
            [a, b + top],
            [c, d + top],
            [c, d + thick],
            [a, b + thick]
          ],
          props
        );
    const dark = thick * (1 - lit); // light rises in a plate from below
    return s(
      "g",
      { class: "plate", "data-i": i, style: { "--closed": closed, ...turn(i) } },
      side(left, front, 0, { fill: white(0.1), stroke: white(0.32) }),
      side(front, right, 0, { fill: white(0.055), stroke: white(0.32) }),
      face([left, back, right, front], { fill: white(0.15), stroke: white(0.32) }),
      lit > 0 &&
        s(
          "g",
          { class: "lit" },
          side(left, front, dark, { fill: lime(0.62), stroke: lime(0.62) }),
          side(front, right, dark, { fill: lime(0.4), stroke: lime(0.4) }),
          lit === 1 && face([left, back, right, front], { fill: lime(1), stroke: lime(0.62) })
        )
    );
  };

  // The floor is the calendar: a tile for every day, with today under the plates. Only the days in front show their date.
  const tiles = [];
  for (let week = -4; week <= 3; week++)
    for (let d = 0; d < 7; d++) {
      const a = d - dow(key),
        far = Math.hypot(week, a),
        day = addDays(key, week * 7 + a),
        mid = [x + (week + a) * half * TILE, floor + ((a - week) * half * TILE) / 2];
      if (far > 4.3) continue;
      const behind = mid[0] > x && mid[1] < floor ? 0.45 : 1; // the words stand in front of these
      tiles.push(
        face(corners(mid[1], half * TILE * 0.95, mid[0]), {
          class: far ? "tile" : "tile here",
          style: { opacity: far ? ((0.85 - far * 0.18) * behind).toFixed(2) : 1 }
        }),
        far && far < 3.2 && day >= START && mid[1] > floor - half / 9
          ? s(
              "text",
              {
                transform: "matrix(.7071 -.3536 .7071 .3536 " + mid.map((n) => n.toFixed(1)).join(" ") + ")",
                "font-size": Math.round(half * 0.56)
              },
              String(Number(day.slice(8)))
            )
          : null
      );
    }

  const ring = corners(0, half * RING),
    line = (...points) => s("polyline", { points: points.map((p) => p.join(",")).join(" ") }),
    level = (look, to, y) => s("line", { class: look, x1: 0, x2: to, y1: y, y2: y }),
    scale = !narrow && plates.length > 0;
  const lock = solid([x, (plates.length ? plates[0].y : floor) + half * 0.17], size.lock),
    done = plates.filter(({ lit }) => lit === 1).length,
    all = plates.length > 0 && done === plates.length;
  lock.set(plates.length ? done / plates.length : 0, all ? 1 : 0);

  const place = (y) => ({ "--y": ((y / height) * 100).toFixed(2) + "%" });
  const left = h("span", { class: "left" });
  const el = h(
    "div",
    {
      class: "stack" + (narrow ? " narrow" : ""),
      style: {
        "--w": size.width,
        "--h": height,
        "--edge": (x + half) / size.width, // a row begins at the corner of its plate
        "--words": size.words / size.width,
        "--first": hours[0].y.toFixed(1) + "px"
      }
    },
    s(
      "svg",
      { viewBox: "0 0 " + size.width + " " + height, "aria-hidden": "true" },
      tiles,
      s("g", { class: "ring" }, line(ring[0], ring[1], ring[2])), // its far side
      scale && hours.map(({ y }) => level("hour-line", x - half * RING - 10, y)),
      plates.map(draw).reverse(), // from the floor up
      s("g", { class: "plate", style: { "--closed": plates.length ? plates[0].closed : "0px", ...turn(0) } }, lock.el),
      s("g", { class: "ring" }, scale && level("", x - half * RING, 0), line(ring[0], ring[3], ring[2]))
    ),
    h(
      "p",
      { class: "caption", style: place(plates.length ? plates[0].y + plates[0].thick / 2 : floor) },
      h("b", { text: "SITREP " + reportNo(key) }),
      h("span", { text: nice(key) + (narrow ? "" : " " + key.slice(0, 4)) }),
      left
    ),
    h(
      "ol",
      null,
      plates.map(({ t, y, thick, lit, note }, i) =>
        h(
          "li",
          { class: lit === 1 ? "done" : null, "data-i": i, style: { ...place(y + thick / 2), ...turn(i) } },
          h("b", { text: nameOf(t) }),
          h("span", { text: loaded ? note : "" })
        )
      )
    ),
    scale ? hours.map(({ time, y }) => h("p", { class: "hour", style: place(y), text: time })) : null,
    scale ? h("p", { class: "hour now" }, h("time")) : null
  );

  // a plate comes forward with its row, and the other way round
  const point = (e) => {
    const on = e.type === "pointerover" && e.target.closest("[data-i]");
    el.querySelectorAll("[data-i]").forEach((part) =>
      part.classList.toggle("out", Boolean(on) && part.dataset.i === on.dataset.i)
    );
  };
  el.addEventListener("pointerover", point);
  el.addEventListener("pointerleave", point);

  const marks = [el.querySelectorAll(".hour:not(.now)"), el.querySelectorAll(".hour-line")],
    clock = el.querySelector("time");
  let last = "";
  const move = (time) => {
    const minute = clockOf(time),
      y = ringAt(time),
      minutes = Math.ceil((deadline(key) - time) / 6e4);
    if (clock) clock.textContent = minute + new Date(time).toISOString().slice(16, 19);
    if (minute === last) return; // the rest changes once a minute
    last = minute;
    el.style.setProperty("--ring", y.toFixed(1) + "px");
    el.style.setProperty("--now", place(y)["--y"]);
    for (const list of marks)
      list.forEach((mark, i) => mark.classList.toggle("covered", Math.abs(hours[i].y - y) < 38)); // the clock stands there
    const so = done + " of " + count(plates.length, "job") + " done";
    left.textContent = !loaded
      ? "\u00a0"
      : mode(key) === "rest"
        ? "Eid. Nothing to do today."
        : all
          ? "All jobs done"
          : so + ", " + (minutes > 0 ? span(minutes) + " left" : "closed at 10 PM");
  };
  move(now);
  return { el, move };
}
