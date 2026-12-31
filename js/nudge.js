// Desktop notifications from a pinned tab, for me only. Off until I turn them on. Phones do not allow this from a page.
import { compose, due } from "./remind.js";
import { dayKey } from "./dates.js";

const KEY = "track-nudge";
const read = () => JSON.parse(localStorage.getItem(KEY) || "{}");
const write = (value) => localStorage.setItem(KEY, JSON.stringify(value));

export const can = () => "Notification" in window && !/Android|iPhone|iPad/i.test(navigator.userAgent);
export const isOn = () => can() && Notification.permission === "granted" && read().on === true;
export async function turn(on) {
  if (on && (await Notification.requestPermission()) !== "granted") return false;
  write({ ...read(), on });
  return true;
}
export function show(text) {
  const [title, ...rest] = text.split("\n");
  const note = new Notification(title, {
    body: rest.join("\n").trim().slice(0, 300),
    icon: "./brand/icon-192.png",
    tag: "track"
  });
  note.onclick = () => {
    window.focus();
    note.close();
  };
}
// Called by the page's clock. Each reminder fires once a day.
export function nudge(state, now) {
  const kind = isOn() && due(now),
    mark = dayKey(now) + " " + kind,
    old = read();
  if (!kind || old.last === mark) return;
  write({ ...old, last: mark });
  const text = compose(kind, state, now);
  if (text) show(text);
}
