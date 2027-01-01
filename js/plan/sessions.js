// Half an hour a day on how I speak, write and sell: one video, then the same thing in my own words, out loud.
// The weekday gives the theme. "day | topic | video | its title | who made it | what I do with it", and a "-" where the
// page says no more than that. A topic with a colon brings its own theme.
import { PLANNED, dow, mode } from "../dates.js";

export const THEMES = [
  ["Spoken English", "Pronunciation, and the sentences of calls and meetings"],
  ["Communication", "Speaking clearly, listening, and telling a story"],
  ["Interview", "One question a week until its answer is ready"],
  ["Explain a lab", "A lab I solved, explained in English in three minutes, on video"],
  ["Sales", "HubSpot's Inbound Sales course, lesson by lesson"],
  ["Marketing", "Cold emails, positioning, and what makes people say yes"],
  ["Role play", "A mock interview or a client meeting, with an AI on the other side"]
];

const LIST = `
2027-01-01 | why I do this | u4ZoJKF_VuA | Start with why: how great leaders inspire action | Simon Sinek, TEDxPugetSound | First a recording: two minutes in English, who I am and what I do. I keep it to compare later.
2027-01-02 | my work in one minute | 86mIgMXuksM | Our Pen Test Client Journey | Tandem Cyber Solutions | I explain to a client what I do, in one minute, three times.
2027-01-03 | shadowing | biPDvmc-nmU | Improve Your English Speaking Fast With This One Technique | English with Yuliya | One minute of the video: listen, pause, say it the same way. Five times, the last one recorded.
2027-01-04 | a voice people listen to | eIho2S0ZahI | How to Speak So That People Want to Listen | Julian Treasure, TED | The voice warm-up from the end of the talk, then one of today's labs in one slow minute.
2027-01-05 | tell me about yourself | jZJKb-obz1E | Tell Me About Yourself (The BEST Way to Answer) | Jeff Su | My answer in six sentences, said three times, the last one without notes.
2027-01-06 | insecure direct object references | Cw-hlmW89kA | This is How a Simple IDOR Earned Me a Max Bug Bounty Payout | NahamSec | The lab of the same name in three minutes.
2027-01-07 | what inbound sales means | hubspot | Lesson 1 and the first half of lesson 2 | HubSpot Academy | The idea in three sentences of my own.
2027-01-08 | ideas that spread | xBIVlM435Zg | How to get your ideas to spread | Seth Godin, TED | One sentence about my work that a founder would repeat to another founder.
2027-01-09 | a first client call | z2siZyot0Bk | Live Discovery Call Roleplay | Jacob Tuwiner | Five minutes of questions to a founder, and nothing sold.
2027-01-10 | fifty everyday sentences | T5Spgwegpbo | Class 3: 50 everyday English sentences in 9 minutes, in Bangla | 10 Minute School | Ten of them changed to fit my own work, said out loud.
2027-01-11 | point, reason, example, point | uKg1lrzy8Ps | How to Speak Concisely with the PREP Framework | The Hidden Speaker | Three answers of one minute: why security, why the web, why me.
2027-01-12 | a finding as a story | cg4xrukBLBo | How to Answer Cybersecurity Interview Questions (STAR Method Example) | CyberNova Academy | Situation, task, action, result: one real finding in 90 seconds, without the client's name.
2027-01-13 | SQL injection in a login form | _jKylhJtPmI | Hacking Websites with SQL Injection | Computerphile | "SQL injection vulnerability allowing login bypass" in three minutes.
2027-01-14 | how a buyer decides | hubspot | The second half of lesson 2 | HubSpot Academy | Awareness, consideration, decision: what a founder thinks at each step.
2027-01-15 | six ways to persuade | cFdCzN7RYbw | Science Of Persuasion | Team Cialdini | Two of the six in my own profile, and one that I add.
2027-01-16 | mock interview 1 | 38lSXK0PPmU | Mock Cybersecurity Job Interview | Cyber Tech & Risk | Five general questions, then my three biggest mistakes.
2027-01-17 | words that run together | mV_CEIroJs8 | Tim's pronunciation workshop: Consonant - vowel linking | BBC Learning English | "Find a bug", "test an app": five sentences of my own, recorded.
2027-01-18 | listening | R1vskiVDwl4 | 10 ways to have a better conversation | Celeste Headlee, TED | Ten minutes with someone, only questions. Then what I heard, in three lines.
2027-01-19 | how I test a login page | RzIsL3JhmYc | How to Answer Pentesting Interview Questions (Entry to Senior) | Simply Cyber | Five steps in two minutes.
2027-01-20 | reflected XSS | EoaDgUgS6QA | Cross-Site Scripting (XSS) Explained | PwnFunction | "Reflected XSS into HTML context with nothing encoded" in three minutes.
2027-01-21 | who needs a pentest now | hubspot | The first half of lesson 3 | HubSpot Academy | Five signs that a company will need one soon.
2027-01-22 | three rules of copy | OkehiNcC5zw | The 3 Rules of Copywriting: Harry Dry | David Perell | My headline against the rules: can you see it, can you check it, can nobody else say it?
2027-01-23 | a client meeting, ten minutes | n4QRNyy3Hwg | How To Facilitate A Discovery Meeting with Clients | Jeffrey @ Lytbox | At the end I say back what I understood, in three sentences.
2027-01-24 | meetings | m2UD0-IC7iY | Meetings: Office English episode 2 | BBC Learning English | Five sentences by heart: to open, to give a view, to ask again, to say I'm lost, to close.
2027-01-25 | plain language | kUWDTMT8JYg | How to Communicate Clearly and Confidently with Plain Language | Alexander Lyon | XSS, IDOR and SSRF, each in one sentence that anyone understands.
2027-01-26 | a weakness, and what I do about it | A1LNvdOchPo | "What is your GREATEST WEAKNESS?" How to Answer | InterviewGold | An honest answer in one minute.
2027-01-27 | CSRF | vRBihr41JTo | Cross Site Request Forgery | Computerphile | "CSRF vulnerability with no defenses" in three minutes.
2027-01-28 | five companies | hubspot | The second half of lesson 3 | HubSpot Academy | The lesson tried on five real companies. Their names stay with me.
2027-01-29 | cold emails | 7Kh_fpxP1yY | How To Convert Customers With Cold Emails | Y Combinator | One email to a founder, five lines at most.
2027-01-30 | mock interview 2, technical | yUAMgtsV7CI | How to Succeed in a Cybersecurity Penetration Testing Interview | Prabh Nair | Five questions on access control, SQL injection and XSS.
2027-01-31 | calls | umVkjRE73sE | Calls and instant messages: Office English episode 4 | BBC Learning English | Five sentences for a call. Then the two-minute introduction again, next to the first one.
2027-02-01 | short sentences | g-SoYFXk0A8 | How to Communicate Clearly and Confidently Using Concise Sentences | Alexander Lyon | One answer in two minutes, then the same in 45 seconds.
2027-02-02 | from junior to principal | cR-Dj6eueiY | Pentest Interview Questions (Junior / Senior / Principal) | Hacksplained | I pause after each question and answer first.
2027-02-03 | OAuth | t18YB3xDfXI | An Illustrated Guide to OAuth and OpenID Connect | OktaDev | "Authentication bypass via OAuth implicit flow" in three minutes.
2027-02-04 | the first message | hubspot | The first half of lesson 4 | HubSpot Academy | Four lines to a founder: their work, one question, no pitch.
2027-02-05 | negotiation | MjhDkNmtjy0 | Never Split The Difference | Chris Voss, TEDxUniversityofNevada | One technique from the talk, used for two minutes.
2027-02-06 | "It's too expensive" | FcyIGgFELGw | How To Respond When Clients Say You're Too Expensive: Roleplay | The Futur | Three different answers.
2027-02-07 | talking about my own work | 8gxsCclBKVI | Selling yourself: Office English episode 10 | BBC Learning English | Three things I achieved, each with its proof.
2027-02-08 | stories | Nj-hdQMa3uA | The magical science of storytelling | David JP Phillips, TEDxStockholm | My best finding as a two-minute story: problem, attempt, turn, result.
2027-02-09 | one hard question | - | - | - | The question I like least, answered in three sentences until it sounds calm.
2027-02-10 | insecure deserialization | jwzeJU_62IQ | Insecure Deserialization Attack Explained | PwnFunction | "Modifying serialized objects" in three minutes.
2027-02-11 | messages that get an answer | hubspot | The second half of lesson 4 | HubSpot Academy | Three of my January messages read again, and one rewritten.
2027-02-12 | SPIN questions | TnmDDoII02E | SPIN Selling by Neil Rackham: 9 Minute Summary | SnapTale Audiobook Summaries | Situation, problem, implication, need-payoff: one question for each, about a pentest.
2027-02-13 | mock interview 3, behavioral | UzIgWzmO6gQ | Cybersecurity Behavioral Interview Questions and Answers, Part 1 | CyberPlatter | Three questions, each answered as situation, task, action, result.
2027-02-14 | work emails | k188_aGDklQ | Work emails: Office English episode 1 | BBC Learning English | The email that goes with a report, in six lines, read aloud.
2027-02-15 | a professional voice | YyWZmdkPfDM | 5 Ways to Improve Your Professional Voice | Vinh Giang | The same four lines in three ways: slowly, with weight, with pauses.
2027-02-16 | what I ask them | 8LwveoDO_M8 | Questions to ask at the End of an Interview | Life Work Balance | Five questions for an interviewer, by heart.
2027-02-17 | request smuggling | QjPFjd8GJWY | HTTP Request Smuggling Explained (with James Kettle) | NahamSec | "HTTP request smuggling, basic CL.TE vulnerability" in three minutes.
2027-02-18 | the first call | hubspot | The first half of lesson 5 | HubSpot Academy | Eight questions for a first call.
2027-02-19 | what I write about next | XPwIaeU-7m8 | How to Grow on LinkedIn in 2026: 5 Strategies That Actually Work | Carlos Gil | Career Crackerz ends today. Three subjects for the weeks after it.
2027-02-20 | a critical finding for a CEO | nc6dXf2iKMQ | How to discuss Penetration Test findings with C-Level suite, stakeholders | StickmanCyber | Three minutes: what could happen, how urgent it is, what to do.
2027-02-21 | following up | 7sDcsE_HsDw | Chasing people: Office English episode 3 | BBC Learning English | A polite second message, written and then spoken.
2027-02-22 | without preparation | o3K_HbpWNpg | Think Fast. Talk Smart | Matt Abrahams, TEDxMontaVistaHighSchool | Five surprise questions: ten seconds to think, 45 to answer.
2027-02-23 | another hard question | - | - | - | Two ways to answer it, both of them calm.
2027-02-24 | web cache poisoning | j2RrmNxJZ5c | Practical Web Cache Poisoning: Redefining 'Unexploitable' | James Kettle, Black Hat | "Web cache poisoning with an unkeyed header" in three minutes.
2027-02-25 | eight questions, out loud | hubspot | The second half of lesson 5 | HubSpot Academy | The questions of last week in a real conversation.
2027-02-26 | positioning | 0dGps9fKO4Q | How to Nail Your Product Positioning with April Dunford | ProductLed | One sentence: who I work for, what I do, what is different about it.
2027-02-27 | mock interview 4 | j06Kg7OkoR0 | CYBER SECURITY Interview Questions And Answers! | CareerVidz | Ten minutes without a stop.
2027-02-28 | small talk | AbnYjwQoIvU | Business events: Office English episode 6 | BBC Learning English | One minute with a stranger. Then the introduction, recorded a third time.
2027-03-01 | hands, eyes, face | K0pxo-dS9Hc | The 110 techniques of communication and public speaking | David JP Phillips, TEDxZagreb | One of my lab videos without the sound. One thing to fix, and again.
2027-03-02 | good and bad answers | 8Pm-5eYq180 | Pass Your Cybersecurity Interview (Real Questions) | STACK Cybersecurity | I pause at the weak answers and give a better one.
2027-03-03 | LLM attacks | jrHRe9lSqqA | What Is a Prompt Injection Attack? | IBM Technology | "Exploiting LLM APIs with excessive agency" in three minutes.
2027-03-04 | showing a report | hubspot | The first half of lesson 6 | HubSpot Academy | My sample report, shown to a client in three minutes.
2027-03-05 | price | jE53O1PzmNU | Pricing Design Work & Creativity: Stop Charging Hourly | The Futur | What a web app test is worth, explained by risk and not by hours.
2027-03-06 | scope | FlaQmrf63-A | Pentest Walkthrough: Scoping & Planning | rwbnetsec | What gets tested, what doesn't, and when.
2027-03-07 | mistakes | o295dPuPNGo | Dealing with mistakes: Office English episode 5 | BBC Learning English | A mistake I made: what happened, what I did, what I learned. 90 seconds.
2027-03-08 | conviction | BzPxrBQ4wUU | How to Speak with Conviction | Alexander Lyon | My introduction without "I think", "maybe" and "just".
2027-03-09 | SQL injection for a shopkeeper | KTp5KYxVKdU | How to Present Technical Information to Non Technical Audiences | The Hidden Speaker | Two minutes, one comparison, no technical word.
2027-03-10 | template injection | SN6EVIG4c-0 | Server-Side Template Injections Explained | PwnFunction | "Basic server-side template injection" in three minutes.
2027-03-14 | negotiating | 5bCNKLaSmww | Negotiating: Office English episode 9 | BBC Learning English | Four sentences: yes, no, only if, and what about.
2027-03-15 | one idea | -FOCpMAww28 | TED's secret to great public speaking | Chris Anderson, TED | An idea of mine in one sentence, then in two minutes.
2027-03-16 | only the video today | sj-dX3fZmq0 | Answering interview questions: English at Work 02 | BBC Learning English | The practice exam comes first.
2027-03-17 | Explain a finding: a real one | OwBUPah_dgU | Pentest Process Part 5: Client Facing Reporting Read Out Calls | ConsoleCowboys | My best finding in three minutes, without the client's name.
2027-03-18 | the last lessons | hubspot | The rest of lesson 6, and lesson 7 | HubSpot Academy | Only the parts of the quizzes that I got wrong.
2027-03-19 | selling security | 62Sfb-9yiZU | The Truth About Selling Cybersecurity Nobody Tells You | Growth Generators | Three things that are true for my clients too.
2027-03-20 | students in front of executives | GC1JwIw7OCk | CPTC8 Finals Team #1 Pentest Presentation | GlobalCPTC | Ten minutes of watching how they present a finding.
2027-03-21 | only the video today | KN2jyw6D1ak | How to prepare for an interview: English at Work 01 | BBC Learning English | The second practice exam comes first.
2027-03-22 | calm before an exam | z6xJt7iivvI | 9 Ways to Hack Presentation Anxiety | Stanford Graduate School of Business | One of the nine for Thursday.
2027-03-23 | only a short talk today | y66YKWz_sf0 | Talk nerdy to me | Melissa Marshall, TED | How to say technical things simply.
2027-03-24 | Spoken English: only a short video today | KwDJnXt3ZVQ | Tim's Pronunciation Workshop: The Schwa | BBC Learning English | Early to bed. The exam is tomorrow.
2027-03-26 | Sales: the certification exam | hubspot | Inbound Sales certification exam | HubSpot Academy | In one sitting. If it doesn't work out, again after 12 hours.
2027-03-27 | a whole client meeting | wsg7hZMKnW4 | Do This Before Your Next Client Call & Close More Sales | The Futur | 15 minutes: hello, questions, scope, price, next step.
2027-03-28 | "This is not a bug" | vvDYsMWkCog | Conflict: Office English episode 8 | BBC Learning English | Two polite minutes with a client who disagrees.
2027-03-29 | three months in three minutes | Unzc731iCUY | How to Speak | Patrick Winston, MIT OpenCourseWare | The story of this list so far, in front of the camera.
2027-03-30 | mock interview 5, from start to end | gSbV3q_MMbg | Write a PERFECT Interview Thank You Email! | Jeff Su | 15 minutes, then the thank-you email.
2027-03-31 | Spoken English: where I am now | nEiQtFCXyzc | How to Become a Penetration Tester in 2027 (Full Roadmap) | Kyser Clark | The introduction a fourth time, and all four recordings in a row. Then three goals for the next months.
`;
const COURSE = "https://academy.hubspot.com/courses/inbound-sales",
  VIDEO = "https://www.youtube.com/watch?v=";
