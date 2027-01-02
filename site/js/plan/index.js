// Turns the plan into the list of any one day. The site, the reminders and the tests all use this function.
// Names, companies and message texts are kept out of here on purpose: the list says "Message one recruiter", never who.
import { START, PLANNED, EXAM, dow, addDays, daysOf, diff, mode, challengeDay } from "../dates.js";
import { postOf, TYPE } from "./posts.js";
import { MYSTERY, mysteryOn, studyOn, writeupOn } from "./study.js";
import { sessionOn } from "./sessions.js";

// One extra job on a set day: [kind, title, xp, minutes]
const ASK = ["ask", "Ask one person for a recommendation", 15, 10];
const EXTRA = {
  "2027-01-05": ["follow", "Follow up on last week's applications", 15, 10],
  "2027-01-08": ASK,
  "2027-01-09": ["proof", "Set up a local lab for an open-source app", 45, 90],
  "2027-01-15": ASK,
  "2027-01-16": ["proof", "One Hack The Box machine", 45, 90],
  "2027-01-22": ASK,
  "2027-01-23": ["proof", "Open-source app: every access control check", 45, 90],
  "2027-02-06": ["proof", "Second open-source app: read the code first", 45, 90],
  "2027-02-13": ["proof", "Write up what one week taught me", 35, 45],
  "2027-02-27": ["proof", "Open-source app: write down what I found", 35, 60],
  "2027-03-04": ["setup", "Start the Burp Suite Professional trial", 15, 10],
  "2027-03-06": ["proof", "Open-source app: follow up on the report", 35, 45],
  "2027-03-11": ["eid", "Eid wishes to people I've worked with", 20, 15],
  "2027-03-20": ["proof", "Update my portfolio and CV", 35, 60],
  "2027-03-27": ["proof", "One Hack The Box machine, with a short report", 45, 90],
  "2027-03-31": ["metrics", "Add up the first three months", 30, 30]
};
const SATURDAY = ["proof", "One Hack The Box machine", 45, 90]; // after the planned days
const extraOn = (key) => EXTRA[key] || (key > PLANNED && dow(key) === 6 ? SATURDAY : null);

// One bigger objective for each week, Sunday to Saturday, due on the Saturday.
export const GOALS = {
  "2027-01-02": "Put this tracker online",
  "2027-01-09": "List 30 people worth learning from",
  "2027-01-16": "10 saves on the first two documents",
  "2027-01-23": "5 real conversations",
  "2027-01-30": "38 labs in one week",
  "2027-02-06": "20 applications sent, each written for the role",
  "2027-02-13": "A Ramadan routine that holds",
  "2027-02-20": "Publish the Career Crackerz document",
  "2027-02-27": "Go back to 10 people with something new",
  "2027-03-06": "229 labs done, ten to go",
  "2027-03-13": "Eid with my family",
  "2027-03-20": "Pass a practice exam",
  "2027-03-27": "Sit the BSCP exam",
  "2027-04-03": "Write up the first three months"
};
export const goalOf = (key) => {
  const saturday = addDays(key, 6 - dow(key));
  if (!GOALS[saturday]) return null;
  return {
    id: "goal:" + saturday,
    kind: "goal",
    day: saturday,
    title: GOALS[saturday],
    xp: 100,
    sticky: true
  };
};

// Which weekdays carry which job (0 is Sunday).
const ON = {
  dm: [0, 2, 3],
  recruiter: [1, 4],
  connect: [2],
  apply: [0, 1, 2, 3],
  applyRamadan: [0, 2],
  follow: [3],
  metrics: [4],
  review: [6]
};
const examWeek = (key) => key >= addDays(EXAM, -3) && key <= EXAM;
const messageOn = (key) =>
  mode(key) !== "rest" && !examWeek(key) && ON.dm.includes(dow(key)) && !(mode(key) === "ramadan" && dow(key) === 3);
// Every second message goes to someone at the company I applied to that day.
const TO_COMPANY = new Set(
  daysOf(START, PLANNED)
    .filter(messageOn)
    .filter((day, i) => i % 2 === 0)
);
const toCompany = (key) => (key > PLANNED ? diff(PLANNED, key) % 2 === 0 : TO_COMPANY.has(key));

