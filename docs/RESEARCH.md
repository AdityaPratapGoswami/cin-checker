# CIN and LLPIN format: rules and evidence

Researched 22 Dec 2026.

**Evidence grades**
- **A, official:** government text we read ourselves.
- **B, tested:** checked against MCA-sourced registration records.
- **C, secondary:** explainer sites only. Not confirmed officially.

We did not find an official MCA document that spells out the CIN structure. The layout below comes from secondary sources, then was tested on 1.39 million real CINs.

## 1. CIN: 21 characters, 6 parts

| Position | Part | Rule | Grade |
|---|---|---|---|
| 1 | Listing status | `L` = listed, `U` = unlisted | C. The records we tested only contain `U` |
| 2 to 6 | Industry code | 5 digits | B for shape, C for meaning |
| 7 to 8 | State or ROC code | 2 letters from the list in section 2 | B for most, see table |
| 9 to 12 | Year of incorporation | 4 digits | B, matches the registration date |
| 13 to 15 | Company type | 3 letters from the list in section 3 | B for most, see table |
| 16 to 21 | Registration number | 6 digits | B for shape |

Pattern: `[LU]` + 5 digits + 2 letters + 4 digits + 3 letters + 6 digits.

There is no known check digit. A mistyped digit can still look valid.

### Test result

| Records | Period | CINs | Fit the pattern |
|---|---|---|---|
| India Data Portal, older file | Jan 2016 to Oct 2023 | 1,014,639 | 1,014,589 |
| India Data Portal, newer file | Nov 2023 to Sep 2025 | 379,386 | 379,384 |

- We viewed all 52 misses. The only fault is the industry code: 46 have none (16 characters) and 6 have 2 digits instead of 5 (18 characters). Every other part is normal.
- 50 of the 52 were registered between Feb and Sep 2023. We checked one on FileSure (22 Dec 2026): the dataset has `UGJ2023PTC140363`, FileSure shows `U74996GJ2023PTC140363`. The state, year, type, registration number and date (19 Apr 2023) all match. The name differs (Arkonik Space India in the dataset, Arkonik Fibertech India on FileSure), probably a later name change. So this company has a normal 21-character CIN today. The other 51 are unchecked.
- The checker should mark them invalid and say the industry code is incomplete.
- In the older file, the year matched the registration date in every CIN that fit.
- Many raw CINs had stray spaces in front. We removed those before testing.

## 2. State codes

"Records" means we saw the code beside that state in MCA-sourced records.

| Code | State or UT | Evidence |
|---|---|---|
| AN | Andaman and Nicobar Islands | Records |
| AP | Andhra Pradesh | Records. Older Telangana companies had AP too |
| AR | Arunachal Pradesh | Records |
| AS | Assam | Records |
| BR | Bihar | Records |
| CH | Chandigarh | Records |
| CT | Chhattisgarh | Records |
| DN | Dadra and Nagar Haveli | Records show the merged UT name |
| DD | Daman and Diu | Records show the merged UT name |
| DL | Delhi | Records |
| DC | Delhi (ROC Delhi-II) | New in 2026. 1 CIN seen on a listing site |
| GA | Goa | Records |
| GJ | Gujarat | Records |
| HR | Haryana | Records |
| HP | Himachal Pradesh | Records |
| JK | Jammu and Kashmir | Records. Some Ladakh companies have JK |
| JH | Jharkhand | Records |
| KA | Karnataka | Records |
| KL | Kerala | Records |
| LH | Ladakh | Records (48). `LA` never appears |
| LD | Lakshadweep | Records (20) |
| MP | Madhya Pradesh | Records |
| MH | Maharashtra | Records |
| PN | Maharashtra (ROC Pune) | Records |
| MR | Maharashtra (ROC Mumbai-II) | New in 2026. 1 CIN seen on a listing site |
| ME | Maharashtra (ROC Nagpur) | New in 2026. 3 CINs seen on a listing site |
| MN | Manipur | Records |
| ML | Meghalaya | Records |
| MZ | Mizoram | Records |
| NL | Nagaland | Records |
| OR | Odisha, older | Records, to Jan 2023 |
| OD | Odisha, newer | Records, from Feb 2023 |
| PY | Puducherry | Records |
| PB | Punjab | Records |
| RJ | Rajasthan | Records |
| SK | Sikkim | Records, only 3 CINs |
| TN | Tamil Nadu | Records |
| TZ | Tamil Nadu (ROC Coimbatore) | Records |
| TG | Telangana | Records, to Jan 2023 |
| TS | Telangana | Records, from Jan 2023 |
| TR | Tripura | Records |
| UP | Uttar Pradesh | Records |
| UW | Uttar Pradesh (ROC UP-II, Noida) | New in 2026. 3 CINs seen on a listing site |
| UR | Uttarakhand, older | Records, to Jan 2023 |
| UT | Uttarakhand, newer | Records, from Feb 2023 |
| WB | West Bengal | Records |
| WR | West Bengal (ROC Kolkata-II) | New in 2026. 3 CINs seen on a listing site |

