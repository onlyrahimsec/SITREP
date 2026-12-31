// Sends what is still open to my phone. Runs on a schedule from .github/workflows/remind.yml.
// A channel is off until its secrets are set: TG_TOKEN and TG_CHAT for Telegram; WA_TOKEN, WA_PHONE_ID, WA_TO and
// WA_TEMPLATE for WhatsApp (Meta's Cloud API, with an approved template that has one {{1}} in its body).
import { readFileSync } from "node:fs";
import { compose, TIMES } from "../site/js/remind.js";
import { dayKey, mode, planDay } from "../site/js/dates.js";

const SITE = "https://onlyrahimsec.github.io/SITREP/orders";
const now = Date.now(),
  today = dayKey(now),
  { SCHEDULED, TG_TOKEN, TG_CHAT, WA_TOKEN, WA_PHONE_ID, WA_TO, WA_TEMPLATE } = process.env;

// The workflow says which reminder it is, because GitHub can start it late. A run by hand sends the evening one.
const kind = SCHEDULED ? TIMES[mode(today)][SCHEDULED] : "evening";
const state = JSON.parse(readFileSync(new URL("../data/state.json", import.meta.url), "utf8"));
const text = kind && planDay(today) ? compose(kind, state, now, SITE) : "";

async function send(name, url, body, headers = {}) {
  const init = {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body)
  };
  const res = await fetch(url, init);
  console.log(name + ": " + (res.ok ? "sent" : "refused, " + res.status));
  if (!res.ok) process.exitCode = 1;
}

if (text && TG_TOKEN && TG_CHAT) {
  const body = { chat_id: TG_CHAT, text, link_preview_options: { is_disabled: true } };
  await send("Telegram", "https://api.telegram.org/bot" + TG_TOKEN + "/sendMessage", body);
}
if (text && WA_TOKEN && WA_PHONE_ID && WA_TO && WA_TEMPLATE) {
  const line = text.replace(/\s*\n+\s*/g, ", ").slice(0, 900); // a template takes no line breaks
  const template = {
    name: WA_TEMPLATE,
    language: { code: "en" },
    components: [{ type: "body", parameters: [{ type: "text", text: line }] }]
  };
  const body = { messaging_product: "whatsapp", to: WA_TO, type: "template", template };
  await send("WhatsApp", "https://graph.facebook.com/v26.0/" + WA_PHONE_ID + "/messages", body, {
    Authorization: "Bearer " + WA_TOKEN
  });
}
