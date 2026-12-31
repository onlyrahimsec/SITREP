<p align="center">
  <a href="https://onlyrahimsec.github.io/SITREP/"><img src="site/brand/og.png" alt="SITREP, a daily situation report: 90 days toward a full-time penetration testing role" width="760"></a>
</p>

# SITREP

A daily situation report. I'm Md Rahim Rahman, a penetration tester in Dhaka, and from 1 January to 31 March 2027 I'm working toward a full-time role in public. This repository holds the plan, the record of what I did each day, and the site that shows both.

**Track me here: [onlyrahimsec.github.io/SITREP](https://onlyrahimsec.github.io/SITREP/)**

[![Tests](https://github.com/onlyrahimsec/SITREP/actions/workflows/test.yml/badge.svg)](https://github.com/onlyrahimsec/SITREP/actions/workflows/test.yml)

## What you can see

| Page | What is on it |
|---|---|
| [Home](https://onlyrahimsec.github.io/SITREP/) | The briefing: why I built this, what the plan is, and the way to every page |
| [Orders](https://onlyrahimsec.github.io/SITREP/orders) | The board of all 90 days, today's list, the time left until 10 PM, and my service record |
| [Campaign](https://onlyrahimsec.github.io/SITREP/campaign) | All 90 days on a map and on a calendar, including the ones that went badly |
| [Dispatches](https://onlyrahimsec.github.io/SITREP/dispatches) | 66 planned LinkedIn posts, with a link once each one is out |
| [Objectives](https://onlyrahimsec.github.io/SITREP/objectives) | Nine numbers to reach, the training plan (BSCP first, then CPTS) and one objective for each week |
| [`log/`](log) | One report for each day, written once the day is closed |
| [`docs/PLAN.md`](docs/PLAN.md) | The whole plan as one page |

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
| D-Day | The day of the BSCP exam, planned for 25 March |
| 2200 Foxtrot | 10 PM in Dhaka. Foxtrot is the military letter for UTC+6 |
| OPSEC | What stays private |

## Rules of engagement

- Orders close at 10 PM in Dhaka (16:00 UTC). On time, a job gives its full points. Later it gives half, and costs a fifth of its points for every night it was late.
- A missed job comes back for three days, a comment or an answer for one.
- Charlie Mike needs three jobs a day: the post, the comments and the study.
- Once in seven days I can take light duty with three small jobs. Eid is a stand-down.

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
| `site/js/plan/` | The plan: posts, study, weekly objectives, and the function that turns them into a day's orders |
| `site/js/engine.js` | The rules: points, penalties, Charlie Mike, armor plates, levels |
| `site/js/ops.js` | Every change to the record as one small, checked operation |
| `site/js/store.js` | Saving: what waits, what is on its way, and Undo |
| `site/js/board.js`, `site/js/title.js` | The pictures: one block for each day, and the title that stands on the floor. Both are drawn by `site/js/solid.js` |
| `data/`, `log/` | The record, written by the site when I tick |
| `scripts/`, `tests/` | Publishing, reminders and the tests |

## Security

- Visitors only read. The site loads its own files and the record from GitHub, and nothing else: no cookies, no analytics, no third-party script.
- I write with a fine-grained GitHub key that has one permission (Contents) on this one repository. In my browser it is encrypted with a passphrase (PBKDF2 with 600,000 rounds, AES-GCM), opened for one tab at a time, and sent to `api.github.com` only.
- If that key leaked, someone could change the files in this repository. The history would show it, and I would withdraw the key. It opens nothing else.
- A strict content security policy with Trusted Types, no inline code, and text that is never treated as HTML.

Found a problem? Please tell me privately on [LinkedIn](https://www.linkedin.com/in/rahimsec).

## Run your own 90 days

1. Fork this repository and empty `data/state.json` (write `{}`) and `log/`.
2. Put your own plan into `site/js/plan/` and your dates into `site/js/dates.js`.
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