**The five 2026 codes.** The new ROC offices are official (notification S.O. 4850(E) and an MCA notice). The two-letter codes themselves are grade C: one explainer, plus real CINs on the same site.

**Telangana.** Accept both `TG` and `TS`. One news site says all CINs moved from `TS` to `TG`, but a November 2026 explainer calls `TS` the newer code, and new 2026 CINs still show `TS`.

**Do not copy GST or vehicle codes.** For example, Chhattisgarh is `CT` in a CIN, not `CG`.

## 3. Company type codes

| Code | Meaning | Evidence |
|---|---|---|
| PTC | Private limited company | Records |
| PLC | Public limited company | Records |
| OPC | One person company | Records |
| NPL | Not-for-profit (Section 8) company | Records for use, C for meaning |
| PLN | Nidhi company (a public company for members' savings and loans) | **Our inference.** 8,039 of 8,040 names contain "Nidhi" |
| FTC | Private company, subsidiary of a foreign company | Records |
| FLC | Public company, subsidiary of a foreign company | Records |
| GOI | Central (Union) government company | Records |
| SGC | State government company | Records |
| GAP | Public company limited by guarantee | Records, few |
| GAT | Private company limited by guarantee | Records, few |
| ULT | Private company with unlimited liability | Records (11) |
| ULL | Public company with unlimited liability | C only. Never seen in the records |

`PLN` was missing from the explainers we read. A checker built from them would wrongly reject thousands of real companies.

## 4. LLPIN: 3 letters, hyphen, 4 digits

Example: `AAA-1234`. That is 7 characters plus the hyphen.

- **Official (A):** LLP Rules, 2009, Rule 14(2) says each LLP gets an LLPIN "in one consecutive series". Rule 3(2) says LLPs must quote it on forms.
- **Tested (B):** all 452,623 LLPINs in the records (2016 to Feb 2026) fit this pattern.
- **Before 2016:** covered only by a 2018 ROC Delhi strike-off notice. About 1,080 of its 1,171 LLPINs read cleanly and fit. The misses we viewed look like scanning errors (such as `MD-1975` for `AAD-1975`).
- **Not covered:** foreign LLPs, which use an FLLPIN.
- **Not issued yet:** the highest LLPIN in the records is `ACV-8905` (Feb 2026). `ZZZ-9999` fits the pattern but is far beyond it.
- **What it contains:** only a serial number. It has no state, year, listing status or type.
- **Year:** letters broadly follow time, but the series overlap and jump (`ABC` to `ABZ` to `ACA`). Do not show an estimated year as fact.

## 5. What a CIN cannot tell you

- **Whether the company exists.** A made-up number can fit every rule.
- **Whether it is active.** Status is not in the CIN.
- **Today's industry.** The code is what was recorded when the CIN was issued.
- **Certain current facts.** A CIN is reissued when a company lists, converts or moves state (C), so someone may paste an old one.

## 6. Databases

| Source | Covers | Access | Limits |
|---|---|---|---|
| [MCA portal](https://www.mca.gov.in) | Companies and LLPs | Free lookup, one at a time | The official source. CAPTCHA, according to org-id.guide |
| [data.gov.in Company Master Data](https://www.data.gov.in/resource/registrars-companies-roc-wise-company-master-data) | Companies. LLPs not confirmed | Free download and API. API needs a key | Notes say data runs to 3 Nov 2023, though the page says updated Oct 2026 |
| [India Data Portal](https://ckandev.indiadataportal.com/dataset/company-registrations) | New registrations: companies Jan 2016 to Sep 2025, LLPs Jan 2016 to Feb 2026 | Free API, no key needed for our queries | Not a full register. Has errors. Looks like a development address. Licence: Open Data Commons Attribution |
| [FileSure](https://filesure.in) | Company pages, found by searching | Basic details, including the CIN, are visible without signing in | Some fields need an account or payment. API access not checked |

We found no free, complete and current database covering both.

**Recommendation:** check format in the browser, with no database. Use India Data Portal records as test data only.

**Known data errors:** many October 2017 rows have the wrong state, and October 2017 to February 2018 has private companies labelled as one person companies. We trusted the main pattern, not single rows.

## 7. Proposed checker rules

1. Trim spaces and hidden characters, and convert to capitals. Skip blank lines.
2. Decide whether the line looks like a CIN or an LLPIN. If neither, say so.
3. Check CIN length, then each part. Report every problem, with its position.
4. Reject unknown state and type codes, and name the code.
5. Reject a future year, using today's date rather than a fixed year.
6. If a letter sits where a digit belongs (such as O for 0), suggest the fix but do not apply it silently.
7. For LLPINs, show "Not contained in an LLPIN" for state, year and listing.
8. Say "valid format", not "company exists".

## 8. Decisions and limits

The first three were confirmed on 22 Dec 2026. See section 8 of [TESTS.md](TESTS.md).

- **LLPIN without a hyphen** (`AAA1234`): accept it with a note.
- **`L` with a private or one person type:** looks contradictory. Show a warning, not a rejection. Not tested on real data.
- **Very old years:** we have no confirmed earliest year. Show a warning before 1850.
- **LLP founded before 1 April 2009:** cannot be detected, since the LLPIN has no year.
- **Foreign companies (such as `F05010`) and foreign LLPs:** they have other identifiers (FCRN and FLLPIN). Suggest a helpful message for FCRNs. We did not confirm the FLLPIN format.

## 9. Sources

**Official**
- [LLP Rules, 2009, GSR 229(E)](https://taxindiaonline.com/RC2/pdfdocs/llp_rules.pdf) (copy hosted by Tax India Online)
- [S.O. 4850(E), 23 Oct 2025, new ROCs](https://ibclaw.in/establishment-of-rocs-under-companies-act-2013-mca-notification-no-so-4850e-dated-23-10-2025/) (copy hosted by IBC Laws)
- [MCA home page notice, 12 Feb 2026](https://www.mca.gov.in/content/mca/global/en/home.html): new ROCs effective 16 Feb 2026
- [PIB release, 4 Aug 2011](https://pib.gov.in/newsite/PrintRelease.aspx?relid=73930): a CIN is mandatory for all companies

**Records**
- [India Data Portal, Company Registrations](https://ckandev.indiadataportal.com/dataset/company-registrations), which credits MCA's monthly reports
- [FalconEbiz ROC pages](https://www.falconebiz.com/company/companies_roc_wise.html), for 2026 CINs

**Secondary**
- [FalconEbiz: CIN format and state codes](https://www.falconebiz.com/blogs/cin-number-meaning-format-and-state-codes-explained.html)
- [FalconEbiz: NIC code in a CIN](https://www.falconebiz.com/blogs/nic-code-in-cin-how-to-read-a-company-s-industry-code.html)
- [Wikipedia: Corporate Identification Number](https://en.wikipedia.org/wiki/Corporate_Identification_Number)
- [TaxGuru: AP to TG change](https://taxguru.in/company-law/mca-cin-companies-located-telangana-state.html)
- [Taxscan: TS to TG change](https://taxscan.in/mca-portal-update-telangana-govt-orders-update-of-corporate-identification-numbers-from-ts-to-tg-uploaded/403048)
- [CorpIntel: LLPIN, CIN and FCRN](https://corpintel.io/blog/llpin-cin-fcrn-identifier-differences)
- [org-id.guide: IN-MCA](https://org-id.guide/list/IN-MCA)
