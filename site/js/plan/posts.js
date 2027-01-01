// What I plan to post on LinkedIn, one row per post: [date, type, topic].
// Only the topics are public. The post itself is written on the day, from what really happened that day.
import { PLANNED, dow } from "../dates.js";

export const TYPE = {
  proof: { name: "Proof", xp: 40, min: 35 }, // a certificate, a tool, real numbers
  story: { name: "Story", xp: 40, min: 35 }, // one test, one mistake, one lesson
  doc: { name: "Document", xp: 50, min: 25 }, // slides worth saving
  short: { name: "Short post", xp: 25, min: 20 },
  personal: { name: "Personal", xp: 30, min: 20 }
};

export const POSTS = [
  ["2027-01-01", "proof", "My 2026 certificates in one picture"],
  ["2027-01-02", "short", "Where my new followers came from"],
  ["2027-01-03", "proof", "BSCP or CPTS first, and why"],
  ["2027-01-04", "short", "What a login error gives away"],
  ["2027-01-05", "short", "Following up on an application"],
  ["2027-01-06", "story", "One extra header, one admin panel"],
  ["2027-01-07", "short", "Walking past a 2FA page"],
  ["2027-01-08", "doc", "Broken access control in APIs, 8 checks"],
  ["2027-01-09", "short", "30 names instead of random requests"],
  ["2027-01-10", "proof", "Testing open-source web apps in my own lab"],
  ["2027-01-11", "short", "One quote mark in a search box"],
  ["2027-01-12", "short", "Blind SQL injection and a 10-second wait"],
  ["2027-01-13", "story", "The bug was in my own tool"],
  ["2027-01-14", "short", "An operator where a password should be"],
  ["2027-01-15", "doc", "Rate limit or real lockout?"],
  ["2027-01-16", "short", "One lesson from a Hack The Box machine"],
  ["2027-01-17", "personal", "A personal note"],
  ["2027-01-18", "short", "alert(1) is not the finding"],
  ["2027-01-19", "short", "What security managers want from a report"],
  ["2027-01-20", "story", "The right payload in the wrong place"],
  ["2027-01-21", "short", "A bug the server never saw"],
  ["2027-01-22", "doc", "A finding a developer can fix"],
  ["2027-01-23", "short", "A week of real conversations"],
  ["2027-01-24", "proof", "A credential leak in my own security tool"],
  ["2027-01-25", "short", "A CSRF token nobody checked"],
  ["2027-01-26", "short", "An API that trusted every origin"],
  ["2027-01-27", "story", "Asking a server about itself"],
  ["2027-01-28", "short", "What changed in four weeks"],
  ["2027-01-29", "doc", "XSS, context by context"],
  ["2027-01-30", "short", "What 70 days of posting taught me"],
  ["2027-01-31", "proof", "January in numbers"],
  ["2027-02-01", "short", "An upload form that only read the label"],
  ["2027-02-02", "short", "When {{7*7}} comes back as 49"],
  ["2027-02-03", "story", "A leak inside a signed URL"],
  ["2027-02-04", "short", "The most useful page was the error page"],
  ["2027-02-05", "doc", "What I check on every JWT"],
  ["2027-02-06", "short", "Reading the code before testing the app"],
  ["2027-02-07", "proof", "Two scanners, 207 known bugs"],
  ["2027-02-08", "short", "OAuth and the missing state"],
  ["2027-02-09", "personal", "Ramadan"],
  ["2027-02-10", "story", "From 0 to 1 inside a cookie"],
  ["2027-02-11", "short", "Encoded is not encrypted"],
  ["2027-02-12", "doc", "How I test an upload form"],
  ["2027-02-13", "short", "One thing I stopped doing"],
  ["2027-02-14", "proof", "The first question I ask about a new app"],
  ["2027-02-15", "short", "One coupon, many times"],
  ["2027-02-16", "short", "GraphQL: hidden is not closed"],
  ["2027-02-17", "story", "Where AI helps in a pentest, and where it stops"],
  ["2027-02-18", "short", "Career Crackerz: one day to go"],
  ["2027-02-19", "doc", "The last day of Career Crackerz, in 9 numbers"],
  ["2027-02-21", "personal", "International Mother Language Day"],
  ["2027-02-24", "story", "Two servers, one request"],
  ["2027-02-26", "doc", "Request smuggling without the jargon"],
  ["2027-02-28", "proof", "February in numbers"],
  ["2027-03-03", "story", "One request, everyone's page"],
  ["2027-03-05", "doc", "The table I draw before testing access control"],
  ["2027-03-07", "proof", "What came out of testing an open-source app"],
  ["2027-03-11", "personal", "Eid Mubarak"],
  ["2027-03-14", "proof", "What I'd skip after all these labs"],
  ["2027-03-17", "story", "My first practice exam"],
  ["2027-03-19", "doc", "The study plan I really followed"],
  ["2027-03-21", "proof", "From passing an exam to reviewing it"],
  ["2027-03-24", "short", "The day before the exam"],
  ["2027-03-26", "proof", "The day after the exam"],
  ["2027-03-28", "proof", "What 4 hours taught me that 239 labs did not"],
  ["2027-03-31", "proof", "Three months, 9 targets, the result"]
];
const postOn = new Map(POSTS.map(([day, type, topic]) => [day, { day, type, topic }]));

// After the planned ones: three posts a week, and the weekday says which kind (0 is Sunday).
const WEEKLY = {
  0: ["proof", "One thing I finished this week"],
  3: ["story", "One test, one mistake, one lesson"],
  5: ["doc", "A short guide worth saving"]
};
export function postOf(day) {
  const [type, topic] = (day > PLANNED && WEEKLY[dow(day)]) || [];
  return postOn.get(day) || (type ? { day, type, topic } : null);
}
