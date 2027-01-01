// What I study and when: Burp Suite Certified Practitioner (BSCP) first, then HTB CPTS.
import { START, dow } from "../dates.js";
import { LABS, labsOn } from "./labs.js";

export const LABS_NEEDED = LABS.length; // 64 Apprentice and 175 Practitioner labs

const SWIGGER = "https://portswigger.net/web-security/";
export const MYSTERY = { url: SWIGGER + "mystery-lab-challenge", source: "PortSwigger's mystery lab challenge" };
const PRACTICE = {
    url: SWIGGER + "certification/practice-exam",
    source: "PortSwigger's practice exam",
    sitting: 120, // minutes in one go, so the session of that day comes after them
    todo: "Two hours in one go, as in the exam. The half hour for my mistakes can wait for the evening."
  },
  PATH = {
    url: "https://academy.hackthebox.com/path/preview/penetration-tester",
    source: "HTB's Penetration Tester path"
  };

// The study after the labs: [from, to, what, minutes, where].
const AFTER = [
  ["2027-03-10", "2027-03-10", "Labs still open, or the hardest ones again", 50],
  ["2027-03-14", "2027-03-15", "5 mystery labs, against the clock", 125, MYSTERY],
  ["2027-03-16", "2027-03-16", "First practice exam, two hours", 150, PRACTICE],
  ["2027-03-17", "2027-03-18", "4 mystery labs, and two hard labs again", 150, MYSTERY],
  ["2027-03-19", "2027-03-19", "6 mystery labs, against the clock", 150, MYSTERY],
  ["2027-03-20", "2027-03-20", "4 mystery labs, against the clock", 100, MYSTERY],
  ["2027-03-21", "2027-03-21", "Second practice exam, two hours", 150, PRACTICE],
  ["2027-03-22", "2027-03-22", "6 mystery labs, then I decide if the exam stays on the 25th", 150, MYSTERY],
  ["2027-03-23", "2027-03-23", "4 mystery labs, and my notes in order", 145, MYSTERY],
  ["2027-03-24", "2027-03-24", "Nothing new: ID, webcam, internet and tools checked", 30],
  ["2027-03-25", "2027-03-25", "BSCP exam", 240],
  ["2027-03-26", "2027-03-28", "CPTS: Penetration Testing Process", 60, PATH],
  ["2027-03-29", "2027-03-31", "CPTS: Getting Started", 60, PATH]
];
const LAST = AFTER[AFTER.length - 1][1],
  NEXT = ["", "", "Hack The Box CPTS, the next module", 60, PATH]; // after the last row, until I plan what comes next

// "SQL injection, cross-site scripting and GraphQL": only names keep their capital
const names = (list) =>
  list
    .map((name, i) => (i && /^[A-Z][a-z-]+( |$)/.test(name) ? name[0].toLowerCase() + name.slice(1) : name))
    .join(", ")
    .replace(/, ([^,]*)$/, " and $1");

// A day's study: its labs with their names, or one of the rows above.
export function studyOn(day) {
  const labs = labsOn(day);
  if (labs.length)
    return {
      title:
        names([...new Set(labs.map((lab) => lab.topic))]) + ": " + labs.length + (labs.length === 1 ? " lab" : " labs"),
      min: labs.reduce((sum, lab) => sum + lab.read + lab.min, 0),
      labs
    };
  const row = AFTER.find(([from, to]) => day >= from && day <= to) || (day > LAST && NEXT);
  return row ? { title: row[2], min: row[3], ...row[4] } : null;
}

// One mystery lab every Saturday while the labs last. Its name and its topic are hidden, as in the exam.
export const mysteryOn = (day) => dow(day) === 6 && day >= "2027-01-23" && day < AFTER[0][0];

// The labs I write up in full, on Monday and Friday: [day, lab number].
export const WRITEUPS = [
  ["2027-01-04", 10],
  ["2027-01-08", 22],
  ["2027-01-11", 35],
  ["2027-01-15", 52],
  ["2027-01-18", 56],
  ["2027-01-22", 75],
  ["2027-01-25", 93],
  ["2027-01-29", 102],
  ["2027-02-01", 113],
  ["2027-02-05", 119],
  ["2027-02-08", 132],
  ["2027-02-12", 138],
  ["2027-02-15", 143],
  ["2027-02-19", 147],
  ["2027-02-22", 158],
  ["2027-02-26", 162],
  ["2027-03-01", 168],
  ["2027-03-05", 179],
  ["2027-03-08", 192],
  ["2027-03-26", 211],
  ["2027-03-29", 223]
].map(([day, no], i) => ({ day, no: i + 1, lab: LABS[no - 1] }));
export const writeupOn = (day) => WRITEUPS.find((w) => w.day === day) || null;

// The plan in rows: [from, to, what, its labs]. The labs for Burp Suite Professional are one row.
const PRO = LABS.findIndex((lab) => lab.topic === "Burp Scanner");
const rows = [];
LABS.forEach((lab, i) => {
  const topic = i < PRO ? lab.topic : "The sixteen that need Burp Suite Professional",
    last = rows[rows.length - 1];
  if (last && last[2] === topic) {
    last[1] = lab.day;
    last[3].push(lab);
  } else rows.push([lab.day || START, lab.day, topic, [lab]]);
});
export const TOPICS = rows;
export const STUDY = [...rows, ...AFTER.map(([from, to, what]) => [from, to, what, []])];

// HTB Academy's Penetration Tester path, in its own order.
export const CPTS = [
  "Penetration Testing Process",
  "Getting Started",
  "Network Enumeration with Nmap",
  "Footprinting",
  "Information Gathering - Web Edition",
  "Vulnerability Assessment",
  "File Transfers",
  "Shells & Payloads",
  "Using the Metasploit Framework",
  "Password Attacks",
  "Attacking Common Services",
  "Pivoting, Tunneling, and Port Forwarding",
  "Active Directory Enumeration & Attacks",
  "Using Web Proxies",
  "Attacking Web Applications with Ffuf",
  "Login Brute Forcing",
  "SQL Injection Fundamentals",
  "SQLMap Essentials",
  "Cross-Site Scripting (XSS)",
  "File Inclusion",
  "File Upload Attacks",
  "Command Injections",
  "Web Attacks",
  "Attacking Common Applications",
  "Linux Privilege Escalation",
  "Windows Privilege Escalation",
  "Documentation & Reporting",
  "Attacking Enterprise Networks"
];
