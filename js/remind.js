// The words of the reminders and of the daily log, and the times they are due.
import { START, at, countdown, dayKey, mode, deadline, label, nice, count, reportNo, span } from "./dates.js";
import { aimsOf, openToday, score, listOf, EMPTY } from "./engine.js";
import { LABS_NEEDED } from "./plan/study.js";

export const TIMES = {
  normal: { "15:00": "start", "19:00": "evening", "21:30": "last" },
  ramadan: { "10:00": "start", "19:00": "evening", "21:00": "last" },
  rest: {}
};

// The reminder due now, or up to twenty minutes ago: a computer that wakes up late still gets it.
export function due(now) {
  const key = dayKey(now);
  if (key < START) return null;
  const hit = Object.entries(TIMES[mode(key)]).find(([time]) => now >= at(key, time) && now < at(key, time) + 20 * 6e4);
  return hit ? hit[1] : null;
}

export function compose(kind, state, now, url = "") {
  const { s, list, open, left, minutes } = openToday(state, now);
  const jobs = open.map((t) => "- " + t.title).join("\n");
  const owed = s.overdue.length
    ? "Overdue: " +
      s.overdue
        .slice(0, 3)
        .map((t) => t.title)
        .join(", ") +
      (s.overdue.length > 3 ? " and more" : "") +
      "."
    : "";
  const aim = aimsOf(state).now;
  let parts;
  if (kind === "start") {
    parts = [
      "Orders for " + label(s.today) + ": " + count(list.length, "job") + ", about " + span(minutes),
      jobs,
      owed,
      aim ? "Milestone: " + aim.title + (aim.day ? ", " + countdown(s.today, aim.day) : "") + "." : "",
      "Orders close at 2200. Charlie Mike: " + count(s.streak, "day") + "."
    ];
  } else if (!open.length) {
    if (kind === "last") return "";
    parts = ["All orders done", "Charlie Mike: " + count(s.streak, "day") + ". The rest of the evening is yours."];
  } else {
    const tip = kind === "last" ? "Short on time? The post, the comments and the study keep Charlie Mike." : "";
    parts = [
      span(Math.max(0, Math.round(left / 6e4))) +
        " left, " +
        (list.length - open.length) +
        " of " +
        list.length +
        " done",
      jobs,
      tip
    ];
  }
  return [...parts, url].filter(Boolean).join("\n\n");
}

// log/<day>.md: what was done by 10 PM that day. Nothing done, no log.
export function logOf(raw, day) {
  const state = { ...EMPTY, ...raw },
    end = deadline(day);
  const done = Object.fromEntries(Object.entries(state.done).filter(([, mark]) => Date.parse(mark.at) <= end));
  const then = { ...state, done },
    list = listOf(then, day),
    finished = list.filter((t) => done[t.id]);
  if (!finished.length) return "";
  const s = score(then, end),
    line = ({ id }, text) => "- [" + (done[id] ? "x" : " ") + "] " + text;
  return (
    [
      "# SITREP " + reportNo(day) + ", " + nice(day) + " " + day.slice(0, 4),
      finished.length + " of " + count(list.length, "job") + " done by 10 PM in Dhaka.",
      list
        .flatMap((t) => [
          line(t, (t.kind === "post" ? "Post: " : "") + t.title),
          ...(t.labs || []).map((lab) => "  " + line(lab, "Lab " + lab.no + ", " + lab.title))
        ])
        .join("\n"),
      "Charlie Mike: " + count(s.streak, "day") + ". Web security labs so far: " + s.labs + " of " + LABS_NEEDED + "."
    ].join("\n\n") + "\n"
  );
}
