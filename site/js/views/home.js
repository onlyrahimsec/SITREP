// The home page. Its words are plain HTML in index.html, so they are there at once. This adds the pictures and the numbers.
import { stack } from "../stack.js";
import { board } from "../board.js";
import { aimsOf, listOf } from "../engine.js";
import { posts } from "./dispatches.js";
import { countdown, label, nice, season } from "../dates.js";

const STACKED = "(max-width: 60rem), (orientation: portrait) and (max-width: 75rem)"; // as in app.css

const narrow = matchMedia("(max-width: 40rem)");
let map = null,
  shown = null; // the picture of today, and what it was drawn from
function open(draw) {
  narrow.addEventListener("change", draw); // a phone that is turned around
  map = document.querySelector(".briefing-map");
  // the map follows the text: it shows what the paragraph on the reading line is about
  const line = matchMedia(STACKED).matches ? 64 : 50;
  const watch = new IntersectionObserver(
    (seen) => seen.forEach((e) => e.isIntersecting && (map.dataset.show = e.target.dataset.show)),
    { rootMargin: -line + "% 0px " + (line - 100) + "% 0px" }
  );
  document.querySelectorAll(".step").forEach((el) => watch.observe(el));
}

// Today's jobs lie closed until the record is here. Then they open, once in a visit.
const SEEN = "sitrep-opened",
  OPENING = 2200; // milliseconds
let opened = Boolean(sessionStorage.getItem(SEEN));
function today({ s, state, loaded, now }, list) {
  const key = s.today,
    look = JSON.stringify([key, narrow.matches, loaded, list.map((t) => t.title), loaded && [state.done, state.count]]);
  if (shown && shown.look === look) return;
  const picture = stack({ key, list, state, loaded, now, narrow: narrow.matches }),
    { el } = picture;
  shown = { look, ...picture };
  if (!opened) el.classList.add("closed");
  document.querySelector(".today").replaceChildren(el);
  if (opened || !loaded) return;
  opened = true;
  sessionStorage.setItem(SEEN, "yes");
  el.classList.add("opening-up");
  setTimeout(() => el.classList.remove("opening-up"), OPENING);
  el.getBoundingClientRect(); // closed is on the page first
  el.classList.remove("closed");
}
export const tick = (now) => shown && shown.move(now);

const put = (id, text) => (document.getElementById(id).textContent = text);

export function view({ s, state, loaded, now, draw }) {
  if (!map) open(draw);
  const key = s.today,
    list = listOf(state, key),
    done = list.filter((t) => state.done[t.id]).length,
    { now: aim, reached } = aimsOf(state);
  today({ s, state, loaded, now }, list);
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
