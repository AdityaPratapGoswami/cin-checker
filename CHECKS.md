# Checks against the PRD

Run on 22 Dec 2026 in Chrome. Logic: 157 of 157 passed. Page: 43 of 43 passed on 23 Dec, in Chrome and in Safari's engine (WebKit).

Also stress-tested on the logic:

- 40,000 real records (30,000 CINs, 10,000 LLPINs): all read as valid.
- 60,000 real CINs with one character dropped, added or swapped: none passed as valid, and every one-click fix offered for a single problem led to a valid CIN.
- 30,000 lines of random characters: no crashes.

## Must requirements

| ID | Requirement | Result | How it was tested |
|---|---|---|---|
| R1 | Many numbers, with commas, tabs, semicolons | Pass | Logic tests |
| R2 | Clean the input | Pass | Logic tests |
| R3 | Tell a CIN, an LLPIN and anything else apart | Pass | Logic tests |
| R4 | All six fields for a valid CIN | Pass | Logic tests, one for each state and type code, and screenshots |
| R5 | LLPIN: say what it does not contain | Pass | Logic tests and screenshots |
| R6 | List every problem, highlight the wrong part | Pass | Logic tests check the words and the exact characters highlighted |
| R7 | Suggest a fix, never apply it silently | Pass | Logic tests, and pressing the fix and Undo in the browser |
| R8 | Warnings on odd but valid numbers | Pass | Logic and browser tests |
| R9 | Summary above results, in pasted order | Pass | Browser test |
| R10 | Filter to invalid only | Pass | Browser test |
| R11 | Live count | Pass | Browser test |
| R12 | Try an example | Pass | Browser test |
| R13 | Empty input handled kindly | Pass | Browser test |
| R14 | 10,000 lines and very long lines | Pass | Browser test, timed |
| R15 | Mark duplicates, keep both | Pass | Logic and browser tests |
| R16 | Say that valid does not mean it exists | Pass | Logic and browser tests |

## Should and Could

| ID | Requirement | Result | Note |
|---|---|---|---|
| R17 | Copy into Excel | Pass, with one gap | The copied text has one row for each number and one column for each field. Pasted into a spreadsheet by hand and worked. Not yet tried in Microsoft Excel itself |
| R18 | Link to the FileSure page | Not built | It is a Could. Company pages asked for a human check, so we could not confirm that a link works without the company name |

## Quality rules

| Area | Rule | Result | How it was tested |
|---|---|---|---|
| Phone | No sideways scroll at 360 px | Pass | Every state at 360, 390 and 1280 px, also checking for cut-off text and buttons under 44 px |
| Keyboard | Everything reachable | Pass | Typed, checked and reached filters, fix and copy with the keyboard only |
| Safety | Pasted text shown as plain text | Pass | Pasted script and image code. Nothing ran |
| Privacy | The list is never sent | Pass | Watched every request. The browser also blocks sending |
| Access | Opens for anyone | Not tested yet | Needs the live link |
| Dates | Uses today's date | Pass | Checked with 2026 and 2031 as today |
| Colour | Never the only signal | Pass | Each result has a word and an icon |

## Done by hand, 23 Dec 2026

- Tried on a real phone over Wi-Fi. Worked.
- Pasted the copied results into a spreadsheet. Worked.

## Still to do by hand

- Paste the copied results into Microsoft Excel itself.
- Open it in real Safari and in Firefox. Page tests pass in Safari's engine (WebKit), using Option and Tab, since Safari's Tab key skips buttons by default.
- Ask someone who has never seen it to check a list.
- Open the live link in a private window.

## Every test in TESTS.md, and the extra ones

IDs starting with Q cover the name column rule and other extra cases. P tests below run in the browser.

