// The rules of the game: points, penalties, streak, shields, levels, medals and milestones.
// No page and no network in here, so the site, the reminders and the tests all get the same answer from the same record.
import { START, EID, EXAM, addDays, daysOf, dayKey, dayNo, deadline, diff, mode } from "./dates.js";
import { tasksFor, goalOf, GOALS, CARRY } from "./plan/index.js";
import { FIRST } from "./plan/milestones.js";
import { postOf } from "./plan/posts.js";
import { LABS_NEEDED } from "./plan/study.js";

export const EMPTY = {
  v: 1,
  started: null,
  done: {},
  count: {},
  light: {},
  own: [], // jobs I added to a day
  aims: [], // milestones I added
  labs: { base: 0, log: {} },
  metrics: {},
  posts: {}
};
export const PENALTY = 0.2; // share of a job's points, for each night it was late
export const LATE = 0.5; // share of a job's points when it is done after 10 PM
export const MAX_SHIELDS = 2;

export const LEVELS = [
  [0, "Recon"],
  [300, "Scanning"],
  [800, "Enumeration"],
  [1500, "First finding"],
  [2400, "Initial access"],
  [3500, "Foothold"],
  [4800, "Privilege escalation"],
  [6300, "Lateral movement"],
  [8000, "Persistence"],
  [9800, "Domain admin"],
  [11800, "Root"]
];
const BEYOND = 2500; // after Root every step is as long as the one before
export const levelAt = (n) =>
  LEVELS[n] || [LEVELS[LEVELS.length - 1][0] + (n + 1 - LEVELS.length) * BEYOND, "Prestige " + (n + 1 - LEVELS.length)];

// A light day: three small jobs instead of the whole list, once in seven days.
export const LIGHT = (key) =>
  [
    ["lpost", "A two-line post", 5],
    ["lcomment", "One comment", 3],
    ["lstudy", "15 minutes of video", 15]
  ]
    .filter(([kind]) => kind !== "lpost" || postOf(key))
    .map(([kind, title, min]) => ({ id: key + ":" + kind, day: key, kind, title, xp: 10, min, core: true }));
export const canGoLight = (state, key) =>
  !state.light[key] && !Object.keys(state.light).some((d) => d < key && diff(d, key) < 7);
export const canGoFull = (state, key) => Boolean(state.light[key]) && !LIGHT(key).some((t) => state.done[t.id]);

// What was already finished before the day went light still counts, and replaces its small version.
function lightList(state, key) {
  const did = tasksFor(key).filter((t) => state.done[t.id]);
  return [...did, ...LIGHT(key).filter((t) => !did.some((d) => "l" + d.kind === t.kind))];
}
export const listOf = (state, key) => [
  ...(state.light[key] ? lightList(state, key) : tasksFor(key)),
  ...state.own.filter((t) => t.day === key).map((t) => ({ ...t, kind: "own", xp: 10, min: 15, core: false, own: true }))
];

// My milestones: what is still open in the order I go for it, what has a date first, and what I reached, the newest first.
export const AIM = 200; // points for a milestone
export function aimsOf(raw) {
  const state = { ...EMPTY, ...raw };
  const all = [...state.aims.map((aim) => ({ ...aim, own: true })), ...FIRST].map((aim) => ({
    ...aim,
    kind: "aim",
    xp: AIM,
    at: (state.done[aim.id] || {}).at || null
  }));
  const open = all.filter((aim) => !aim.at).sort((a, b) => (a.day || "9999").localeCompare(b.day || "9999"));
  const reached = all.filter((aim) => aim.at).sort((a, b) => b.at.localeCompare(a.at));
  return { all, open, reached, now: open[0] || null };
}

// Holiday nights between a missed job and now. They cost nothing, and the job waits.
const HOLIDAYS = EID.flatMap(([from, to]) => daysOf(from, to));
const holidays = (day, until) => HOLIDAYS.filter((d) => d > day && deadline(d) < until).length;

