<p align="center">
  <a href="https://onlyrahimsec.github.io/track/"><img src="site/brand/og.png" alt="Track me, day by day: 90 days toward a full-time penetration testing role, in public" width="760"></a>
</p>

# Track

I'm Md Rahim Rahman, a penetration tester in Dhaka. From 1 January to 31 March 2027 I'm working toward a full-time role in public. This repository holds the plan, the record of what I did each day, and the site that shows both.

**Follow along: [onlyrahimsec.github.io/track](https://onlyrahimsec.github.io/track/)**

[![Tests](https://github.com/onlyrahimsec/track/actions/workflows/test.yml/badge.svg)](https://github.com/onlyrahimsec/track/actions/workflows/test.yml)

## What you can see

| Page | What is on it |
|---|---|
| [Today](https://onlyrahimsec.github.io/track/) | Today's list, the time left until 10 PM, and the record so far |
| [Calendar](https://onlyrahimsec.github.io/track/calendar) | All 90 days, including the ones that went badly |
| [Posts](https://onlyrahimsec.github.io/track/posts) | 66 planned LinkedIn posts, with a link once each one is out |
| [Roadmap](https://onlyrahimsec.github.io/track/roadmap) | Nine targets, the study plan (BSCP first, then CPTS) and a goal for each week |
| [`log/`](log) | One page for each day, written once the day is closed |
| [`docs/PLAN.md`](docs/PLAN.md) | The whole plan as one page |

Every tick is a [commit](https://github.com/onlyrahimsec/track/commits/main) with a time on it.

## The rules

- The day closes at 10 PM in Dhaka (16:00 UTC). On time, a job gives its full points. Later it gives half, and costs a fifth of its points for every night it was late.
- A missed job comes back for three days, a comment or an answer for one.
- The streak needs three jobs a day: the post, the comments and the study. Seven days in a row earn a shield, and a shield saves one missed day.
- Once in seven days I can take a light day with three small jobs. Eid is off.

The [rules page](https://onlyrahimsec.github.io/track/rules) has the details.

## What stays private

Who I write to, where I apply, what was said, and anything about a client. The list says "Message one recruiter" and never a name. The posts show a topic and not the text, because I write each one on the day.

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
| `site/js/plan/` | The plan: posts, study, weekly goals, and the function that turns them into a day's list |
| `site/js/engine.js` | The rules: points, penalties, streak, shields, levels |
| `site/js/ops.js` | Every change to the record as one small, checked operation |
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
3. Change the name and the repository address in `site/js/repo.js`, the pages in `site/` and `scripts/remind.js`.
4. Run `npm test`, then `npm run publish-site`, and turn on GitHub Pages for the `gh-pages` branch.
5. Create a fine-grained key for your repository (Contents, read and write) and sign in on `/owner`.

```
npm run dev            # the site on http://localhost:8080/track/
npm test               # the plan, the rules, saving, and the pages
npm run plan           # writes docs/PLAN.md after a change to the plan
npm run publish-site   # puts site/ on the gh-pages branch
```

## License

[MIT](LICENSE) for the code. The RahimSec name and logo are mine. The fonts (Orbitron, Poppins, Space Grotesk) are under the SIL Open Font License.
