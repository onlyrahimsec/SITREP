// A stand-in browser and a stand-in GitHub, both in memory. No test touches the network.
import { EMPTY } from "../site/js/engine.js";
import { tasksFor } from "../site/js/plan/index.js";
import { START, addDays } from "../site/js/dates.js";

export const time = (text) => Date.parse(text + "+06:00");
export const KEY = "github_pat_" + "a1B2c3D4e5".repeat(5);

export const range = (n, from = START) => Array.from({ length: n }, (_, i) => addDays(from, i));
// A record with every job of these days done at the same time of day.
export function doneOn(days, hour = "20:00:00") {
  const marks = days.flatMap((day) =>
    tasksFor(day).map((t) => [t.id, { at: new Date(time(day + "T" + hour)).toISOString() }])
  );
  return { ...EMPTY, started: days[0], done: Object.fromEntries(marks) };
}

function storage() {
  const items = new Map();
  return {
    getItem: (k) => items.get(k) ?? null,
    setItem: (k, v) => items.set(k, String(v)),
    removeItem: (k) => items.delete(k)
  };
}

export function browser() {
  globalThis.localStorage = storage();
  globalThis.sessionStorage = storage();
  globalThis.addEventListener = () => {};
}

export function github(record = {}) {
  const files = new Map([["data/state.json", { text: JSON.stringify(record), sha: "v0" }]]);
  const world = {
    files,
    commits: [],
    clashes: 0,
    status: 0,
    record: () => JSON.parse(files.get("data/state.json").text)
  };
  let n = 0;
  const reply = (body, status = 200) => new Response(JSON.stringify(body), { status });
  globalThis.fetch = async (address, init = {}) => {
    const url = new URL(address),
      path = url.pathname.replace("/repos/onlyrahimsec/SITREP", "").replace("/contents/", "");
    if (world.status < 0) throw new TypeError("no network");
    if (url.host === "raw.githubusercontent.com") return new Response(files.get("data/state.json").text);
    if (world.status) return reply({}, world.status);
    if (init.headers.Authorization !== "Bearer " + KEY) return reply({}, 401);
    if (!path) return reply({ permissions: { push: true } });
    const file = files.get(path);
    if (init.method !== "PUT") {
      const inside = [...files.keys()].filter((name) => name.startsWith(path + "/"));
      if (inside.length) return reply(inside.map((name) => ({ name: name.split("/").pop() })));
      return file ? reply({ content: Buffer.from(file.text).toString("base64"), sha: file.sha }) : reply({}, 404);
    }
    const body = JSON.parse(init.body);
    if (world.clashes-- > 0 || (file && file.sha) !== body.sha) return reply({}, 409);
    files.set(path, { text: Buffer.from(body.content, "base64").toString(), sha: "v" + ++n });
    world.commits.push(body.message);
    return reply({ content: { sha: "v" + n } });
  };
  return world;
}
