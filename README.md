<p align="center">
  <a href="https://onlyrahimsec.github.io/SITREP/"><img src="site/brand/og.png" alt="RahimSec SITREP. My daily to-do list and milestones, in public. Goal: a full-time pentest role" width="760"></a>
</p>

# SITREP

My daily to-do list, in public. I'm Md Rahim Rahman, a penetration tester in Dhaka. Here is what I plan for each day, what I finish and what I miss, on the way to a full-time penetration testing role, one milestone at a time.

Day 1 was 1 January 2027. There is no last day: when I land the role, the jobs on the list change and the list goes on.

**Track me here: [onlyrahimsec.github.io/SITREP](https://onlyrahimsec.github.io/SITREP/)**

Everyone can see it. Only I can edit it.

[![Tests](https://github.com/onlyrahimsec/SITREP/actions/workflows/test.yml/badge.svg)](https://github.com/onlyrahimsec/SITREP/actions/workflows/test.yml)

## What you can see

| Page | What is on it |
|---|---|
| [Home](https://onlyrahimsec.github.io/SITREP/) | Today at a glance: every job, what is done, and the time in Dhaka. Then the briefing: why I built this and how it works |
| [Orders](https://onlyrahimsec.github.io/SITREP/orders) | Today's list with every lab and video by name, the time left until 10 PM, this week's objective, the milestone, and my service record |
| [Campaign](https://onlyrahimsec.github.io/SITREP/campaign) | Every day since 1 January 2027 on a map and on a calendar, including the ones that went badly, and the days ahead |
| [Dispatches](https://onlyrahimsec.github.io/SITREP/dispatches) | My LinkedIn posts, planned and published, with a link once each one is out |
| [Objectives](https://onlyrahimsec.github.io/SITREP/objectives) | My milestones, one at a time, then nine numbers, and the whole training plan: 239 labs by topic, the write-ups, the exam, and half an hour a day of practice out loud |
| [`log/`](log) | One report for each day, written once the day is closed |
| [`docs/PLAN.md`](docs/PLAN.md) | What is planned day by day so far, as one page, with a link to every lab and video |

Every tick is a [commit](https://github.com/onlyrahimsec/SITREP/commits/main) with a time on it. A slip can be taken back for eight seconds before it is saved. After that the history shows both.

## The words

I like military games, so the site talks like a briefing. In plain English:

| Word | What it means here |
|---|---|
| SITREP | Situation report: what is done, what is not, what comes next |
| Orders of the day | Today's list of jobs |
| Charlie Mike | "Continue mission": how many days in a row I kept going |
| Armor plate | Saves one missed day. Seven days in a row earn one |
| AAR | After-action review, every Saturday |
| Milestone | What I'm working toward right now. One at a time |
| D-Day | The day the milestone is due. The first one is the BSCP exam, planned for 25 March |
| 2200 Foxtrot | 10 PM in Dhaka. Foxtrot is the military letter for UTC+6 |
| OPSEC | What stays private |

## Rules of engagement

- I work from 3 PM: labs first, practice out loud at 4:45 PM, everything else from 6:15 PM. In Ramadan the day turns around.
- Orders close at 10 PM in Dhaka (16:00 UTC). On time, a job gives its full points. Later it gives half, and costs a fifth of its points for every night it was late.
- A missed job comes back for three days. A comment, an answer or a practice session comes back for one.
- Charlie Mike needs the core jobs of a day: the comments, the study, and the post on days that have one.
- Once in seven days I can take light duty with three small jobs. Eid is a stand-down.
- I can add a job to any day, and set a milestone whenever I need the next one.

The [rules page](https://onlyrahimsec.github.io/SITREP/rules) has the details.

## OPSEC

Who I write to, where I apply, what was said, and anything about a client stay private. The orders say "Message one recruiter" and never a name. The dispatches show a topic and not the text, because I write each one on the day.

## How it works

```mermaid
flowchart LR
  me["Me, signed in"] -- "a tick" --> api["GitHub API"]
  api -- "one commit" --> record[("data/state.json")]
  record --> site["Site on GitHub Pages"]
  site --> you["You"]
```

Plain HTML, CSS and JavaScript. No framework, no build step, no dependency, no server.

| Path | What is in it |
|---|---|
| `site/` | The published site |
| `site/js/plan/` | The plan: labs, study, practice sessions, posts, weekly objectives, the first milestones, and the function that turns them into a day's orders. After the last planned day the weekly routine goes on |
| `site/js/engine.js` | The rules: points, penalties, Charlie Mike, armor plates, levels, milestones |
| `site/js/ops.js` | Every change to the record as one small, checked operation |
| `site/js/store.js` | Saving: what waits, what is on its way, and Undo |
| `site/js/board.js`, `site/js/stack.js` | The pictures: one block for each day, and today taken apart into one plate for each job. Both are drawn with `site/js/solid.js` |
| `data/`, `log/` | The record, written by the site when I tick |
| `scripts/`, `tests/` | Publishing, reminders and the tests |

## Security

- Everyone can read, only I can write. There are no accounts and no forms for visitors, and GitHub refuses a write without my key.
- The site loads its own files and the record from GitHub, and nothing else: no cookies, no analytics, no third-party script.
- I write with a fine-grained GitHub key that has one permission (Contents) on this one repository. In my browser it is encrypted with a passphrase (PBKDF2 with 600,000 rounds, AES-GCM), opened for one tab at a time, and sent to `api.github.com` only.
- If that key leaked, someone could change the files in this repository. The history would show it, and I would withdraw the key. It opens nothing else.
- A strict content security policy with Trusted Types, no inline code, and text that is never treated as HTML.

Found a problem? Please tell me privately on [LinkedIn](https://www.linkedin.com/in/rahimsec).

## Run your own list

1. Fork this repository and empty `data/state.json` (write `{}`) and `log/`.
2. Put your own plan into `site/js/plan/` and your first day into `site/js/dates.js`.
3. Change the name and the repository address in `site/js/repo.js`, the pages in `site/`, `scripts/serve.js` and `scripts/remind.js`.
4. Run `npm test`, then `npm run publish-site`, and turn on GitHub Pages for the `gh-pages` branch.
5. Create a fine-grained key for your repository (Contents, read and write) and sign in on `/owner`.

```
npm run dev            # the site on http://localhost:8080/SITREP/
npm test               # the plan, the rules, saving, and the pages
npm run plan           # writes docs/PLAN.md after a change to the plan
npm run publish-site   # puts site/ on the gh-pages branch
```

## License

[MIT](LICENSE) for the code. The RahimSec name and logo are mine. The fonts (Orbitron, Poppins, Space Grotesk) are under the SIL Open Font License.
