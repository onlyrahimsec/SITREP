// The home page. Its words are plain HTML in index.html, so they are there at once. This adds the pictures and the numbers.
import { title } from "../title.js";
import { board } from "../board.js";
import { aimsOf, listOf } from "../engine.js";
import { posts } from "./dispatches.js";
import { countdown, label, nice, season } from "../dates.js";

const STACKED = "(max-width: 60rem), (orientation: portrait) and (max-width: 75rem)"; // as in app.css

let map = null;
function open() {
  map = document.querySelector(".briefing-map");
  document.querySelector(".opening .scene").replaceChildren(title());
  // the map follows the text: it shows what the paragraph on the reading line is about
  const line = matchMedia(STACKED).matches ? 64 : 50;
  const watch = new IntersectionObserver(
    (seen) => seen.forEach((e) => e.isIntersecting && (map.dataset.show = e.target.dataset.show)),
    { rootMargin: -line + "% 0px " + (line - 100) + "% 0px" }
  );
  document.querySelectorAll(".step").forEach((el) => watch.observe(el));
}

const put = (id, text) => (document.getElementById(id).textContent = text);

export function view({ s, state, loaded }) {
  if (!map) open();
  const key = s.today,
    list = listOf(state, key),
    done = list.filter((t) => state.done[t.id]).length,
    { now: aim, reached } = aimsOf(state);
  put("now", loaded ? label(key) + ": " + done + " of " + list.length + " jobs done so far." : "\u00a0");
  put("aim", loaded && aim ? aim.title : "\u00a0");
  put("aim-day", loaded && aim && aim.day ? nice(aim.day, false) + ", " + countdown(key, aim.day) : "");
  put("door-orders", loaded ? done + " of " + list.length + " done" : "");
  put("door-campaign", label(key));
  const all = posts(key),
    out = all.filter(({ day }) => state.done[day + ":post"]).length;
  put("door-dispatches", loaded ? out + " of " + all.length + " out" : "");
  put("door-objectives", loaded ? reached.length + " reached" : "");

  const part = list.length ? done / list.length : 0;
  map.replaceChildren(
    board({ state, days: s.days, today: key, part, open: part === 1, lights: false, since: null, whole: season(key) })
      .el
  );
  return null; // nothing to put on the page, it is all there
}
