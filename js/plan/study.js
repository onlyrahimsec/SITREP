// What I study and when: Burp Suite Certified Practitioner (BSCP) first, then HTB CPTS.
// Rows: [from, to, topic, labs a day, minutes when there are no labs]. The labs are in PortSwigger's Web Security Academy.
export const LABS_NEEDED = 203; // 52 Apprentice and 151 Practitioner labs

export const STUDY = [
  ["2027-01-01", "2027-01-03", "Access control", 2],
  ["2027-01-04", "2027-01-07", "Authentication", 3],
  ["2027-01-08", "2027-01-09", "Business logic", 3],
  ["2027-01-10", "2027-01-13", "SQL injection", 4],
  ["2027-01-14", "2027-01-15", "NoSQL injection and information disclosure", 3],
  ["2027-01-16", "2027-01-20", "Cross-site scripting", 4],
  ["2027-01-21", "2027-01-22", "DOM-based vulnerabilities", 3],
  ["2027-01-23", "2027-01-26", "CSRF, CORS, clickjacking, WebSockets", 4],
  ["2027-01-27", "2027-01-29", "SSRF and XXE", 3],
  ["2027-01-30", "2027-01-31", "Path traversal and command injection", 4],
  ["2027-02-01", "2027-02-04", "File upload and template injection", 3],
  ["2027-02-05", "2027-02-08", "JWT and OAuth", 3],
  ["2027-02-09", "2027-02-14", "Insecure deserialization", 2],
  ["2027-02-15", "2027-02-19", "Race conditions, GraphQL, API testing", 2],
  ["2027-02-20", "2027-02-25", "HTTP request smuggling", 2],
  ["2027-02-26", "2027-03-02", "Cache poisoning, cache deception, Host header", 2],
  ["2027-03-03", "2027-03-06", "Prototype pollution, web LLM attacks, essential skills", 2],
  ["2027-03-07", "2027-03-10", "Labs still open", 2],
  ["2027-03-14", "2027-03-15", "Mystery labs", 2],
  ["2027-03-16", "2027-03-16", "First practice exam", 0, 120],
  ["2027-03-17", "2027-03-20", "Weak spots from the practice exam", 3],
  ["2027-03-21", "2027-03-21", "Second practice exam", 0, 120],
  ["2027-03-22", "2027-03-24", "Notes and tools for exam day", 1],
  ["2027-03-25", "2027-03-25", "BSCP exam", 0],
  ["2027-03-26", "2027-03-31", "CPTS, the first two modules", 0]
];
const NEXT = ["", "", "Hack The Box CPTS, the next module", 0]; // after the last row, until I plan what comes next
export const studyOn = (key) => {
  const row = STUDY.find(([from, to]) => key >= from && key <= to) || (key > STUDY[STUDY.length - 1][1] && NEXT);
  return row ? { topic: row[2], labs: row[3], min: row[4] || 60 } : null;
};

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
