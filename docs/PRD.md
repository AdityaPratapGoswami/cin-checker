# CIN checker: product requirements

**Owner:** Aditya Pratap Goswami | **Date:** 22 Dec 2026 | **Due:** Thu 24 Dec 2026, 11:59 pm IST (own target: 6 pm)

Related files: [RESEARCH.md](RESEARCH.md) (format rules and sources), [TESTS.md](TESTS.md) (expected answers).

## 1. Summary

A web page where someone pastes a list of CINs and LLPINs and sees what each one means. If a number is wrong, the page says exactly what is wrong.

It is a take-home project for FileSure, designed as if it were going live on filesure.in.

## 2. Problem

A CIN packs several facts into 21 characters, and one wrong character is hard to spot by eye. People who handle many numbers need to know which are wrong, and why, before they use them.

**The user's real question:** "Which of these are wrong, and what do I fix?"

## 3. Users

These come from the brief ("CAs, lawyers and business owners"). The details are our assumptions, not interview findings.

| User | Situation | Needs most |
|---|---|---|
| **CA or lawyer** (main) | Has a list from a client, often in Excel, on a laptop | Find the bad ones fast |
| **Business owner** | Has one number from WhatsApp or an invoice, on a phone | Understand what it means |
| **FileSure reviewer** | Pastes tricky numbers to test the page | Correct, clear answers |

## 4. Goals and non-goals

**Goals**
1. Give the right answer for every case in TESTS.md.
2. Be usable the first time, with no instructions.
3. Explain each error well enough to fix it.
4. Work equally well on a phone and a laptop.

**Non-goals**
- Confirming that a company exists or is active.
- Looking up names, directors or filings.
- Decoding foreign company numbers (FCRN) or foreign LLP numbers (FLLPIN).
- Accounts, saved lists or file upload.

## 5. User journey

**Priya, a CA in Pune**, has 50 company numbers in an Excel sheet from a client. She needs to know which are wrong before she uses them in a filing. She is busy and has never seen this page.

### Main path

| Step | She does | She sees | She thinks | Design must |
|---|---|---|---|---|
| 1. Arrive | Opens the link | A headline, one large box and "Try an example" | "I paste my list here" | Make the purpose clear in 5 seconds |
| 2. Paste | Pastes the Excel column | Her list, with a count: "50 numbers" | "It got all of them" | Accept messy text without complaint |
| 3. Check | Presses Check, or it runs on paste | Results almost at once | "That was quick" | Need no loading screen |
| 4. Get the answer | Looks at the top | "46 valid, 4 invalid" | "Only 4 to fix" | Answer her real question first |
| 5. Find problems | Taps "4 invalid" | Only those 4, with line numbers | "Here they are" | Keep the bad ones one tap away |
| 6. Understand | Reads one | The wrong part highlighted: "Position 6 is the letter O. Did you mean 0?" | "Ah, a typo" | Say what, where and how to fix it |
| 7. Fix | Corrects it and checks again | "47 valid, 3 invalid" | "It worked" | Keep her list |
| 8. Read details | Looks at a valid one | Company, Unlisted, Gujarat, 2023, Private | "Matches my file" | Use plain words, not codes |
| 9. Leave | Copies the results into Excel | "Copied" | "Done" | Let her take the work with her |

**Step 6 matters most.** Pointing to the exact wrong character is what makes this page worth using.

### Branches

| Situation | What the user sees |
|---|---|
| Curious, no list | "Try an example" fills the box with valid, invalid and LLP numbers |
| One number | One detailed result, no filter |
| Empty box, presses Check | "Paste at least one CIN or LLPIN", with the example offered. No red error |
| All valid | "All 50 are in a valid format" |
| All invalid | A hint that the wrong column may have been pasted |
| LLPIN | "LLP". Other fields say "Not contained in an LLPIN" |
| Company name | "This looks like a name. Paste its CIN instead" |
| Same number twice | Both shown, the second marked "Duplicate of line 3" |
| Odd but valid | Valid, with a warning |
| 10,000 lines | Summary first, rows loading as they scroll |

### On a phone

- The box and the Check button fit on the first screen.
- After checking, the page moves to the summary.
- Each result is a stacked card, not a wide table.

## 6. Requirements

**Must** = needed to submit. **Should** = strongly wanted. **Could** = only if time allows.

