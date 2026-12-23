# CIN checker

Paste a list of CINs and LLPINs. See what each one means, and exactly what is wrong with the bad ones.

A take-home project by Aditya Pratap Goswami. Not an official FileSure product.

## Try it

**Live page:** https://adityapratapgoswami.github.io/cin-checker/

Or download the folder and double-click `index.html`. There is nothing to install or build.

## AI chats

My Claude Code chat for this project is in **[ai-chats/](ai-chats/)**.

## What each file does

| File | Job |
|---|---|
| `codes.js` | The state and company type lists. To add a new code, add one line here |
| `checker.js` | The checking logic. Text goes in, results come out. It knows nothing about the page |
| `app.js` | The page: reads the box, calls the checker, draws the results |
| `styles.css` | The look. Design tokens from filesure.in are at the top |
| `hero-effect.css`, `hero-effect.js` | The first-screen background and mouse spotlight. To turn them off, delete the `hero-effect` line in `index.html` |
| `index.html` | The page structure |
| `fonts/` | Geist and Geist Mono, with their licence |
| `tests/logic.test.js` | Every logic test in `docs/TESTS.md`, plus one for each code |
| `tests/tester.js` | Tests grouped by kind of input. Each names its input, expected result and PRD requirement |
| `tests/page_test.py` | The whole-page tests, in a real browser |
| `CHECKS.md` | Results against the PRD |
| `ai-chats/` | My Claude Code chat for this project |
| `docs/` | The PRD, the test list, and the research behind the rules |

## Run the tests

```
node tests/logic.test.js
node tests/tester.js

pip install playwright && playwright install chromium
python tests/page_test.py
```

Already have Chrome? Skip `playwright install` and run `BROWSER=chrome python tests/page_test.py`.

## Put it online with GitHub Pages

1. Make a public repo on GitHub and upload everything in this folder.
2. Open Settings, then Pages.
3. Under "Build and deployment", choose "Deploy from a branch", then `main` and `/ (root)`. Save.
4. Wait a minute or two. The link appears at the top of the same page.
5. Open it in a private window to check that anyone can see it.

## Good to know

- "Valid" means the format is right. It does not prove that the company exists.
- The list never leaves the browser. A rule at the top of `index.html` blocks the page from sending data.
- Names beside a number (such as a company name column from Excel) are skipped, and the page says how many.
