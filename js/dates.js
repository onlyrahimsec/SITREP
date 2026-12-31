// Dates in Dhaka time (UTC+6, no daylight saving). A day is a key like "2027-01-05".
const DHAKA = 6 * 3600e3;
const DAY = 864e5;

export const START = "2027-01-01";
export const END = "2027-03-31";
export const CHALLENGE = "2026-11-22"; // Day 1 of the Career Crackerz 90-day challenge
export const EXAM = "2027-03-25"; // the planned BSCP date
export const RAMADAN = ["2027-02-09", "2027-03-10"]; // expected, the moon decides
export const EID = ["2027-03-11", "2027-03-13"];

export const dayKey = (ms) => new Date(ms + DHAKA).toISOString().slice(0, 10);
export const clockOf = (ms) => new Date(ms + DHAKA).toISOString().slice(11, 16);
export const addDays = (key, n) => new Date(Date.parse(key + "T00:00:00Z") + n * DAY).toISOString().slice(0, 10);
export const diff = (a, b) => Math.round((Date.parse(b + "T00:00:00Z") - Date.parse(a + "T00:00:00Z")) / DAY);
export const dow = (key) => new Date(key + "T00:00:00Z").getUTCDay();
export const at = (key, time) => Date.parse(key + "T" + time + ":00+06:00");
export const deadline = (key) => at(key, "22:00");

export const mode = (key) => {
  if (key >= EID[0] && key <= EID[1]) return "rest";
  return key >= RAMADAN[0] && key <= RAMADAN[1] ? "ramadan" : "normal";
};
export const challengeDay = (key) => {
  const n = diff(CHALLENGE, key) + 1;
  return n >= 1 && n <= 90 ? n : 0;
};
// The number of the daily report. It follows the challenge and keeps counting after Day 90.
export const reportNo = (key) => String(diff(CHALLENGE, key) + 1).padStart(3, "0");
export const planDay = (key) => (key >= START && key <= END ? diff(START, key) + 1 : 0);

export const DOW = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
export const MONTH = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December"
];
export const nice = (key, withDay = true) => {
  const [, m, d] = key.split("-").map(Number);
  return (withDay ? DOW[dow(key)] + ", " : "") + d + " " + MONTH[m - 1];
};
// "Day 45" during the challenge, "5 March" after it.
export const label = (key) => (challengeDay(key) ? "Day " + challengeDay(key) : nice(key, false));

export const count = (n, one, many = one + "s") => n.toLocaleString("en-GB") + " " + (n === 1 ? one : many);
export const span = (minutes) => {
  const h = Math.floor(minutes / 60),
    m = minutes % 60;
  return [h && count(h, "hour"), (m || !h) && count(m, "minute")].filter(Boolean).join(" ");
};
