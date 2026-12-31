// The RahimSec padlock as a solid object, seen from the same side as the board it stands on.
// Its shackle rises as the day's jobs get done, and it opens when the last one is.
import { s, calm } from "./dom.js";

// The outline of brand/mark.svg, strokes included, as points.
const points = (text) => text.split(" ").map((pair) => pair.split(",").map(Number));
const SHACKLE = points(
  "67,411 68,417 71,422 80,426 175,426 181,425 186,422 189,417 190,410 191,310 193,283 198,264 204,246 212,228 222,211 236,192 253,175 272,160 292,148 314,139 336,132 359,128 383,128 406,130 428,134 450,142 470,152 489,164 507,179 523,196 536,214 546,231 553,248 559,266 563,285 565,311 566,412 567,417 570,422 575,425 581,426 679,426 686,420 689,413 689,311 686,266 676,223 665,194 652,167 636,140 618,116 596,93 574,73 549,55 523,39 495,26 466,16 437,9 406,5 376,4 345,5 315,10 286,17 258,27 231,40 206,55 182,73 160,93 139,115 121,139 106,164 93,188 83,214 76,240 70,266 67,307"
);
const LEFT = points(
  "16,706 7,710 3,714 1,720 1,815 2,839 8,866 17,894 30,920 46,943 66,965 89,984 114,1000 141,1011 168,1019 197,1023 254,1024 263,1020 267,1015 270,1007 270,915 268,909 263,903 257,900 205,899 183,895 171,889 161,883 150,874 142,864 131,845 125,824 124,722 121,713 117,709 109,706"
);
const RIGHT = points(
  "296,1008 298,1014 301,1019 306,1022 312,1024 546,1023 577,1021 597,1017 616,1011 651,995 682,972 697,958 710,943 728,916 742,886 751,855 755,822 755,506 753,493 748,481 742,471 732,461 721,454 708,450 695,448 682,449 669,453 658,459 648,468 640,479 634,492 632,507 632,631 608,616 579,601 549,588 539,587 534,590 529,595 489,666 488,675 493,684 547,713 579,733 604,754 621,774 626,785 630,796 631,807 631,819 629,832 625,844 620,856 613,866 601,878 586,889 571,895 554,899 312,900 306,901 300,906 297,913"
);
const LETTER = points(
  "47,446 31,449 17,457 6,470 1,486 1,502 7,517 19,529 33,537 46,539 352,539 368,543 381,551 388,560 392,570 394,581 394,592 390,602 384,612 376,620 366,625 351,628 182,628 178,630 176,635 176,721 179,724 183,725 268,725 373,875 484,876 488,874 490,870 489,866 389,716 406,709 422,701 437,691 450,679 462,665 471,650 479,634 484,617 488,600 489,582 487,563 483,546 477,529 469,513 459,498 447,485 429,470 409,459 387,451 365,447"
);
const DEPTH = 78,
  WIDTH = 756,
  FOOT = 1024;

// How far one step goes on the picture: along an edge of the board, down with that edge, and straight up.
export const ALONG = Math.SQRT1_2,
  DOWN = ALONG / 2,
  UP = Math.sqrt(3) / 2;

const paint = (color) => (light) => "rgb(" + color.map((c) => Math.round(c * light)).join(" ") + ")";
export const lime = paint([175, 255, 0]),
  white = paint([255, 255, 255]);
export const face = (corners, props) =>
  s("polygon", { points: corners.map(([x, y]) => x.toFixed(1) + "," + y.toFixed(1)).join(" "), ...props });

