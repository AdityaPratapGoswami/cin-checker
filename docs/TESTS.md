# CIN checker: test list

Written 22 Dec 2026, before any code. Rules come from [RESEARCH.md](RESEARCH.md).

- **Real** = seen in the brief, MCA-sourced records, a government notice, a listing site or FileSure.
- **Made** = invented or altered for the test.
- **(D1) to (D6)** = the expected answer follows a decision in section 8.
- "Valid" always means valid format, not proof that the company exists.

## 1. Valid CINs

| ID | Input | Listed | State | Year | Type | Source |
|---|---|---|---|---|---|---|
| V1 | `L17110MH1973PLC019786` | Listed | Maharashtra | 1973 | Public | Real, from the brief |
| V2 | `U74996GJ2023PTC140363` | Unlisted | Gujarat | 2023 | Private | Real, FileSure |
| V3 | `U85300WB2020OPC240708` | Unlisted | West Bengal | 2020 | One person company | Real |
| V4 | `U40108DL2020GOI367417` | Unlisted | Delhi | 2020 | Central government company | Real |
| V5 | `U60230UP2021SGC150339` | Unlisted | Uttar Pradesh | 2021 | State government company | Real |
| V6 | `U85320DL2020NPL372545` | Unlisted | Delhi | 2020 | Not-for-profit (Section 8) | Real |
| V7 | `U65929PN2021PLN199456` | Unlisted | Maharashtra | 2021 | Nidhi company | Real |
| V8 | `U72900TG2016FTC111661` | Unlisted | Telangana | 2016 | Private, foreign subsidiary | Real |
| V9 | `U72900CH2016FLC035927` | Unlisted | Chandigarh | 2016 | Public, foreign subsidiary | Real |
| V10 | `U92490PN2019GAP182182` | Unlisted | Maharashtra | 2019 | Public, limited by guarantee | Real |
| V11 | `U74999RJ2016GAT056448` | Unlisted | Rajasthan | 2016 | Private, limited by guarantee | Real |
| V12 | `U74220CT2016ULT002147` | Unlisted | Chhattisgarh | 2016 | Private, unlimited liability | Real |
| V13 | `U74999MH2000ULL123456` | Unlisted | Maharashtra | 2000 | Public, unlimited liability | Made. No real one found |

## 2. State codes that are easy to miss

All should be valid.

| ID | Input | State | Why it matters | Source |
|---|---|---|---|---|
| S1 | `U46630TS2026PTC228010` | Telangana | `TS` as well as `TG` (V8) | Real |
| S2 | `U45309OR2021PTC035432` | Odisha | Older code | Real |
| S3 | `U62011OD2026PTC056711` | Odisha | Newer code | Real |
| S4 | `U65990UR2021PTC013368` | Uttarakhand | Older code | Real |
| S5 | `U20221UT2026PTC022916` | Uttarakhand | Newer code | Real |
| S6 | `U72900TZ2021PTC037842` | Tamil Nadu | Coimbatore office code | Real |
| S7 | `U01100LH2021PTC011281` | Ladakh | `LH`, not `LA` | Real |
| S8 | `U86100DC2026PTC477442` | Delhi | New in 2026 | Real |
| S9 | `U46305MR2026PTC483976` | Maharashtra | New in 2026 | Real |
| S10 | `U01631ME2026PTC478110` | Maharashtra | New in 2026 | Real |
| S11 | `U62011UW2026PTC262609` | Uttar Pradesh | New in 2026 | Real |
| S12 | `U46510WR2026PTC298836` | West Bengal | New in 2026 | Real |

## 3. Invalid CINs

The message must name the exact problem. Wording can change, the meaning cannot.

| ID | Input | Expected problem |
|---|---|---|
| X1 | `L17110MH1973PLC01978` | 20 characters, needs 21. Registration number is 1 digit short |
| X2 | `L17110MH1973PLC0197866` | 22 characters, needs 21. Registration number is 1 digit too long |
| X3 | `X17110MH1973PLC019786` | Position 1 must be L or U, not X |
| X4 | `L1711OMH1973PLC019786` | Position 6 is the letter O. Did you mean 0? |
| X5 | `L17110MHI973PLC019786` | Position 9 is the letter I. Did you mean 1? |
| X6 | `L17110MH1973PLC01978A` | Position 21 must be a digit, not A |
| X7 | `L17110ZZ1973PLC019786` | ZZ is not a known state code |
| X8 | `L17110CG1973PLC019786` | CG is not a CIN state code. Chhattisgarh is CT |
| X9 | `L17110LA1973PLC019786` | LA is not a CIN state code. Ladakh is LH |
| X10 | `L17110MH2099PLC019786` | Year 2099 is in the future |
| X11 | `L17110MH1973XYZ019786` | XYZ is not a known company type |
| X12 | `UGJ2023PTC140363` | Industry code is missing (5 digits after U). Real dataset record |
| X13 | `U72UT2023PTC015311` | Industry code has 2 digits, needs 5. Real dataset record |
| X14 | `X17110ZZ2099XYZ019786` | Four problems, all listed: position 1, state, year, type |