| ID | What | Result |
|---|---|---|
| V1 | L17110MH1973PLC019786 | Pass |
| V2 | U74996GJ2023PTC140363 | Pass |
| V3 | U85300WB2020OPC240708 | Pass |
| V4 | U40108DL2020GOI367417 | Pass |
| V5 | U60230UP2021SGC150339 | Pass |
| V6 | U85320DL2020NPL372545 | Pass |
| V7 | U65929PN2021PLN199456 | Pass |
| V8 | U72900TG2016FTC111661 | Pass |
| V9 | U72900CH2016FLC035927 | Pass |
| V10 | U92490PN2019GAP182182 | Pass |
| V11 | U74999RJ2016GAT056448 | Pass |
| V12 | U74220CT2016ULT002147 | Pass |
| V13 | U74999MH2000ULL123456 | Pass |
| S1 | U46630TS2026PTC228010 | Pass |
| S2 | U45309OR2021PTC035432 | Pass |
| S3 | U62011OD2026PTC056711 | Pass |
| S4 | U65990UR2021PTC013368 | Pass |
| S5 | U20221UT2026PTC022916 | Pass |
| S6 | U72900TZ2021PTC037842 | Pass |
| S7 | U01100LH2021PTC011281 | Pass |
| S8 | U86100DC2026PTC477442 | Pass |
| S9 | U46305MR2026PTC483976 | Pass |
| S10 | U01631ME2026PTC478110 | Pass |
| S11 | U62011UW2026PTC262609 | Pass |
| S12 | U46510WR2026PTC298836 | Pass |
| X1 | L17110MH1973PLC01978 | Pass |
| X2 | L17110MH1973PLC0197866 | Pass |
| X3 | X17110MH1973PLC019786 | Pass |
| X4 | L1711OMH1973PLC019786 | Pass |
| X5 | L17110MHI973PLC019786 | Pass |
| X6 | L17110MH1973PLC01978A | Pass |
| X7 | L17110ZZ1973PLC019786 | Pass |
| X8 | L17110CG1973PLC019786 | Pass |
| X9 | L17110LA1973PLC019786 | Pass |
| X10 | L17110MH2099PLC019786 | Pass |
| X11 | L17110MH1973XYZ019786 | Pass |
| X12 | UGJ2023PTC140363 | Pass |
| X13 | U72UT2023PTC015311 | Pass |
| X14 | X17110ZZ2099XYZ019786 | Pass |
| Year | This year is valid, next year is not, using today's date | Pass |
| L1 | AAA-1234 | Pass |
| L2 | ACV-8905 | Pass |
| L3 | AAB-2596 | Pass |
| L4 | ZZZ-9999 | Pass |
| L5 | AAB2596 | Pass |
| L5 note | AAB2596 | Pass |
| L6 | AA-1234 | Pass |
| L7 | AAA-123 | Pass |
| L8 | AAA-12345 | Pass |
| L9 | AAA-12O4 | Pass |
| L10 | A1A-1234 | Pass |
| M1 | "l17110mh1973plc019786" | Pass |
| M2 | "aab-2596" | Pass |
| M3 | " \t  L17110MH1973PLC019786 \t " | Pass |
| M4 | " L17110​MH1973PLC019786﻿" | Pass |
| M5 | "L17110 MH1973 PLC019786" | Pass |
| M5 note | spaces note | Pass |
| M6 | "AAB–2596" | Pass |
| M7 | "CIN: L17110MH1973PLC019786" | Pass |
| M8 | "L17110MH1973PLC019786, AAB-2596" | Pass |
| M9 | "L17110MH1973PLC019786\r\nAAB-2596\r\n" | Pass |
| R1 | Semicolon and tab between numbers | Pass |
| M9 lines | Windows line numbers | Pass |
| N1 | Infosys Limited | Pass |
| N2 | F05010 | Pass |
| N3 | 019786 | Pass |
| N4 | AAAAA1234A | Pass |
| N5 | !!!??? | Pass |
| N6 | &lt;script>alert(1)&lt;/script> | Pass |
| P3 | only spaces | Pass |
| P4 | blank lines | Pass |
| P5 | three results | Pass |
| P6 | duplicates | Pass |
| P10 | listed and private | Pass |
| P11 | early year | Pass |
| P11 edge | 1849 warns, 1850 does not | Pass |
| Q1 | two Excel columns | Pass |
| Q2 | name beside a broken number | Pass |
| Q3 | name with a comma, no number | Pass |
| Q4 | name and number split by spaces | Pass |
| Q5 | a PAN beside a CIN is not hidden | Pass |
| Q6 | two numbers with a space | Pass |
| Q7 | Names are never read as numbers | Pass |
| Q8 | position of the text, for fixes | Pass |
| Q9 | more broken CINs, right part blamed | Pass |
| T1 | Text after a number, "AAB-2596 LLP" | Pass |
| T2 | A number inside a sentence with a date | Pass |
| T3 | Numbers split by a vertical bar | Pass |
| T4, T5 | A number in brackets after a name | Pass |
| T6 | UK is not a state code, suggests UT | Pass |
| T7 | A PAN beside a CIN gets its own result | Pass |
| T8 | Position of a number in brackets, for fixes | Pass |
| T9 | Address columns from Excel are skipped | Pass |
| T10 | Names the positions, and does not guess a missing digit | Pass |
| T11 | Never suggests a year in the future | Pass |
| State AN | Andaman and Nicobar Islands | Pass |
| State AP | Andhra Pradesh | Pass |
| State AR | Arunachal Pradesh | Pass |
| State AS | Assam | Pass |
| State BR | Bihar | Pass |
| State CH | Chandigarh | Pass |
| State CT | Chhattisgarh | Pass |
| State DN | Dadra and Nagar Haveli | Pass |
| State DD | Daman and Diu | Pass |
| State DL | Delhi | Pass |
| State DC | Delhi | Pass |
| State GA | Goa | Pass |
| State GJ | Gujarat | Pass |
| State HR | Haryana | Pass |
| State HP | Himachal Pradesh | Pass |
| State JK | Jammu and Kashmir | Pass |
| State JH | Jharkhand | Pass |
| State KA | Karnataka | Pass |
| State KL | Kerala | Pass |
| State LH | Ladakh | Pass |
| State LD | Lakshadweep | Pass |
| State MP | Madhya Pradesh | Pass |
| State MH | Maharashtra | Pass |
| State PN | Maharashtra | Pass |
| State MR | Maharashtra | Pass |
| State ME | Maharashtra | Pass |
| State MN | Manipur | Pass |
| State ML | Meghalaya | Pass |
| State MZ | Mizoram | Pass |
| State NL | Nagaland | Pass |
| State OR | Odisha | Pass |
| State OD | Odisha | Pass |
| State PY | Puducherry | Pass |
| State PB | Punjab | Pass |
| State RJ | Rajasthan | Pass |
| State SK | Sikkim | Pass |
| State TN | Tamil Nadu | Pass |
| State TZ | Tamil Nadu | Pass |
| State TG | Telangana | Pass |
| State TS | Telangana | Pass |
| State TR | Tripura | Pass |
| State UP | Uttar Pradesh | Pass |
| State UW | Uttar Pradesh | Pass |
| State UR | Uttarakhand | Pass |
| State UT | Uttarakhand | Pass |
| State WB | West Bengal | Pass |
| State WR | West Bengal | Pass |
| Type PTC | Private | Pass |
| Type PLC | Public | Pass |
| Type OPC | One person company | Pass |
| Type NPL | Not-for-profit (Section 8) | Pass |
| Type PLN | Nidhi company | Pass |
| Type FTC | Private, foreign subsidiary | Pass |
| Type FLC | Public, foreign subsidiary | Pass |
| Type GOI | Central government company | Pass |
| Type SGC | State government company | Pass |
| Type GAP | Public, limited by guarantee | Pass |
| Type GAT | Private, limited by guarantee | Pass |
| Type ULT | Private, unlimited liability | Pass |
| Type ULL | Public, unlimited liability | Pass |
| Codes | 47 state codes and 13 types, as in RESEARCH.md | Pass |
| P1 | First visit: headline, box and example, no error | Pass |
| P2 | Check with an empty box: friendly prompt, not red | Pass |
| P3 | Only blank lines: same prompt | Pass |
| P16 | 50 numbers with blank lines: count says 50 before checking | Pass |
| P4 | Blank lines skipped, line numbers kept | Pass |
| P17 | Example has valid, invalid and LLP numbers | Pass |
| P5 | Checks on paste, right order, right totals | Pass |
| P6 | Duplicate shown and marked | Pass |
| P7 | 1,000 lines: all counted, rows load as you scroll (0.02 s to results, 1,000 rows reached) | Pass |
| P8 | 10,000 lines: all counted, rows load as you scroll (0.08 s to results, 10,000 rows reached) | Pass |
| Gutter | Line numbers follow the box at line 10,000 | Pass |
| P8b | 10,000 broken lines, the slowest case (0.42 s) | Pass |
| P9 | One line of 5,000 characters at 360 px | Pass |
| P9 | One line of 5,000 characters at 390 px | Pass |
| P9 | One line of 5,000 characters at 1280 px | Pass |
| P10 | Listed and private: valid with a warning | Pass |
| P11 | Very early year: valid with a warning | Pass |
| Phone | Box and Check button on the first screen at 360 px (button ends at 536 of 740) | Pass |
| P12 | No sideways scroll or cut-off text in any state at 360 px (13 states) | Pass |
| P12 | Every button is at least 44 px at 360 px | Pass |
| Phone | Box and Check button on the first screen at 390 px (button ends at 512 of 844) | Pass |
| P12 | No sideways scroll or cut-off text in any state at 390 px (13 states) | Pass |
| P12 | Every button is at least 44 px at 390 px | Pass |
| P12 | No sideways scroll or cut-off text in any state at 1280 px (13 states) | Pass |
| P12 | Every button is at least 44 px at 1280 px | Pass |
| P13 | Keyboard only: type, check, reach filters, fix and copy | Pass |
| P14 | Words and icons, not only colour | Pass |
| R6 | The full reason shows in the table too | Pass |
| P15 | Invalid filter keeps line numbers, easy to go back | Pass |
| R7 | Fix is applied only when pressed, on that line only | Pass |
| R7 | Undo puts it back | Pass |
| Step 7 | Typed edits do not wipe the results, and say they are out of date | Pass |
| P18 | Copy: one row each, each field in its own column (Clipboard text checked. Excel itself not opened) | Pass |
| N6 | Pasted code is shown as text and does not run | Pass |
| R16 | Says a valid format does not prove the company exists | Pass |
| Privacy | Nothing sent anywhere: only the page's own files are loaded | Pass |
| Privacy | The browser blocks the page from sending data | Pass |
| Errors | No errors in the browser console | Pass |
| Hero | Spotlight follows the mouse, and does nothing while it is still | Pass |
| Hero | No spotlight with reduced motion, background still shown | Pass |
| Hero | No spotlight on touch screens, background still shown | Pass |
| Hero | Gone, with no work on mouse moves, once there are results | Pass |
| File | Also works by double-clicking index.html | Pass |
