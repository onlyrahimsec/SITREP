// h("p", { class: "x", text: "y" }, child): builds elements. Text is always plain text, never HTML.
const curly = (text) => String(text).replace(/'/g, "\u2019"); // the plan is typed with straight apostrophes

export function h(tag, props, ...kids) {
  const el = document.createElement(tag);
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

// The same for the parts of a picture: s("polygon", { points: "0,0 4,2" })
export function s(tag, props, ...kids) {
  const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [name, value] of Object.entries(props || {})) {
    if (value === null || value === undefined || value === false) continue;
    if (name === "style") for (const [a, b] of Object.entries(value)) el.style.setProperty(a, b);
    else el.setAttribute(name, value);
  }
  el.append(...kids.flat(Infinity).filter(Boolean));
  return el;
}

// A section across the page: its title and a note on the left, the content on the right.
export const band = (title, note, content, look = "") =>
  h(
    "section",
    { class: ("band " + look).trim() },
    h("div", { class: "about" }, h("h2", { text: title }), note),
    h("div", { class: "content" }, content)
  );

export const button = (text, onclick, look = "") =>
  h("button", { type: "button", class: ("btn " + look).trim(), text, onclick });
export const link = (href, text, look = "") =>
  h("a", { href, class: look || null, text, rel: href.startsWith("http") ? "noopener" : null });

// A line at the bottom of the page. With undo it stays longer and has a button.
let timer = 0;
export function toast(text, bad = false, undo = null, time = 2800) {
  const box = document.getElementById("toast"),
    back = () => {
      hush();
      undo();
    };
  box.replaceChildren(h("span", { text }), undo ? h("button", { type: "button", text: "Undo", onclick: back }) : "");
  box.className = "on" + (bad ? " bad" : "");
  clearTimeout(timer);
  timer = setTimeout(hush, time);
}
export function hush() {
  clearTimeout(timer);
  document.getElementById("toast").className = "";
}
export const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
