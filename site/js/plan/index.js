// Turns the plan into the list of any one day. The site, the reminders and the tests all use this function.
// Names, companies and message texts are kept out of here on purpose: the list says "Message one recruiter", never who.
import { START, PLANNED, EXAM, dow, addDays, daysOf, mode, challengeDay } from "../dates.js";
import { postOf, TYPE } from "./posts.js";
import { studyOn } from "./study.js";

// One extra job on a set day: [kind, title, xp, minutes]
const EXTRA = {
  "2027-01-02": ["proof", "One easy Hack The Box machine", 45, 90],
  "2027-01-05": ["follow", "Follow up on last week's applications", 15, 10],
  "2027-01-09": ["proof", "Set up a local lab for an open-source app", 45, 90],
  "2027-01-16": ["proof", "One Hack The Box machine", 45, 90],
  "2027-01-23": ["proof", "Open-source app: every access control check", 45, 90],
  "2027-01-30": ["proof", "One Hack The Box machine, Active Directory", 45, 90],
  "2027-02-06": ["proof", "Second open-source app: read the code first", 45, 90],
  "2027-02-13": ["proof", "Write up what one week taught me", 35, 45],
  "2027-02-20": ["proof", "One easy Hack The Box machine", 35, 60],
  "2027-02-27": ["proof", "Open-source app: write down what I found", 35, 60],
  "2027-03-06": ["proof", "Open-source app: follow up on the report", 35, 45],
  "2027-03-11": ["eid", "Eid wishes to people I've worked with", 20, 15],
  "2027-03-14": ["setup", "Set up Burp Suite Professional", 15, 10],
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
  "2027-01-30": "24 labs in one week",
  "2027-02-06": "8 applications, each written for the role",
  "2027-02-13": "A Ramadan routine that holds",
  "2027-02-20": "Publish the Career Crackerz document",
  "2027-02-27": "Go back to 10 people with something new",
  "2027-03-06": "Close in on 203 labs",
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

// The jobs of a day. Up to PLANNED most of them were written for that day, after it the week repeats itself.
export function tasksFor(key) {
  if (key < START) return [];
  const d = dow(key),
    ramadan = mode(key) === "ramadan",
    rest = mode(key) === "rest";
  const post = postOf(key),
    study = studyOn(key),
    examWeek = key >= addDays(EXAM, -3) && key <= EXAM;
  const out = [];
  const add = (kind, title, xp, min, more = {}) =>
    out.push({ id: key + ":" + kind, day: key, kind, title, xp, min, core: false, ...more });
  const extra = () => extraOn(key) && add(...extraOn(key));

  if (key === EXAM) {
    add("study", study.topic, 300, 240, { core: true }); // nothing else that day
    return out;
  }
  if (post) add("post", post.topic, TYPE[post.type].xp, TYPE[post.type].min, { type: post.type, core: !rest });
  if (challengeDay(key)) add("site", "Daily update for Career Crackerz", 10, 10);
  if (rest) {
    extra();
    return out.map((t) => ({ ...t, optional: true }));
  }

  const comments = ramadan || examWeek || d === 5 ? 3 : 5;
  add("comment", "Comment on " + comments + " posts", comments * 5, comments * 4, { need: comments, core: true });
  if (!examWeek) {
    if (ON.dm.includes(d) && !(ramadan && d === 3)) add("dm", "Message one connection", 15, 10);
    if (ON.recruiter.includes(d) && !(ramadan && d === 4)) add("recruiter", "Message one recruiter", 20, 10);
    if (ON.connect.includes(d)) add("connect", "Invite 3 people in security", 10, 5);
    if ((ramadan ? ON.applyRamadan : ON.apply).includes(d)) add("apply", "Send one job application", 35, 30);
    if (ON.follow.includes(d)) add("follow", "Follow up on week-old applications", 10, 5);
  }
  extra();
  if (ON.metrics.includes(d)) add("metrics", "Write down this week's LinkedIn numbers", 10, 5);
  const next = postOf(addDays(key, 1));
  if (next && next.type === "doc") add("slides", "Make the slides for tomorrow's document", 30, ramadan ? 35 : 45);
  if (study) {
    const labs = study.labs && [4, 5, 6].includes(d) ? Math.max(1, study.labs - 1) : study.labs;
    add(
      "study",
      labs ? study.topic + ": " + labs + (labs === 1 ? " lab" : " labs") : study.topic,
      35,
      labs ? labs * 25 : study.min,
      { labs, core: true }
    );
  }
  add("reply", "Answer the comments on my posts", 10, 10);
  if (ON.review.includes(d)) add("review", "Weekly after-action review (AAR)", 15, 10);
  return out;
}

export const CARRY = { comment: 1, reply: 1, site: 1 }; // days a missed job keeps coming back, 3 for the rest
export const plannedDays = () => daysOf(START, PLANNED);