**Year limit:** the current year is valid and next year is not. Use today's date, never a fixed year.

## 4. LLPINs

| ID | Input | Result | Expected detail |
|---|---|---|---|
| L1 | `AAA-1234` | Valid | LLP. State, year and listing: "Not contained in an LLPIN". From the brief |
| L2 | `ACV-8905` | Valid | Same. Real, registered Feb 2026 |
| L3 | `AAB-2596` | Valid | Same. Real, from a government notice |
| L4 | `ZZZ-9999` | Valid | Format only. Must not suggest that it exists |
| L5 | `AAB2596` | Valid (D1) | Note: usually written AAB-2596 |
| L6 | `AA-1234` | Invalid | 2 letters, needs 3 |
| L7 | `AAA-123` | Invalid | 3 digits, needs 4 |
| L8 | `AAA-12345` | Invalid | 5 digits, needs 4 |
| L9 | `AAA-12O4` | Invalid | The letter O in the digits. Did you mean 0? |
| L10 | `A1A-1234` | Invalid | The first 3 characters must be letters |

## 5. Messy but fixable input

Each should be read as the clean number.

| ID | Input | Read as |
|---|---|---|
| M1 | `l17110mh1973plc019786` | `L17110MH1973PLC019786` |
| M2 | `aab-2596` | `AAB-2596` |
| M3 | Spaces or tabs before and after a CIN | The CIN |
| M4 | A CIN with hidden characters (non-breaking or zero-width space) | The CIN |
| M5 | `L17110 MH1973 PLC019786` | `L17110MH1973PLC019786`, with a note (D2) |
| M6 | `AAB–2596` (long dash, as Word types it) | `AAB-2596` |
| M7 | `CIN: L17110MH1973PLC019786` | `L17110MH1973PLC019786` (D3) |
| M8 | `L17110MH1973PLC019786, AAB-2596` on one line | Two results (D3) |
| M9 | A list with Windows line endings | One result per line |

## 6. Not a CIN or LLPIN

| ID | Input | Expected |
|---|---|---|
| N1 | `Infosys Limited` | Not recognised. This tool needs a number, not a name |
| N2 | `F05010` | Looks like a foreign company number (FCRN), which this tool does not decode |
| N3 | `019786` | Not recognised. Looks like only the registration number |
| N4 | `AAAAA1234A` | Not recognised. Looks like a PAN |
| N5 | `!!!???` | Not recognised |
| N6 | `<script>alert(1)</script>` | Not recognised. Shown as plain text, nothing runs |

## 7. Whole-page behaviour

| ID | Situation | Expected |
|---|---|---|
| P1 | First visit, nothing typed | Clear what to do, with an example to try. No error |
| P2 | Check pressed with an empty box | A friendly prompt, no red error |
| P3 | Only spaces and blank lines | Same as P2 |
| P4 | Blank lines between CINs | Skipped, not counted as errors |
| P5 | V1, X7 and L1 together | 3 results in the order pasted. Summary: 2 valid, 1 invalid |
| P6 | The same CIN twice | Both shown, second marked as a duplicate (D4) |
| P7 | 1,000 lines | Every line gets a result and the page stays usable |
| P8 | 10,000 lines | Does not freeze or crash. No line is dropped without saying so |
| P9 | One line of 5,000 characters | Shortened on screen, layout does not break |
| P10 | `L17110MH1973PTC019786` | Valid, with a warning that listed and private do not normally go together (D5) |
| P11 | `U74999MH1700PLC123456` | Valid, with a warning that the year is unusually early (D6) |
| P12 | Phone, 360 px wide | No sideways page scroll, text readable, buttons easy to tap |
| P13 | Keyboard only | Can type, check and reach every result |
| P14 | Valid and invalid without colour | Still clear from words or icons |
| P15 | Tap "invalid" in the summary | Only invalid results show, with original line numbers. Easy to go back to all |
| P16 | Paste 50 numbers with blank lines between | The count says 50, before checking |
| P17 | Press "Try an example" | The box fills with valid, invalid and LLP numbers |
| P18 | Copy results, then paste into Excel | One row per number, each field in its own column |

## 8. Decisions (all confirmed by Aditya, 22 Dec 2026)

| ID | Question | Decision |
|---|---|---|
| D1 | Accept an LLPIN without its hyphen? | Yes, with a note |
| D2 | Accept spaces inside a CIN? | Yes, with a note |
| D3 | Accept a "CIN:" label and commas between numbers? | Yes. People paste from emails and spreadsheets |
| D4 | How to treat duplicates? | Show and mark them, never remove them |
| D5 | Listed company with a private type? | Valid with a warning. We have no official rule to reject it |
| D6 | Very old year? | Warn before 1850. We have no confirmed earliest year |
