// The RahimSec padlock. Its shackle rises as the day's jobs get done, and it opens when the last one is.
import { h, calm } from "./dom.js";

const SHACKLE = "M82 411V315A296 296 0 0 1 674 315V411H581V315A203 203 0 0 0 175 315V411Z";
const BODY = [
  "M16 722H109V812A103 103 0 0 0 212 915H254V1008H212A196 196 0 0 1 16 812Z",
  "M312 1008V915H544A103 103 0 0 0 647 812C647 752 590 716 503 672L543 602C590 622 622 640 647 664V510A46.5 46.5 0 0 1 740 510V812A196 196 0 0 1 544 1008Z"
];
const LETTER =
  "M47 452H350A131.5 131.5 0 0 1 379 712L484 870H376L271 719H182V634H350A50.5 50.5 0 0 0 350 533H47A40.5 40.5 0 0 1 47 452Z";

export function padlock(part, open) {
  const lift = open ? -150 : -70 * part,
    turn = open ? " rotate(-9deg)" : "";
  return h(
    "svg",
    {
      viewBox: "-10 -170 776 1200",
      class: "lock" + (open ? " open" : ""),
      role: "img",
      "aria-label": open ? "Padlock, open" : "Padlock, closed"
    },
    h("path", { class: "shackle", d: SHACKLE, style: { transform: "translateY(" + lift + "px)" + turn } }),
    BODY.map((d) => h("path", { class: "body", d })),
    h("path", { class: "letter", d: LETTER })
  );
}

export function sparks(host) {
  if (calm()) return;
  for (let i = 0; i < 26; i++) {
    const angle = (i / 26) * Math.PI * 2,
      far = 90 + (i % 5) * 26;
    const style = {
      "--x": Math.cos(angle) * far + "px",
      "--y": Math.sin(angle) * far + "px",
      "--d": (i % 4) * 40 + "ms"
    };
    const spark = h("i", { class: "spark", style });
    host.append(spark);
    setTimeout(() => spark.remove(), 1300);
  }
}
