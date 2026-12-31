// h("p", { class: "x", text: "y" }, child): builds elements. Text is always plain text, never HTML.
const NS = "http://www.w3.org/2000/svg",
  SVG = new Set(["svg", "path"]);
const curly = (text) => String(text).replace(/'/g, "\u2019"); // the plan is typed with straight apostrophes

export function h(tag, props, ...kids) {
  const el = SVG.has(tag) ? document.createElementNS(NS, tag) : document.createElement(tag);
  for (const [name, value] of Object.entries(props || {})) {
    if (value === null || value === undefined || value === false) continue;
    if (name === "text") el.textContent = curly(value);
    else if (name === "style") for (const [a, b] of Object.entries(value)) el.style.setProperty(a, b);
    else if (name.startsWith("on")) el.addEventListener(name.slice(2), value);
    else if (name === "value") el.value = value;
    else el.setAttribute(name, value === true ? "" : value);
  }
  const shown = kids.flat(Infinity).filter((kid) => kid !== null && kid !== undefined && kid !== false);
  el.append(...shown.map((kid) => (typeof kid === "string" ? curly(kid) : kid)));
  return el;
}

export const button = (text, onclick, look = "") =>
  h("button", { type: "button", class: ("btn " + look).trim(), text, onclick });
export const link = (href, text, look = "") =>
  h("a", { href, class: look || null, text, rel: href.startsWith("http") ? "noopener" : null });

let timer = 0;
export function toast(text, bad = false) {
  const box = document.getElementById("toast");
  box.textContent = curly(text);
  box.className = bad ? "on bad" : "on";
  clearTimeout(timer);
  timer = setTimeout(() => {
    box.className = "";
  }, 2800);
}
export const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