const SHORT = "2027-03-16 2027-03-20 2027-03-21 2027-03-22 2027-03-23 2027-03-24"; // ten minutes before the exam

const SESSIONS = new Map(
  LIST.trim()
    .split("\n")
    .map((line) => {
      const [day, topic, id, video, by, todo] = line.split(" | "),
        known = id !== "-";
      const [theme] = THEMES[dow(day)],
        title = /^[A-Z][\w ]+: /.test(topic) ? topic : theme + ": " + topic;
      const min = SHORT.includes(day) ? 10 : mode(day) === "ramadan" && theme !== "Sales" ? 20 : 30;
      return [day, { title, todo, min, ...(known && { url: id === "hubspot" ? COURSE : VIDEO + id, video, by }) }];
    })
);

// The session of a day. After the planned ones the themes of the week go on.
export const sessionOn = (day) =>
  SESSIONS.get(day) ||
  (day > PLANNED && mode(day) !== "rest"
    ? { title: THEMES[dow(day)][0], todo: THEMES[dow(day)][1] + ".", min: 30 }
    : null);
export const PLANNED_SESSIONS = [...SESSIONS].map(([day, session]) => ({ day, ...session }));

// For walks and meals, never a job: one podcast or talk a week. [the week begins, title, who, address]
const BBC = [
  "BBC Learning English for Work",
  "https://podcasts.apple.com/us/podcast/learning-english-for-work/id1726947236"
];
export const OFF_DUTY = [
  ["2027-01-01", "Jeremy from Marketing", "Darknet Diaries, episode 36", "https://darknetdiaries.com/episode/36/"],
  ["2027-01-10", "Success is a mind game, in Bangla", "2 Cents Podcast", VIDEO + "mTAOf98HqfE"],
  ["2027-01-17", "Describing your job, and Preparing for a job interview", ...BBC],
  [
    "2027-01-24",
    "How to Become an Elite Hacker: A Pen Tester's Career Roadmap",
    "Chris Schwenk, Tech Jobber",
    VIDEO + "_72xbs5Q_6E"
  ],
  ["2027-01-31", "Getting Started in Bug Bounty", "Critical Thinking, episode 202", VIDEO + "UEE0sOgX5WY"],
  ["2027-02-07", "Interviews, parts 1 and 2", ...BBC],
  ["2027-02-14", "S1REN", "Darknet Diaries, episode 183", "https://darknetdiaries.com/episode/183/"],
  [
    "2027-02-21",
    "Think Fast, Talk Smart, the whole class",
    "Stanford Graduate School of Business",
    VIDEO + "HAnw168huqA"
  ],
  ["2027-02-28", "Pitching, and Presentations", ...BBC],
  ["2027-03-07", "The Courthouse", "Darknet Diaries, episode 59", "https://darknetdiaries.com/episode/59/"],
  ["2027-03-14", "Back to the Basics", "Critical Thinking, episode 99", VIDEO + "yxc2jVKE-jo"],
  ["2027-03-21", "How can we stay cyber safe?", ...BBC],
  ["2027-03-28", "After the interview", ...BBC]
].map(([from, title, by, url]) => ({ from, title, by, url }));
