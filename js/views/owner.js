// My own page: sign in on this device, and the few settings that visitors don't need.
import { h, button, link, toast } from "../dom.js";
import { can, isOn, turn, show } from "../nudge.js";
import * as key from "../key.js";
import { canWrite } from "../repo.js";
import { picture } from "../lock.js";

// GitHub's own form, already filled in: the name, 120 days, and Contents to read and write.
const NEW_KEY =
  "https://github.com/settings/personal-access-tokens/new?name=SITREP&description=Lets+me+tick+my+daily+jobs+on+the+SITREP+site&expires_in=120&contents=write";

const secret = (id, label, extra = {}) =>
  h(
    "label",
    null,
    h("span", { text: label }),
    h("input", { id, type: "password", autocomplete: "off", required: true, ...extra })
  );

function form(fields, action, work) {
  const send = h("button", { class: "btn lime", text: action });
  const submit = async (e) => {
    e.preventDefault();
    send.disabled = true;
    await work(...[...e.target.elements].map((el) => el.value.trim()));
    send.disabled = false;
  };
  return h("form", { class: "fields tall", onsubmit: submit }, fields, send);
}

function signIn({ reload }) {
  const work = async (value, passphrase) => {
    if (!key.looksRight(value)) return toast("That is not a fine-grained GitHub key. It starts with github_pat_", true);
    if (!(await canWrite(value).catch(() => false))) return toast("This key can't write to the repository", true);
    await key.seal(value, passphrase);
    toast("Signed in");
    return reload();
  };
  return [
    h("p", {
      class: "lead",
      text: "This page is for me. Everything on the site is already open to read, so visitors don't need it."
    }),
    form(
      [
        secret("key", "Fine-grained GitHub key"),
        secret("passphrase", "A passphrase for this device, 10 characters or more", { minlength: 10 })
      ],
      "Sign in",
      work
    ),
    h(
      "section",
      null,
      h("h2", { text: "Where the key comes from" }),
      h(
        "ol",
        { class: "steps" },
        h(
          "li",
          null,
          link(NEW_KEY, "Open GitHub's form"),
          ". The name, 120 days and the one permission are filled in."
        ),
        h("li", { text: "Under Repository access choose Only select repositories, then SITREP." }),
        h("li", { text: "Press Generate token, copy it, and paste it above." })
      ),
      h("p", {
        class: "muted",
        text: "The key can change this one repository and nothing else. It is encrypted with the passphrase, stays in this browser, and is sent to api.github.com only."
      })
    )
  ];
}

function locked({ reload, draw }) {
  const work = async (passphrase) => {
    if (!(await key.unlock(passphrase))) return toast("Wrong passphrase", true);
    toast("Unlocked");
    return reload();
  };
  const forget = () => {
    key.forget();
    draw();
  };
  return [
    h("p", { class: "lead", text: "The key on this device is locked." }),
    form([secret("passphrase", "Passphrase")], "Unlock", work),
    button("Forget the key on this device", forget, "small quiet")
  ];
}

function settings({ state, act, draw, reload }) {
  const base = h("input", {
    id: "base",
    type: "number",
    min: 0,
    max: 400,
    inputmode: "numeric",
    value: state.labs.base || 0,
    "aria-label": "Labs solved before the plan"
  });
  const saveBase = (e) => {
    e.preventDefault();
    act({ op: "base", n: Math.round(Number(base.value) || 0) });
  };
  const notify = async () => {
    const on = !isOn();
    if (!(await turn(on))) return toast("Chrome did not allow notifications for this site", true);
    if (on) show("SITREP\nNotifications are on.");
    return draw();
  };
  const copy = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(state, null, 1)], { type: "application/json" }));
    h("a", { href: url, download: "sitrep-record.json" }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const leave = (how) => () => {
    how();
    reload();
  };
  return [
    h("p", { class: "lead", text: "Signed in. Today's orders can be ticked, and every tick is a commit." }),
    h(
      "section",
      null,
      h("h2", { text: "Labs solved before the plan" }),
      h("p", { class: "muted", text: "Apprentice and Practitioner labs together, from the PortSwigger dashboard." }),
      h("form", { class: "row", onsubmit: saveBase }, base, h("button", { class: "btn small", text: "Save" }))
    ),
    can()
      ? h(
          "section",
          null,
          h("h2", { text: "Desktop notifications" }),
          h("p", {
            class: "muted",
            text: "Three a day, while the site is open in a pinned tab: 9 AM, 7 PM and 9:30 PM. In Ramadan 10 AM, 7 PM and 9 PM."
          }),
          button(isOn() ? "Turn off" : "Turn on", notify)
        )
      : null,
    h(
      "section",
      null,
      h("h2", { text: "This device" }),
      h(
        "div",
        { class: "row" },
        button("Download the record", copy),
        button("Lock", leave(key.lock)),
        button("Forget the key", leave(key.forget), "quiet")
      )
    )
  ];
}

export function view(ctx) {
  return h(
    "div",
    { class: "gate" },
    h("div", null, h("h1", { text: "Owner" }), ctx.owner ? settings(ctx) : key.isSealed() ? locked(ctx) : signIn(ctx)),
    h("figure", null, picture(ctx.owner))
  );
}
