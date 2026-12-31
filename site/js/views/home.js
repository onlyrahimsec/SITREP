// The home page. Its words are plain HTML in index.html, so they are there at once. This adds the pictures and the numbers.
import { title } from "../title.js";
import { board } from "../board.js";
import { listOf } from "../engine.js";
import { tasksFor } from "../plan/index.js";
import { POSTS } from "../plan/posts.js";
import { LABS_NEEDED } from "../plan/study.js";
import { END, EXAM, START, challengeDay, diff, planDay } from "../dates.js";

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
    list = key < START ? tasksFor(START) : listOf(state, key),
    done = list.filter((t) => state.done[t.id]).length,
    on = key >= START && key <= END;
  const day = challengeDay(key) ? "Day " + challengeDay(key) : key <= EXAM ? "D-" + diff(key, EXAM) : "Today";
  put("now", loaded && on ? day + ": " + done + " of " + list.length + " jobs done so far." : "\u00a0");
  put("door-orders", loaded && on ? done + " of " + list.length + " done" : "");
  put("door-campaign", on ? "Day " + planDay(key) + " of 90" : "");
  const out = POSTS.filter(([d]) => state.done[d + ":post"]).length;
  put("door-dispatches", loaded ? out + " of " + POSTS.length + " out" : "");
  put("door-objectives", loaded ? s.labs + " of " + LABS_NEEDED + " labs" : "");

  const part = on && list.length ? done / list.length : 0;
  map.replaceChildren(
    board({ state, days: s.days, today: key, part, open: part === 1, lights: false, since: null, whole: true }).el
  );
  return null; // nothing to put on the page, it is all there
}
