// Every change to the record is one small operation, and every operation becomes one commit.
// apply() checks it and returns the new record with the commit message, or throws.
import { dayKey, label, END } from "./dates.js";
import { tasksFor, goalOf } from "./plan/index.js";
import { EMPTY, LIGHT, canGoFull, canGoLight } from "./engine.js";

const DAY = /^20\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
const OWN = /^own-[a-z0-9]{8}$/;
const POST = /^https:\/\/(www\.)?linkedin\.com\/(posts|feed\/update|pulse)\/[\w%:.,~()/-]{3,300}$/;

const clean = (v, max) =>
  typeof v === "string"
    ? v
        .replace(/[\u0000-\u001f\u007f]/g, " ")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, max)
    : "";
function whole(v, max) {
  if (!Number.isInteger(v) || v < 0 || v > max) throw new Error("bad number");
  return v;
}
// A LinkedIn post address without its tracking part.
export const postLink = (v) => {
  const url = clean(v, 400).split(/[?#]/)[0];
  return POST.test(url) ? url : null;
};

export function find(state, id) {
  if (typeof id !== "string" || id.length > 40) return null;
  if (id.startsWith("goal:")) return DAY.test(id.slice(5)) ? goalOf(id.slice(5)) : null;
  if (OWN.test(id)) return state.own.find((t) => t.id === id) || null;
  const day = id.slice(0, 10);
  return DAY.test(day) ? [...tasksFor(day), ...LIGHT(day)].find((t) => t.id === id) || null : null;
}

export function apply(raw, op, now) {
  if (!op || typeof op !== "object") throw new Error("bad operation");
  const s = structuredClone({ ...EMPTY, ...raw });
  const today = dayKey(now),
    at = new Date(now).toISOString();
  const task = "id" in op ? find(s, op.id) : null;
  if ("id" in op && !task) throw new Error("no such job");
  if (task && task.kind !== "goal" && op.op !== "drop" && task.day > today) throw new Error("not yet");

  const saved = (message) => ({ state: s, message });
  const on = task ? label(task.day) + ": " : "";
  const name = task ? (task.kind === "post" ? "Post, " + task.title : task.title) : "";
  const finish = () => {
    s.done[op.id] = { at };
    if (task.kind === "study" && task.labs) s.labs.log[task.day] = task.labs;
  };

  switch (op.op) {
    case "start":
      if (!s.started) s.started = today;
      return saved("Start the plan");
    case "done":
      if (!s.done[op.id]) finish();
      return saved(task.kind === "goal" ? "Weekly objective reached: " + name : on + name);
    case "undo":
      delete s.done[op.id];
      delete s.count[op.id];
      if (task.kind === "study") delete s.labs.log[task.day];
      return saved(task.kind === "goal" ? "Weekly objective reopened: " + name : on + "Reopen, " + name);
    case "count": {
      if (!task.need) throw new Error("no counter");
      const n = whole(op.n, task.need);
      if (n) s.count[op.id] = n;
      else delete s.count[op.id];
      if (n < task.need) delete s.done[op.id];
      else if (!s.done[op.id]) finish();
      return saved(on + name + ", " + n + " of " + task.need);
    }
    case "labs":
      if (task.kind !== "study") throw new Error("not a study job");
      s.labs.log[task.day] = whole(op.n, 30);
      return saved(on + op.n + (op.n === 1 ? " lab" : " labs") + " done");
    case "link": {
      const url = op.url === "" ? "" : postLink(op.url);
      if (task.kind !== "post" || url === null) throw new Error("not a LinkedIn post");
      s.posts[task.day] = { ...s.posts[task.day], url };
      return saved(on + "Add the link to the post");
    }
    case "reach":
      if (task.kind !== "post") throw new Error("not a post");
      s.posts[task.day] = { ...s.posts[task.day], imp: whole(op.imp, 1e7), views: whole(op.views, 1e6) };
      return saved(on + "Add how far the post went");
    case "base":
      s.labs.base = whole(op.n, 400);
      return saved("Labs solved before the plan: " + op.n);
    case "light":
      if (!canGoLight(s, today)) throw new Error("once in seven days");
      s.light[today] = at;
      return saved(label(today) + ": Light duty");
    case "full": // light duty taken back, as long as none of its small jobs is done
      if (!canGoFull(s, today)) throw new Error("too late");
      delete s.light[today];
      return saved(label(today) + ": Back to the full list");
    case "own": {
      const title = clean(op.title, 100);
      const taken = s.own.some((t) => t.id === op.key);
      if (
        !title ||
        !DAY.test(op.day) ||
        op.day < today ||
        op.day > END ||
        !OWN.test(op.key) ||
        taken ||
        s.own.length >= 400
      )
        throw new Error("bad job");
      s.own.push({ id: op.key, day: op.day, title });
      return saved(label(op.day) + ": Add a job, " + title);
    }
    case "drop":
      if (!OWN.test(op.id)) throw new Error("only my own jobs");
      s.own = s.own.filter((t) => t.id !== op.id);
      delete s.done[op.id];
      return saved(on + "Remove a job, " + name);
    case "metrics":
      s.metrics[today] = {
        search: whole(op.search, 1e5),
        pentester: whole(op.pentester, 1e5),
        viewers: whole(op.viewers, 1e6),
        comments: whole(op.comments, 1e4)
      };
      return saved(label(today) + ": LinkedIn numbers for the week");
    default:
      throw new Error("unknown operation");
  }
}
