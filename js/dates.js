// Dates in Dhaka time (UTC+6, no daylight saving). A day is a key like "2027-01-05".
const DHAKA = 6 * 3600e3;
const DAY = 864e5;

export const START = "2027-01-01"; // Day 1. There is no last day
export const PLANNED = "2027-03-31"; // written out day by day up to here, after that the weekly routine goes on
export const CHALLENGE = "2026-11-22"; // Day 1 of Career Crackerz, which has its own count and its own end
export const EXAM = "2027-03-25"; // the planned BSCP date
// Expected dates, the moon decides.
export const RAMADAN = [["2027-02-09", "2027-03-10"]];
export const EID = [
  ["2027-03-11", "2027-03-13"],
  ["2027-05-17", "2027-05-19"]
];

export const dayKey = (ms) => new Date(ms + DHAKA).toISOString().slice(0, 10);
export const clockOf = (ms) => new Date(ms + DHAKA).toISOString().slice(11, 16);
export const addDays = (key, n) => new Date(Date.parse(key + "T00:00:00Z") + n * DAY).toISOString().slice(0, 10);
export const diff = (a, b) => Math.round((Date.parse(b + "T00:00:00Z") - Date.parse(a + "T00:00:00Z")) / DAY);
export const dow = (key) => new Date(key + "T00:00:00Z").getUTCDay();
export const at = (key, time) => Date.parse(key + "T" + time + ":00+06:00");
export const deadline = (key) => at(key, "22:00");

const inside = (key, spans) => spans.some(([from, to]) => key >= from && key <= to);
export const mode = (key) => (inside(key, EID) ? "rest" : inside(key, RAMADAN) ? "ramadan" : "normal");
export const challengeDay = (key) => {
  const n = diff(CHALLENGE, key) + 1;
  return n >= 1 && n <= 90 ? n : 0;
};
// Day 1 is 1 January 2027, and the count goes on for as long as the list does.
export const dayNo = (key) => (key < START ? 0 : diff(START, key) + 1);
export const reportNo = (key) => String(dayNo(key)).padStart(3, "0");
export const label = (key) => "Day " + dayNo(key);
// "D-10" is ten days before a date, "D+2" two days after it.
export const countdown = (key, day) => {
  const left = diff(key, day);
  return left === 0 ? "D-Day" : left > 0 ? "D-" + left : "D+" + -left;
};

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
export const monthOf = (key) => MONTH[Number(key.slice(5, 7)) - 1];
export const nice = (key, withDay = true) => {
  const [, m, d] = key.split("-").map(Number);
  return (withDay ? DOW[dow(key)] + ", " : "") + d + " " + MONTH[m - 1];
};

// "2027-03" is a month. The board and the squares show three of them at a time, the three that a day is in.
export const lastOf = (month) =>
  month + "-" + new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5)), 0)).getUTCDate();
export const nextMonth = (month, by = 1) =>
  new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5)) - 1 + by, 1)).toISOString().slice(0, 7);
export const daysOf = (from, to) => Array.from({ length: Math.max(0, diff(from, to) + 1) }, (_, i) => addDays(from, i));
export function season(key) {
  const first = nextMonth(key.slice(0, 7), -((Number(key.slice(5, 7)) - 1) % 3)),
    months = [first, nextMonth(first), nextMonth(first, 2)];
  return { from: first + "-01", to: lastOf(months[2]), months };
}

export const count = (n, one, many = one + "s") => n.toLocaleString("en-GB") + " " + (n === 1 ? one : many);
export const span = (minutes) => {
  const h = Math.floor(minutes / 60),
    m = minutes % 60;
  return [h && count(h, "hour"), (m || !h) && count(m, "minute")].filter(Boolean).join(" ");
};
