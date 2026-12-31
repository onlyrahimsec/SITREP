// The record is a file in this repository. Everyone can read it. Writing takes my key, and every write is a commit.
const NAME = "onlyrahimsec/SITREP";
export const HOME = "https://github.com/" + NAME;
const RAW = "https://raw.githubusercontent.com/" + NAME + "/main/";
const API = "https://api.github.com/repos/" + NAME;
export const RECORD = "data/state.json";

const encode = (text) => {
  let out = "";
  for (const byte of new TextEncoder().encode(text)) out += String.fromCharCode(byte);
  return btoa(out);
};
const decode = (b64) => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\s/g, "")), (c) => c.charCodeAt(0)));

// For visitors: the copy GitHub serves, at most five minutes old, or the one published with the site.
export async function look() {
  for (const url of [RAW + RECORD, "./" + RECORD]) {
    try {
      const res = await fetch(url, { cache: "no-cache" });
      if (res.ok) return await res.json();
    } catch {
      // try the next one
    }
  }
  throw new Error("offline");
}

async function call(key, path, init = {}) {
  const headers = {
    Accept: "application/vnd.github+json",
    Authorization: "Bearer " + key,
    "X-GitHub-Api-Version": "2022-11-28"
  };
  const res = await fetch(API + path, { cache: "no-store", ...init, headers });
  if (res.status === 401 || (res.status === 403 && res.headers.get("x-ratelimit-remaining") !== "0"))
    throw new Error("key");
  return res;
}

export async function read(key, path) {
  const res = await call(key, "/contents/" + path + "?ref=main");
  if (res.status === 404) return { text: "", sha: null };
  if (!res.ok) throw new Error("github " + res.status);
  const file = await res.json();
  return { text: decode(file.content), sha: file.sha };
}

// Gives the new version of the file, or null when someone else changed it in between.
export async function write(key, path, text, sha, message) {
  const body = JSON.stringify({ message, branch: "main", content: encode(text), ...(sha ? { sha } : {}) });
  const res = await call(key, "/contents/" + path, { method: "PUT", body });
  if (res.status === 409 || res.status === 422) return null;
  if (!res.ok) throw new Error("github " + res.status);
  return (await res.json()).content.sha;
}

export async function filesIn(key, folder) {
  const res = await call(key, "/contents/" + folder + "?ref=main");
  if (res.status === 404) return [];
  if (!res.ok) throw new Error("github " + res.status);
  return (await res.json()).map((file) => file.name);
}

export async function canWrite(key) {
  const res = await call(key, "");
  return res.ok && Boolean(((await res.json()).permissions || {}).push);
}