| ID | Requirement | Priority | Tests |
|---|---|---|---|
| R1 | Accept many numbers, one per line. Also accept commas, tabs and semicolons between them | Must | M8, M9, P4 |
| R2 | Clean the input: case, spaces, hidden characters, long dashes, "CIN:" labels | Must | M1 to M7 |
| R3 | Tell a CIN, an LLPIN and anything else apart | Must | L1 to L5, N1 to N6 |
| R4 | Show all six fields for a valid CIN: valid, company or LLP, listed or unlisted, state, year, type | Must | V1 to V13, S1 to S12 |
| R5 | For an LLPIN, say which fields it does not contain | Must | L1 to L5 |
| R6 | For an invalid number, list every problem and highlight the wrong part | Must | X1 to X14, L6 to L10 |
| R7 | Suggest a fix for likely typos, but never apply it silently | Must | X4, X5, X8, X9, L9 |
| R8 | Show warnings on odd but valid numbers | Must | P10, P11 |
| R9 | Show a summary count above the results, in the order pasted | Must | P5 |
| R10 | Filter to invalid results only | Must | P15 |
| R11 | Show a live count of numbers in the box | Must | P16 |
| R12 | "Try an example" button | Must | P1, P17 |
| R13 | Handle empty input kindly | Must | P1 to P3 |
| R14 | Handle 10,000 lines and very long lines | Must | P7 to P9 |
| R15 | Mark duplicates, keep both | Must | P6 |
| R16 | State that a valid format does not prove the company exists | Must | L4 |
| R17 | Copy results in a form that pastes into Excel | Should | P18 |
| R18 | Link each valid result to its FileSure page | Could | None yet. First check that a link works without the company name |

## 7. Design requirements

- **Feel:** at home on filesure.in. From one FileSure company page: purple accent, white cards, thin borders, rounded corners, plenty of space. The full site still needs a proper look.
- **Numbers:** fixed-width font, so characters line up and errors are easy to see.
- **Words:** the same terms FileSure uses, such as "Private" and "Unlisted". No jargon in errors.
- **Colour:** never the only signal. Pair it with a word or icon (P14).
- **Layout:** answer first, details second.

## 8. Quality requirements

| Area | Requirement |
|---|---|
| Phone | No sideways page scroll at 360 px wide (P12) |
| Keyboard | Everything can be reached and used (P13) |
| Safety | Pasted text is always shown as plain text (N6) |
| Privacy | Checks run in the browser. The list is never sent anywhere |
| Access | Opens for anyone, without signing in |
| Dates | The future-year check uses today's date, not a fixed year (X10) |

## 9. Technical approach

- A static page with no server or database, on a free host.
- Checking logic kept separate from the page design, so it can be tested alone and explained easily.
- State and company type codes kept in simple lists, so new codes are easy to add.
- Framework: none. Plain HTML, CSS and JavaScript, with no build step.
- Host: GitHub Pages (planned).

## 10. How we will know it is done

- [ ] Every test in TESTS.md passes, and a separate test covers every state code
- [ ] Someone who has never seen the page can check a list without help
- [ ] It has been tried on a real phone
- [ ] The live link opens in a private window
- [ ] Aditya can explain every file

**To submit:** live link, public GitHub repo, full AI chats, and a video of 10 minutes or less. Without the chats and the video, the project is not reviewed.

## 11. Risks

| Risk | What we do |
|---|---|
| No official document sets out the CIN structure | Tested on 1.39 million real CINs. Sources and gaps are in RESEARCH.md |
| The 2026 state codes rest on one site | Accept them, since real CINs use them |
| MCA adds a new code later | Say "not a code we know", and keep the lists easy to update |
| "Valid" is read as "exists" | Say "valid format" and show the note (R16) |
| Private details in the AI chats | Check the export before making the repo public |
| Extra features eat the time | Build all Musts before any Should or Could |

## 12. Open points

| Question | Working assumption |
|---|---|
| Check automatically on paste? | Yes, and keep the button for typed edits. Not yet confirmed |
| Does "valid" mean format or existence? | Format. FileSure has not been asked, as far as this file knows |
| Use the FileSure logo? | No. Match the style, and say it is a take-home project |

## 13. Plan

| When | What |
|---|---|
| Tue 22 Dec | Study filesure.in, choose a layout, set up the repo, put a blank page online |
| Wed 23 Dec | Build the logic, pass the tests, build and polish the design, try it on a phone |
| Thu 24 Dec | Final checks, record the video, export the chats, submit by 6 pm |