// When the work of a day happens, Dhaka time. In Ramadan the day turns around: people first, and the labs before iftar.
const PEOPLE = ["post", "site", "comment", "apply", "dm", "recruiter", "connect", "follow", "ask", "metrics"];
const SHIFTS = {
  normal: [
    ["15:00", "3 PM", "Study", ["study"]],
    ["16:45", "4:45 PM", "Practice out loud", ["session"]],
    ["18:15", "6:15 PM", "Evening", null] // everything else
  ],
  ramadan: [
    ["10:00", "10 AM", "People", PEOPLE],
    ["14:30", "2:30 PM", "Study", ["study"]],
    ["16:45", "4:45 PM", "Practice out loud", ["session"]],
    ["18:45", "After iftar", "Evening", null]
  ]
};
export function shiftsOf(key, list) {
  const shifts = SHIFTS[mode(key)];
  if (!shifts || list.length < 3) return [{ time: "", name: "", jobs: list }];
  const named = shifts.flatMap(([, , , kinds]) => kinds || []),
    long = list.some((t) => t.sitting); // a practice exam takes until 5 PM
  return shifts
    .map(([start, time, name, kinds]) => ({
      ...(long && kinds?.includes("session") ? { start: "17:05", time: "5:05 PM" } : { start, time }),
      name,
      jobs: list.filter((t) => (kinds ? kinds.includes(t.kind) : !named.includes(t.kind)))
    }))
    .filter((shift) => shift.jobs.length);
}

// The jobs of a day, in the order I do them. Up to PLANNED they were written for that day, after it the week repeats itself.
export function tasksFor(key) {
  if (key < START) return [];
  const d = dow(key),
    ramadan = mode(key) === "ramadan",
    rest = mode(key) === "rest";
  const post = postOf(key),
    study = studyOn(key);
  const out = [];
  const add = (kind, title, xp, min, more = {}) =>
    out.push({ id: key + ":" + kind, day: key, kind, title, xp, min, core: false, ...more });
  const extra = () => extraOn(key) && add(...extraOn(key));
  const studyJob = ({ title, min, ...more }, xp) => add("study", title, xp, min, { ...more, core: true });

  if (key === EXAM) {
    studyJob(study, 300); // nothing else that day
    return out;
  }
  if (study && !rest) studyJob(study, 35);
  const session = rest ? null : sessionOn(key);
  if (session) {
    const { title, min, ...more } = session;
    add("session", title, 20, min, more);
  }
  if (post) add("post", post.topic, TYPE[post.type].xp, TYPE[post.type].min, { type: post.type, core: !rest });
  if (challengeDay(key)) add("site", "Daily update for Career Crackerz", 10, 10);
  if (rest) {
    extra();
    return out.map((t) => ({ ...t, optional: true }));
  }

  const comments = ramadan || examWeek(key) || d === 5 ? 3 : 5;
  add("comment", "Comment on " + comments + " posts", comments * 5, comments * 4, { need: comments, core: true });
  if (!examWeek(key)) {
    if ((ramadan ? ON.applyRamadan : ON.apply).includes(d)) add("apply", "Send one job application", 35, 30);
    if (messageOn(key))
      add("dm", toCompany(key) ? "Message someone where I applied" : "Message one connection", 15, 10);
    if (ON.recruiter.includes(d) && !(ramadan && d === 4)) add("recruiter", "Message one recruiter", 20, 10);
    if (ON.connect.includes(d)) add("connect", "Invite 3 people in security", 10, 5);
    if (ON.follow.includes(d)) add("follow", "Follow up on week-old applications", 10, 5);
  }
  extra();
  const next = postOf(addDays(key, 1));
  if (next && next.type === "doc") add("slides", "Make the slides for tomorrow's document", 30, ramadan ? 35 : 45);
  if (mysteryOn(key)) add("mystery", "One mystery lab, against the clock", 15, 25, MYSTERY);
  const paper = writeupOn(key);
  if (paper)
    add("writeup", "Write-up " + paper.no + ": " + paper.lab.title, 45, 50, {
      url: paper.lab.url,
      source: "The lab, number " + paper.lab.no
    });
  if (ON.metrics.includes(d)) add("metrics", "Write down this week's LinkedIn numbers", 10, 5);
  add("reply", "Answer the comments on my posts", 10, 10);
  if (ON.review.includes(d))
    add("review", "Weekly after-action review (AAR)", 15, 10, {
      todo: "What worked, what didn't, and one change for next week. Three lines in my own notes."
    });
  return shiftsOf(key, out).flatMap((shift) => shift.jobs);
}

export const CARRY = { comment: 1, reply: 1, site: 1, session: 1 }; // days a missed job keeps coming back, 3 for the rest
export const plannedDays = () => daysOf(START, PLANNED);
