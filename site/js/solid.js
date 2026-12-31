// Solid objects, seen from the one angle that every picture on this site uses.
import { s } from "./dom.js";

// "0,0 4,0 4,2" as points
export const points = (text) => text.split(" ").map((pair) => pair.split(",").map(Number));

// How far one step goes on the picture: along an edge of the board, down with that edge, and straight up.
export const ALONG = Math.SQRT1_2,
  DOWN = ALONG / 2,
  UP = Math.sqrt(3) / 2;

const paint = (color) => (light) => "rgb(" + color.map((c) => Math.round(c * light)).join(" ") + ")";
export const lime = paint([175, 255, 0]),
  white = paint([255, 255, 255]);

const text = (corners) => corners.map(([x, y]) => x.toFixed(1) + "," + y.toFixed(1)).join(" ");
export const face = (corners, props) => s("polygon", { points: text(corners), ...props });

// A flat shape turned into an object. rings: its outline and its holes, going round in opposite directions.
// onto: where a point of the shape is on the picture. back: from its front to its back.
export function prism(rings, color, onto, back) {
  const sides = [],
    flat = rings.map((ring) => ring.map(onto)),
    far = ([x, y], part = 1) => [x + back[0] * part, y + back[1] * part];
  rings.forEach((ring, r) => {
    flat[r].forEach((from, i) => {
      const next = (i + 1) % ring.length,
        to = flat[r][next];
      if ((from[1] - to[1]) * back[0] + (to[0] - from[0]) * back[1] <= 0) return; // this side faces away
      const [dx, dy] = [ring[next][0] - ring[i][0], ring[next][1] - ring[i][1]],
        length = Math.hypot(dx, dy) || 1;
      const light = 0.3 + 0.42 * Math.max(0, -dx / length) + 0.12 * Math.max(0, dy / length), // lit from above
        fill = color(light);
      sides.push([
        (from[0] + to[0]) * back[0] + (from[1] + to[1]) * back[1],
        face([from, to, far(to), far(from)], { fill, stroke: fill })
      ]);
    });
  });
  const outline = flat.map((ring) => "M" + text(ring) + "Z").join("");
  return {
    sides, // each with its place from back to front
    front: s("path", { d: outline, fill: color(1), stroke: color(1), "fill-rule": "evenodd" }),
    // a black edge around it, so that it never melts into what stands behind
    edges: [0, 0.5, 1].map((part) =>
      face(
        flat[0].map((p) => far(p, part)),
        { class: "edge" }
      )
    )
  };
}
export const inOrder = (sides) => sides.sort((a, b) => a[0] - b[0]).map(([, side]) => side);