// One pose of the lock: its foot stands at [x, y], size is the width of one logo unit. rise goes from 0 to 1, open too.
function pose([x, y], size, rise, open) {
  const back = [-ALONG * DEPTH * size, -DOWN * DEPTH * size]; // from its front to its back
  const lift = -70 * rise - 80 * open,
    angle = (-9 * open * Math.PI) / 180;
  const swing = ([a, b]) => [
    82 + (a - 82) * Math.cos(angle) - (b - 411) * Math.sin(angle),
    411 + (a - 82) * Math.sin(angle) + (b - 411) * Math.cos(angle) + lift
  ];
  const onto = ([a, b]) => [
    x + (a - WIDTH / 2) * ALONG * size - back[0] / 2,
    y - (a - WIDTH / 2) * DOWN * size + (b - FOOT) * UP * size - back[1] / 2
  ];
  const sides = [],
    fronts = [],
    edges = []; // a black edge around it, so that it never melts into a lit block
  for (const [shape, color] of [
    [SHACKLE.map(swing), lime],
    [LEFT, lime],
    [RIGHT, lime],
    [LETTER, white]
  ]) {
    const flat = shape.map(onto),
      far = ([a, b]) => [a + back[0], b + back[1]];
    for (const outline of [flat, flat.map((p) => [p[0] + back[0] / 2, p[1] + back[1] / 2]), flat.map(far)])
      edges.push(face(outline, { class: "edge" }));
    flat.forEach((from, i) => {
      const next = (i + 1) % flat.length,
        to = flat[next];
      if ((from[1] - to[1]) * back[0] + (to[0] - from[0]) * back[1] <= 0) return; // this side faces away
      const [dx, dy] = [shape[next][0] - shape[i][0], shape[next][1] - shape[i][1]],
        length = Math.hypot(dx, dy) || 1;
      const light = 0.3 + 0.42 * Math.max(0, -dx / length) + 0.12 * Math.max(0, dy / length), // lit from above
        fill = color(light);
      sides.push([
        (from[0] + to[0]) * back[0] + (from[1] + to[1]) * back[1],
        face([from, to, far(to), far(from)], { fill, stroke: fill })
      ]);
    });
    fronts.push(face(flat, { fill: color(1), stroke: color(1) }));
  }
  return [...edges, ...sides.sort((a, b) => a[0] - b[0]).map(([, side]) => side), ...fronts];
}

// The lock and a way to move it: set(rise, open).
export function solid(at, size) {
  const el = s("g", { class: "lock" });
  return { el, set: (rise, open) => el.replaceChildren(...pose(at, size, rise, open)) };
}

// The lock on its own, for the owner page.
export function picture(open) {
  const lock = solid([330, 822], 0.8);
  lock.set(open ? 1 : 0, open ? 1 : 0);
  return s(
    "svg",
    { viewBox: "0 -130 660 1080", role: "img", "aria-label": open ? "Padlock, open" : "Padlock, closed" },
    lock.el
  );
}

// Calls step with a value from 0 to 1 that slows down toward the end.
export function tween(ms, step, done = () => {}, wait = 0) {
  if (calm()) {
    step(1);
    return done();
  }
  step(0);
  const start = performance.now() + wait;
  const frame = (now) => {
    const part = Math.min(1, Math.max(0, now - start) / ms);
    step(1 - (1 - part) ** 3);
    if (part < 1) requestAnimationFrame(frame);
    else done();
  };
  return requestAnimationFrame(frame);
}

// Small blocks fly out of the lock when it opens.
export function sparks(host, lock) {
  if (calm()) return;
  const inside = host.getBoundingClientRect(),
    box = lock.getBoundingClientRect(),
    reach = box.height / 2;
  for (let i = 0; i < 26; i++) {
    const angle = (i / 26) * Math.PI * 2,
      far = reach * (0.6 + (i % 5) * 0.17);
    const spark = document.createElement("i");
    spark.className = "spark";
    for (const [name, value] of Object.entries({
      left: box.left - inside.left + box.width / 2 + "px",
      top: box.top - inside.top + reach + "px",
      "--x": Math.cos(angle) * far + "px",
      "--y": Math.sin(angle) * far + "px",
      "--d": (i % 4) * 40 + "ms"
    }))
      spark.style.setProperty(name, value);
    host.append(spark);
    setTimeout(() => spark.remove(), 1300);
  }
}
