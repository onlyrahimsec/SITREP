// The title of the site as a scene: SIT and REP stand on the floor, and painted behind them is what they are short for.
import { s } from "./dom.js";
import { solid } from "./lock.js";
import { ALONG, DOWN, UP, face, inOrder, points, prism, white } from "./solid.js";

// The six letters in Orbitron: how wide each one is, its outline and its hole.
const LETTERS = {
  S: [
    825,
    "187,729 654,728 683,722 710,710 734,692 754,670 766,651 772,637 777,623 781,601 781,418 775,389 762,362 740,333 717,314 703,306 683,297 668,293 646,290 191,290 185,288 182,283 182,138 184,133 189,130 635,130 640,132 643,137 643,183 644,188 648,191 773,192 778,191 781,188 782,183 782,127 780,112 775,90 766,69 754,50 740,33 723,19 704,7 690,0 669,-6 646,-9 179,-9 149,-4 121,7 91,28 72,50 60,69 53,83 45,119 45,302 51,331 63,358 86,387 108,406 122,414 142,423 157,427 179,430 633,430 639,432 643,437 643,582 641,587 635,590 189,590 185,588 182,584 182,537 181,532 178,529 53,528 48,529 45,532 44,537 46,608 54,637 71,670 96,697 122,714 135,720 156,726"
  ],
  I: [214, "48,729 167,729 172,728 176,722 176,0 173,-6 169,-9 48,-9 42,-6 39,-2 39,720 42,726"],
  T: [
    759,
    "320,729 441,729 446,728 450,722 450,130 744,129 748,126 749,121 749,0 748,-4 744,-8 20,-9 15,-8 12,-4 11,121 12,126 15,129 311,130 311,720 314,726"
  ],
  R: [
    825,
    "423,477 633,728 638,729 773,729 779,726 782,720 782,692 780,686 604,477 664,475 693,468 713,458 732,445 752,424 769,399 778,379 782,364 785,341 785,128 782,106 778,91 769,71 757,51 737,29 713,12 686,-1 656,-7 56,-8 50,-5 47,1 47,720 50,726 56,729 176,729 180,728 184,724 185,478",
    "637,338 190,337 186,334 185,329 186,136 190,131 194,130 640,131 644,134 646,139 646,329 644,335"
  ],
  E: [
    766,
    "58,729 719,729 725,726 728,720 728,599 725,593 721,590 188,590 188,430 616,430 620,427 623,421 623,299 620,293 614,290 188,290 188,130 721,130 725,127 728,121 728,0 725,-6 719,-9 58,-9 52,-6 49,0 49,720 52,726"
  ],
  P: [
    791,
    "47,1 47,720 48,725 52,728 176,729 180,728 184,724 185,478 641,477 664,475 693,467 725,450 748,430 769,399 780,371 785,341 785,136 783,113 775,84 757,52 737,29 707,8 679,-3 657,-7 641,-8 56,-8 50,-5",
    "636,338 190,337 186,334 185,329 186,136 190,131 194,130 640,131 644,134 646,139 646,329 643,335"
  ]
};
const HEIGHT = 720; // of a letter
const WIDE = 1920,
  HIGH = 900,
  SIZE = 0.335, // the width of one font unit on the picture
  DEPTH = 150,
  START = [728, 632], // the foot of the S
  ROW = 292, // how far the second row stands in front of the first
  PAINT = 0.55, // the painted letters are smaller
  RISE = [260, 345, 420, 520, 590, 650]; // when each letter comes up, in milliseconds

// A word standing on the floor. Its letters rise out of it one after the other.
function standing(word, [x, y], first) {
  const back = [-ALONG * DEPTH * SIZE, -DOWN * DEPTH * SIZE];
  let from = 0;
  const letters = [...word].map((letter, i) => {
    const [wide, ...rings] = LETTERS[letter],
      start = from;
    from += wide;
    const onto = ([a, b]) => [x + (start + a) * ALONG * SIZE, y - (start + a) * DOWN * SIZE + (b - HEIGHT) * UP * SIZE];
    const { sides, front } = prism(rings.map(points), white, onto, back);
    // everything above the line where the letter meets the floor
    const [l, r] = [onto([-20, HEIGHT + 14]), onto([wide + 20, HEIGHT + 14])],
      floor = [[l[0] + back[0], -HIGH], [l[0] + back[0], l[1] + back[1]], l, r, [r[0], -HIGH]];
    const id = "floor-" + (first + i);
    return s(
      "g",
      null,
      s("clipPath", { id }, face(floor)),
      s(
        "g",
        { "clip-path": "url(#" + id + ")" },
        s("g", { class: "rise", style: { "--at": RISE[first + i] + "ms" } }, inOrder(sides), front)
      )
    );
  });
  return { el: letters.reverse(), end: from }; // the last letter stands furthest back
}

function painted(word, [x, y], from) {
  const at = [x + from * ALONG * SIZE, y - from * DOWN * SIZE],
    turn = [ALONG, -DOWN, ALONG, DOWN].map((n) => (n * SIZE * PAINT).toFixed(4));
  return s(
    "text",
    {
      class: "painted",
      transform: "matrix(" + [...turn, ...at.map((n) => n.toFixed(1))].join(" ") + ")"
    },
    word
  );
}

export function title() {
  const second = [START[0] + ROW, START[1] + ROW / 2],
    sit = standing("SIT", START, 0),
    rep = standing("REP", second, 3);
  // the same tiles as on the board
  const tiles = [];
  for (let w = -7; w < 12; w++)
    for (let d = -6; d < 9; d++) {
      const at = (a, b) => (START[0] + (a + b) * 100).toFixed(0) + " " + (START[1] + 60 + (b - a) * 50).toFixed(0);
      tiles.push(
        "M" +
          [at(w + 0.055, d + 0.055), at(w + 0.945, d + 0.055), at(w + 0.945, d + 0.945), at(w + 0.055, d + 0.945)].join(
            "L"
          ) +
          "Z"
      );
    }
  const spot = [1742, 806],
    lock = solid([spot[0], spot[1] - 30], 0.31);
  lock.set(0, 0);
  const tile = [
    [-89, 0],
    [0, -44.5],
    [89, 0],
    [0, 44.5]
  ].map(([x, y]) => [spot[0] + x, spot[1] + y]);
  return s(
    "svg",
    {
      class: "board title-scene",
      viewBox: "0 0 " + WIDE + " " + HIGH,
      preserveAspectRatio: "xMaxYMid meet",
      "aria-hidden": "true"
    },
    s("path", { class: "flat", d: tiles.join("") }),
    painted("UATION", START, sit.end + 70),
    sit.el,
    painted("ORT", second, rep.end + 70),
    rep.el,
    face(tile, { class: "here" }),
    s("g", { class: "marker" }, lock.el)
  );
}