export function score(raw, now) {
  const state = { ...EMPTY, ...raw };
  const today = dayKey(now),
    begun = Boolean(state.started);
  const first = begun && state.started > START ? state.started : START;
  const days = {},
    overdue = [],
    lost = [],
    kinds = {};
  let xp = 0,
    penalty = 0,
    streak = 0,
    best = 0,
    shields = 0,
    finished = 0,
    onTime = 0;

  // What one job is worth now, and whether it still comes back.
  function settle(t) {
    const end = deadline(t.day),
      mark = state.done[t.id],
      until = mark ? Date.parse(mark.at) : now,
      carry = CARRY[t.kind] || 3;
    const free = until <= end || t.optional || t.own;
    const late = free ? 0 : 1 + Math.floor((until - end) / 864e5) - holidays(t.day, until);
    if (mark) {
      xp += late ? Math.round(t.xp * LATE) : t.xp;
      finished++;
      if (!late) onTime++;
      kinds[t.kind] = (kinds[t.kind] || 0) + (t.need || 1);
    }
    penalty += Math.min(late, carry) * Math.ceil(t.xp * PENALTY);
    return { done: Boolean(mark), gone: !mark && late > carry };
  }

  for (let key = first; begun && key <= today; key = addDays(key, 1)) {
    const list = listOf(state, key),
      core = list.filter((t) => t.core);
    const rest = mode(key) === "rest",
      closed = now > deadline(key);
    let done = 0;
    for (const t of list) {
      const s = settle(t);
      if (s.done) done++;
      else if (key < today && !t.optional) (s.gone ? lost : overdue).push({ ...t, late: diff(key, today) });
    }
    const kept = core.filter((t) => state.done[t.id] && Date.parse(state.done[t.id].at) <= deadline(key)).length;
    const ok = !rest && core.length > 0 && kept === core.length;
    let shield = false;
    if (ok) {
      streak++;
      best = Math.max(best, streak);
      if (streak % 7 === 0) shields = Math.min(MAX_SHIELDS, shields + 1);
    } else if (closed && !rest) {
      shield = shields > 0 && streak > 0;
      if (shield) shields--;
      else streak = 0;
    }
    days[key] = {
      done,
      total: list.length,
      ok,
      rest,
      shield,
      closed,
      light: Boolean(state.light[key]),
      ratio: list.length ? done / list.length : 0
    };
  }

  for (const saturday of Object.keys(GOALS)) {
    const goal = goalOf(saturday);
    if (!state.done[goal.id]) continue;
    xp += goal.xp;
    kinds.goal = (kinds.goal || 0) + 1;
  }
  kinds.aim = aimsOf(state).reached.length;
  xp += kinds.aim * AIM;
  let level = 0;
  while (xp >= levelAt(level + 1)[0]) level++;
  const [floor, levelName] = levelAt(level),
    next = levelAt(level + 1)[0];
  const labs = (state.labs.base || 0) + Object.values(state.labs.log || {}).reduce((a, n) => a + n, 0);
  const s = {
    today,
    begun,
    days,
    overdue,
    lost,
    xp,
    penalty,
    streak,
    best,
    shields,
    finished,
    onTime,
    kinds,
    labs,
    level,
    levelName,
    toNext: next - xp,
    levelPart: (xp - floor) / (next - floor)
  };
  return { ...s, medals: MEDALS.map(([name, test]) => ({ name, got: Boolean(test(s, state)) })) };
}

export const MEDALS = [
  ["First job done", (s) => s.finished > 0],
  ["7 days Charlie Mike", (s) => s.best >= 7],
  ["A whole list in one day", (s) => Object.values(s.days).some((d) => d.total > 3 && d.done === d.total)],
  ["10 people messaged", (s) => (s.kinds.dm || 0) + (s.kinds.recruiter || 0) >= 10],
  ["First milestone", (s) => s.kinds.aim >= 1],
  ["21 days Charlie Mike", (s) => s.best >= 21],
  ["100 comments", (s) => (s.kinds.comment || 0) >= 100],
  ["20 applications", (s) => (s.kinds.apply || 0) >= 20],
  ["100 labs", (s) => s.labs >= 100],
  ["5 weekly objectives", (s) => (s.kinds.goal || 0) >= 5],
  ["All " + LABS_NEEDED + " labs", (s) => s.labs >= LABS_NEEDED],
  ["BSCP exam taken", (s, state) => Boolean(state.done[EXAM + ":study"])],
  ["5 milestones", (s) => s.kinds.aim >= 5],
  ["100 days Charlie Mike", (s) => s.best >= 100],
  ["1,000 jobs done", (s) => s.finished >= 1000],
  ["A year on the list", (s) => s.begun && dayNo(s.today) > 365]
];

// What is still open today, for the header and the reminders.
export function openToday(raw, now) {
  const state = { ...EMPTY, ...raw },
    s = score(state, now),
    list = listOf(state, s.today);
  const open = list.filter((t) => !state.done[t.id]);
  return { s, list, open, left: deadline(s.today) - now, minutes: open.reduce((a, t) => a + t.min, 0) };
}
