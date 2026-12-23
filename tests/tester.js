/*
  The tester. It runs the checking logic (checker.js) directly, with no page and nothing to install.

    node tests/tester.js                 totals for each group, and full details of any failure
    node tests/tester.js --all           every test: input, expected result, PRD requirement
    node tests/tester.js --assumptions   only the tests whose rule is not in the PRD

  Each test says what goes in, what should come out, and which requirement it covers.
  "R6 (X4)" means requirement R6 in docs/PRD.md, case X4 in docs/TESTS.md, which PRD goal 1 points to.
  Rules the PRD does not state are marked "not in PRD, my assumption".
  Expected answers are typed here from the docs, never read from the code being tested.
*/
const { checkText, countNumbers } = require("../checker.js");

const TODAY = new Date(2026, 11, 23);
const ASSUMED = "not in PRD, my assumption";
const tests = [];
let group = "";

// ------------------------------------------------------------------ the engine

// Shows hidden characters as codes, and shortens long text, so a report is readable.
function show(text) {
  if (typeof text !== "string") return String(text);
  const s = text.length > 90 ? text.slice(0, 60) + `... (${text.length.toLocaleString("en-IN")} characters)` : text;
  return JSON.stringify(s).replace(/[\u007f-\u00a0\u00ad\u2000-\u200f\u2028-\u202f\u2060-\u206f\u3000\ufe0f\ufeff]/g,
    c => "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0"));
}

// Reads one fact out of a result, using the same names the expectations use.
const READ = {
  valid: r => r.valid,
  kind: r => r.kind,
  value: r => r.value,
  company: r => r.facts && r.facts.kind,
  listed: r => r.facts && r.facts.listed,
  state: r => r.facts && r.facts.state,
  year: r => r.facts && r.facts.year,
  type: r => r.facts && r.facts.type,
  problems: r => r.problems.length,
  marked: r => r.problems.map(p => r.value.slice(p.start, p.end)).join(","),
  at: r => r.problems.map(p => p.start + 1).join(","),
  says: r => r.problems.map(p => `${p.title} ${p.detail}`.trim()).join(" | "),
  warns: r => r.warnings.join(" | "),
  notes: r => r.notes.join(" | "),
  fix: r => (r.problems.find(p => p.fix) || { fix: null }).fix?.value ?? null,
  line: r => r.line,
  duplicateOf: r => r.duplicateOf
};
const TEXT = ["says", "warns", "notes"]; // For these, the expected words must appear. "" means nothing at all.

function matches(key, want, got) {
  if (!TEXT.includes(key)) return want === got;
  return want === "" ? got === "" : [].concat(want).every(w => got.toLowerCase().includes(w.toLowerCase()));
}
const describe = (keys, from) => keys.map(k => `${k}: ${show(from[k])}`).join(", ");

// check(requirement, input, expected). "expected" is one result, or a list of results in order.
function check(covers, input, expected, about) {
  const list = [].concat(expected);
  tests.push({
    group, covers, about, input: show(input),
    expected: list.length ? list.map(e => describe(Object.keys(e), e)).join("  //  ") : "no results",
    run() {
      const got = checkText(input, TODAY).results;
      const ok = got.length === list.length && list.every((e, i) => Object.keys(e).every(k => matches(k, e[k], READ[k](got[i]))));
      const keys = [...new Set(list.flatMap(e => Object.keys(e)))];
      return { ok, actual: got.length ? got.slice(0, 4).map(r => describe(keys, Object.fromEntries(keys.map(k => [k, READ[k](r)])))).join("  //  ") : "no results" };
    }
  });
}
// custom(...): for whole-list tests. "run" returns what happened, and must equal "expected".
function custom(covers, input, expected, run, about) {
  tests.push({ group, covers, about, input, expected, run() { const actual = run(); return { ok: actual === expected, actual }; } });
}

const CIN = "L17110MH1973PLC019786", CIN2 = "U74996GJ2023PTC140363", LLP = "AAB-2596", LLP2 = "ACV-8905";
const good = value => ({ valid: true, value });
const splice = (s, i, remove, add) => s.slice(0, i) + add + s.slice(i + remove);

// ---------------------------------------------------------------------- group 1
group = "1. Valid numbers";

// Real, public CINs from docs/TESTS.md, except where the note says "made up".
[
  ["V1", "L17110MH1973PLC019786", "Listed", "Maharashtra", "1973", "Public"],
  ["V2", "U74996GJ2023PTC140363", "Unlisted", "Gujarat", "2023", "Private"],
  ["V3", "U85300WB2020OPC240708", "Unlisted", "West Bengal", "2020", "One person company"],
  ["V4", "U40108DL2020GOI367417", "Unlisted", "Delhi", "2020", "Central government company"],
  ["V5", "U60230UP2021SGC150339", "Unlisted", "Uttar Pradesh", "2021", "State government company"],
  ["V6", "U85320DL2020NPL372545", "Unlisted", "Delhi", "2020", "Not-for-profit (Section 8)"],
  ["V7", "U65929PN2021PLN199456", "Unlisted", "Maharashtra", "2021", "Nidhi company"],
  ["V8", "U72900TG2016FTC111661", "Unlisted", "Telangana", "2016", "Private, foreign subsidiary"],
  ["V9", "U72900CH2016FLC035927", "Unlisted", "Chandigarh", "2016", "Public, foreign subsidiary"],
  ["V10", "U92490PN2019GAP182182", "Unlisted", "Maharashtra", "2019", "Public, limited by guarantee"],
  ["V11", "U74999RJ2016GAT056448", "Unlisted", "Rajasthan", "2016", "Private, limited by guarantee"],
  ["V12", "U74220CT2016ULT002147", "Unlisted", "Chhattisgarh", "2016", "Private, unlimited liability"],
  ["V13", "U74999MH2000ULL123456", "Unlisted", "Maharashtra", "2000", "Public, unlimited liability", "made up, no real one found"]
].forEach(([id, cin, listed, state, year, type, about]) =>
  check(`R4 (${id})`, cin, { valid: true, kind: "cin", company: "Company", listed, state, year, type, warns: "" }, about || "real"));

// Every state code in docs/RESEARCH.md, section 2, typed out here. The numbers are made up.
Object.entries({
  AN: "Andaman and Nicobar Islands", AP: "Andhra Pradesh", AR: "Arunachal Pradesh", AS: "Assam", BR: "Bihar", CH: "Chandigarh",
  CT: "Chhattisgarh", DN: "Dadra and Nagar Haveli", DD: "Daman and Diu", DL: "Delhi", DC: "Delhi", GA: "Goa", GJ: "Gujarat",
  HR: "Haryana", HP: "Himachal Pradesh", JK: "Jammu and Kashmir", JH: "Jharkhand", KA: "Karnataka", KL: "Kerala", LH: "Ladakh",
  LD: "Lakshadweep", MP: "Madhya Pradesh", MH: "Maharashtra", PN: "Maharashtra", MR: "Maharashtra", ME: "Maharashtra", MN: "Manipur",
  ML: "Meghalaya", MZ: "Mizoram", NL: "Nagaland", OR: "Odisha", OD: "Odisha", PY: "Puducherry", PB: "Punjab", RJ: "Rajasthan",
  SK: "Sikkim", TN: "Tamil Nadu", TZ: "Tamil Nadu", TG: "Telangana", TS: "Telangana", TR: "Tripura", UP: "Uttar Pradesh",
  UW: "Uttar Pradesh", UR: "Uttarakhand", UT: "Uttarakhand", WB: "West Bengal", WR: "West Bengal"
}).forEach(([code, state]) => check("R4, PRD section 10 (every state code)", `U74999${code}2020PTC123456`, { valid: true, state }, "made up"));

const LLP_ONLY = { valid: true, kind: "llpin", company: "LLP", listed: null, state: null, year: null, type: null };
check("R5 (L1)", "AAA-1234", { ...LLP_ONLY, value: "AAA-1234" }, "from the brief");
check("R5 (L2)", LLP2, { ...LLP_ONLY, value: LLP2 }, "real");
check("R5 (L3)", LLP, { ...LLP_ONLY, value: LLP }, "real");
check("R5, R16 (L4)", "ZZZ-9999", { ...LLP_ONLY, value: "ZZZ-9999" }, "made up, not issued yet");
check("R2 (L5, D1)", "AAB2596", { ...LLP_ONLY, value: LLP, notes: "Usually written AAB-2596" });
check("R8 (P10, D5)", "L17110MH1973PTC019786", { valid: true, warns: "listed and private" }, "made up");
check(ASSUMED + ": a listed one person company warns too, as D5 does for private", "L17110MH2020OPC019786", { valid: true, warns: "one person company" }, "made up");

// ---------------------------------------------------------------------- group 2
group = "2. Wrong length";

// Position ranges of the six parts, from docs/RESEARCH.md, section 1.
const PARTS = [["listing letter", 0, 1, "A"], ["industry code", 1, 5, "1"], ["state code", 6, 2, "A"], ["year", 8, 4, "1"], ["company type", 12, 3, "A"], ["registration number", 15, 6, "1"]];
PARTS.forEach(([name, start, size, letterOrDigit]) => {
  const mid = start + Math.floor(size / 2);
  check("R6" + (name === "registration number" ? " (X1)" : ""), splice(CIN, mid, 1, ""),
    { valid: false, kind: "cin", problems: 1, says: [name, "20 characters", "needs 21"] }, `${name} one short`);
  check("R6" + (name === "registration number" ? " (X2)" : ""), splice(CIN, mid, 0, letterOrDigit),
    { valid: false, kind: "cin", problems: 1, says: [name, "22 characters", "needs 21"] }, `${name} one long`);
});
check("R6 (X12)", "UGJ2023PTC140363", { valid: false, kind: "cin", problems: 1, says: ["industry code is missing", "5 digits"] }, "real faulty record");
check("R6 (X13)", "U72UT2023PTC015311", { valid: false, kind: "cin", problems: 1, says: ["industry code has 2 digits", "needs 5"], marked: "72" }, "real faulty record");
check("R6 (L6)", "AA-1234", { valid: false, kind: "llpin", problems: 1, says: ["2 letters", "needs 3"], marked: "AA" });
check("R6 (same rule as L6)", "AAAA-1234", { valid: false, kind: "llpin", problems: 1, says: ["4 letters", "needs 3"], marked: "AAAA" });
check("R6 (L7)", "AAA-123", { valid: false, kind: "llpin", problems: 1, says: ["3 digits", "needs 4"], marked: "123" });
check("R6 (L8)", "AAA-12345", { valid: false, kind: "llpin", problems: 1, says: ["5 digits", "needs 4"], marked: "12345" });
check(ASSUMED + ": an LLPIN with no hyphen and a missing digit is still read as an LLPIN", "AAB259", { valid: false, kind: "llpin", says: ["3 digits", "needs 4"] });

// ---------------------------------------------------------------------- group 3
group = "3. Wrong characters";

// Every position of a CIN, one at a time: X where a digit goes, 7 where a letter goes. Neither looks like the right one.
for (let i = 0; i < 21; i++) {
  const digit = /\d/.test(CIN[i]), bad = digit ? "X" : "7";
  check("R6" + (i === 20 ? " (X6)" : ""), splice(CIN, i, 1, bad),
    { valid: false, kind: "cin", problems: 1, marked: bad, at: String(i + 1), says: `Position ${i + 1} must be`, fix: null }, `position ${i + 1}: ${digit ? "letter for a digit" : "digit for a letter"}`);
}
check("R6 (X3)", "X17110MH1973PLC019786", { valid: false, problems: 1, marked: "X", says: "Position 1 must be L or U, not X" });
for (let i = 0; i < 8; i++) if (i !== 3) {
  const bad = i < 3 ? "7" : "X", input = splice(LLP, i, 1, bad);
  check("R6" + (i === 1 ? " (L10)" : ""), input, { valid: false, kind: "llpin", problems: 1, marked: bad, at: String(i + 1) }, `LLPIN position ${i + 1}`);
}

// Look-alikes: suggest, never change the number.
[["R7 (X4)", "L1711OMH1973PLC019786", "O"], ["R7 (X5)", "L17110MHI973PLC019786", "I"], ["R7", "L17110MH1973PLC0I9786", "I"], ["R7", "LI7110MH1973PLC019786", "I"]]
  .forEach(([covers, input, marked]) => check(covers, input, { valid: false, value: input, problems: 1, marked, says: "Did you mean", fix: CIN }));
check("R7 (L9)", "AAA-12O4", { valid: false, value: "AAA-12O4", marked: "O", says: "Did you mean 0", fix: "AAA-1204" });
[["U74999MH2020PTC12345S", "U74999MH2020PTC123455", "S for 5"], ["U74999MH2020PTC12345B", "U74999MH2020PTC123458", "B for 8"], ["U74999MH2020PTC12345Z", "U74999MH2020PTC123452", "Z for 2"],
 ["U749990R2020PTC123456", "U74999OR2020PTC123456", "0 for O in a state code"], ["U74999MH20200PC123456", "U74999MH2020OPC123456", "0 for O in a type code"], ["117110MH1973PLC019786", CIN, "1 for L"]]
  .forEach(([input, fix, about]) => check(ASSUMED + ": R7 says \"likely typos\" but lists only O and I", input, { valid: false, value: input, fix }, about));
custom("R7. That a fix must lead to a valid number is " + ASSUMED, "2,000 made-up CINs, each with one digit typed as O or I", "every suggested fix gives a valid number", () => {
  for (let n = 0; n < 2000; n++) {
    const cin = `U${10101 + n}MH2010PTC${101010 + n * 7}`, spots = [...cin].map((c, i) => c === "0" || c === "1" ? i : -1).filter(i => i > 0), i = spots[n % spots.length];
    const r = checkText(splice(cin, i, 1, cin[i] === "0" ? "O" : "I"), TODAY).results[0];
    if (r.valid) return "a typo passed as valid: " + r.value;
    const f = r.problems[0].fix;
    if (f && !checkText(f.value, TODAY).results[0].valid) return `${r.value} was offered ${f.value}, which is not valid`;
  }
  return "every suggested fix gives a valid number";
});

check("R6 (X7)", "L17110ZZ1973PLC019786", { valid: false, problems: 1, marked: "ZZ", says: "ZZ is not a state code" });
check("R6, R7 (X8)", "L17110CG1973PLC019786", { valid: false, problems: 1, marked: "CG", says: "Chhattisgarh is CT", fix: "L17110CT1973PLC019786" });
check("R6, R7 (X9)", "L17110LA1973PLC019786", { valid: false, problems: 1, marked: "LA", says: "Ladakh is LH", fix: "L17110LH1973PLC019786" });
check(ASSUMED + ": UK is a common mix-up for Uttarakhand, treated like CG and LA", "L17110UK1973PLC019786", { valid: false, marked: "UK", says: "Uttarakhand is UT", fix: "L17110UT1973PLC019786" });
check("R6 (X11)", "L17110MH1973XYZ019786", { valid: false, problems: 1, marked: "XYZ", says: "XYZ is not a company type" });
check("R6 (X11)", "L17110MH1973LLC019786", { valid: false, problems: 1, marked: "LLC", says: "LLC is not a company type" }, "a foreign type code");
check("R6 (X10)", "L17110MH2099PLC019786", { valid: false, problems: 1, marked: "2099", says: "2099 is in the future" });
check("R6, section 8 Dates", "U74999MH2027PTC123456", { valid: false, problems: 1, marked: "2027", says: "future" }, "next year");
check("R4, section 8 Dates", "U74999MH2026PTC123456", { valid: true, warns: "" }, "this year");
custom("Section 8 Dates (X10)", "This year and next year, using the computer's own date", "this year valid, next year invalid", () => {
  const y = new Date().getFullYear(), ask = n => checkText(`U74999MH${n}PTC123456`).results[0].valid ? "valid" : "invalid";
  return `this year ${ask(y)}, next year ${ask(y + 1)}`;
});
check("R8 (P11, D6)", "U74999MH1700PLC123456", { valid: true, warns: "unusually early" }, "too old: the PRD says warn, not reject");
check("R8 (D6)", "U74999MH1849PLC123456", { valid: true, warns: "unusually early" });
check("R8 (D6)", "U74999MH1850PLC123456", { valid: true, warns: "" });
check(ASSUMED + ": D6 sets no lowest year, so year 0000 warns too", "U74999MH0000PLC123456", { valid: true, warns: "unusually early" });
check(ASSUMED + ": no rule against a registration number of all zeros", "U74999MH2020PTC000000", { valid: true });
check("R6 (X14)", "X17110ZZ2099XYZ019786", { valid: false, problems: 4, marked: "X,ZZ,2099,XYZ" }, "four problems at once");

// ---------------------------------------------------------------------- group 4
group = "4. Formatting noise";

check("R2 (M1)", CIN.toLowerCase(), good(CIN));
check("R2", "l17110Mh1973pLc019786", good(CIN), "mixed case");
check("R2 (M2)", "aab-2596", good(LLP));
check("R2 (M3)", `   ${CIN}   `, good(CIN));
check("R2 (M3)", `\t${CIN}\t`, good(CIN), "tabs around it");
check("R2 (M5, D2)", "L17110 MH1973 PLC019786", { ...good(CIN), notes: "spaces" });
check("R2 (M5, D2)", "L 17110 MH 1973 PLC 019786", { ...good(CIN), notes: "spaces" });
check(ASSUMED + ": spaces inside an LLPIN are ignored too, D2 names only CINs", "AAB - 2596", good(LLP));
check("R2 (M9)", `${CIN}\r\n${LLP}\r\n`, [{ ...good(CIN), line: 1 }, { ...good(LLP), line: 2 }], "Windows line breaks");
check("R1", `${CIN}\r${LLP}`, [good(CIN), good(LLP)], "old Mac line breaks");
[["\u200b", "zero-width space"], ["\u200d", "zero-width joiner"], ["\u2060", "word joiner"], ["\u00ad", "soft hyphen"], ["\u200e", "left-to-right mark"], ["\u202c", "end of direction mark"], ["\ufeff", "byte order mark"], ["\u2069", "direction isolate, added by some apps when copying"]].forEach(([c, name]) => {
  check("R2 (M4)", c + CIN + c, { ...good(CIN), problems: 0 }, name + " around it");
  check("R2 (M4)", splice(CIN, 6, 0, c), { ...good(CIN), problems: 0 }, name + " inside it");
});
[["\u00a0", "non-breaking space"], ["\u202f", "narrow non-breaking space"], ["\u3000", "wide space"]].forEach(([c, name]) => {
  check("R2 (M4)", c + CIN + c, good(CIN), name + " around it");
  check("R2 (M4, D2)", splice(CIN, 6, 0, c), good(CIN), name + " inside it");
});
[["\u2010", "hyphen"], ["\u2011", "non-breaking hyphen"], ["\u2013", "en dash"], ["\u2014", "em dash"], ["\u2212", "minus sign"]]
  .forEach(([c, name]) => check("R2" + (c === "\u2013" ? " (M6)" : ""), `AAB${c}2596`, good(LLP), name));
check(ASSUMED + ": quotes around a number are ignored", `"${CIN}"`, good(CIN));
check(ASSUMED + ": smart quotes around a number are ignored", `\u201c${CIN}\u201d`, good(CIN));
check(ASSUMED + ": smart quotes around a number are ignored", `\u2018${LLP}\u2019`, good(LLP));
check(ASSUMED + ": dashes inside a CIN are not ignored, but one fix removes them", "L17110-MH-1973-PLC-019786", { valid: false, kind: "cin", problems: 1, fix: CIN });
check("R2 (M7, D3)", `CIN: ${CIN}`, good(CIN));
check("R2 (D3)", `CIN:${CIN}`, good(CIN), "no space after the label");
check(ASSUMED + ": other labels work like \"CIN:\"", `CIN No. ${CIN}`, good(CIN));
check(ASSUMED + ": other labels work like \"CIN:\"", `LLPIN: ${LLP}`, good(LLP));
check(ASSUMED + ": other labels work like \"CIN:\"", `Corporate Identity Number: ${CIN}`, good(CIN));
check(ASSUMED + ": R1 makes a tab a separator, so a tab inside a CIN gives two pieces, both flagged", "L17110MH\t1973PLC019786", [{ valid: false }, { valid: false }]);
check(ASSUMED + ": a line break inside a CIN gives two lines, both flagged", "L17110MH\n1973PLC019786", [{ valid: false, line: 1 }, { valid: false, line: 2 }]);
check(ASSUMED + ": full-width letters and digits are read as normal ones", [...CIN].map(c => String.fromCharCode(c.charCodeAt(0) + 0xfee0)).join(""), good(CIN));

// ---------------------------------------------------------------------- group 5
group = "5. Bulk input";

check("R13 (P1)", "", []);
check(ASSUMED + ": no text at all is treated as empty", undefined, []);
check("R3 (P5)", CIN, { ...good(CIN), line: 1, duplicateOf: 0 }, "one item");
check("R9 (P5)", `${CIN}\nL17110ZZ1973PLC019786\nAAA-1234`, [good(CIN), { valid: false, marked: "ZZ" }, good("AAA-1234")], "mixed, in pasted order");
custom("R9 (P5)", "One valid CIN, one invalid CIN, one valid LLPIN", "3 total, 2 valid, 1 invalid", () => {
  const c = checkText(`${CIN}\nL17110ZZ1973PLC019786\nAAA-1234`, TODAY).counts;
  return `${c.total} total, ${c.valid} valid, ${c.invalid} invalid`;
});
check("R15 (P6, D4)", `${CIN}\n${LLP}\n${CIN}`, [{ duplicateOf: 0 }, { duplicateOf: 0 }, { valid: true, duplicateOf: 1 }]);
check("R15, R2", `${CIN}\n${CIN.toLowerCase()}\nAAB-2596\naab2596`, [{ duplicateOf: 0 }, { duplicateOf: 1 }, { duplicateOf: 0 }, { duplicateOf: 3 }], "same number, typed differently");
check("R15 (D4)", `${CIN}\n${CIN}\n${CIN}`, [{ duplicateOf: 0 }, { duplicateOf: 1 }, { duplicateOf: 1 }], "three times: always points to the first");
check(ASSUMED + ": a repeated wrong number is marked as a duplicate too", "AAA-123\nAAA-123", [{ valid: false, duplicateOf: 0 }, { valid: false, duplicateOf: 1 }]);
check("P4", `\n${CIN}\n\n   \n${LLP}\n\n`, [{ ...good(CIN), line: 2 }, { ...good(LLP), line: 5 }], "blank lines skipped, line numbers kept");
[["new lines", "\n"], ["commas", ","], ["comma and space (M8)", ", "], ["semicolons", ";"], ["tabs", "\t"], ["comma and new line", ",\n"], ["double commas", ",,"]]
  .forEach(([about, sep]) => check("R1", [CIN, CIN2, LLP].join(sep), [good(CIN), good(CIN2), good(LLP)], about));
check("R1", `${CIN}, ${CIN2}\n${LLP};${LLP2}\nAAA-1234`, [{ ...good(CIN), line: 1 }, { ...good(CIN2), line: 1 }, { ...good(LLP), line: 2 }, { ...good(LLP2), line: 2 }, { ...good("AAA-1234"), line: 3 }], "commas, semicolons and new lines together");
check(ASSUMED + ": two numbers with only a space between them are read as two", `${CIN} ${LLP}`, [good(CIN), good(LLP)]);
check(ASSUMED + ": a name beside a number is skipped, not marked wrong", `Reliance Industries Limited\t${CIN}`, good(CIN));
custom("R11 (P16)", "50 numbers with blank lines between", "50", () => String(countNumbers(Array.from({ length: 50 }, (_, i) => `U74996GJ2023PTC1${String(i).padStart(5, "0")}`).join("\n\n"))));

// 10,000 rows. The PRD says "almost at once" and "no loading screen", but gives no number.
const LIMIT_MS = 1000, times = [];
function speed(covers, about, text, total, valid) {
  tests.push({ group, covers, about, input: `${about} (${(text.length / 1000).toFixed(0)} KB)`,
    expected: `${total} results, ${valid} valid, under ${LIMIT_MS} ms`,
    run() {
      const t = process.hrtime.bigint(), c = checkText(text, TODAY).counts, ms = Number(process.hrtime.bigint() - t) / 1e6;
      times.push([about, ms]);
      return { ok: c.total === total && c.valid === valid && ms < LIMIT_MS, actual: `${c.total} results, ${c.valid} valid, in ${ms.toFixed(0)} ms` };
    } });
}
const many = f => Array.from({ length: 10000 }, (_, i) => f(i, String(i).padStart(6, "0")));
const SPEED = `R14 (P8). The ${LIMIT_MS} ms limit is ${ASSUMED}`;
speed(SPEED, "10,000 valid CINs", many((i, n) => `U74996GJ2023PTC${n}`).join("\n"), 10000, 10000);
speed(SPEED, "10,000 mixed rows: CINs, LLPINs and typos", many((i, n) => i % 4 === 0 ? `L1711OMH1973PLC${n}` : i % 4 === 1 ? `AAB-${n.slice(2)}` : `U74996GJ2023PTC${n}`).join("\n"), 10000, 7500);
speed(SPEED, "10,000 rows with a missing digit, the slowest kind", many((i, n) => `L1711MH1973PLC${n}`).join("\n"), 10000, 0);
speed(SPEED, "10,000 numbers on one line, with commas", many((i, n) => `U74996GJ2023PTC${n}`).join(","), 10000, 10000);

// ---------------------------------------------------------------------- group 6
group = "6. Junk input";

const junk = value => ({ valid: false, kind: "other", value });
check("R3 (N5)", "!!!???", junk("!!!???"));
check("R3 (N1)", "Infosys Limited", { ...junk("Infosys Limited"), says: "looks like a name" });
check("R3 (N2)", "F05010", { ...junk("F05010"), says: "FCRN" });
check("R3 (N3)", "019786", { ...junk("019786"), says: "registration number" });
check("R3 (N4)", "AAAAA1234A", { ...junk("AAAAA1234A"), says: "PAN" });
check("R3", "😀🎉🚀", junk("😀🎉🚀"), "emoji");
check("R3", "रिलायंस इंडस्ट्रीज लिमिटेड", junk("रिलायंस इंडस्ट्रीज लिमिटेड"), "Hindi");
check("R3", "中国石油公司", junk("中国石油公司"), "Chinese");
check(ASSUMED + ": an emoji beside a number is ignored", `✅ ${CIN}`, good(CIN));
check(ASSUMED + ": an emoji stuck to a number is flagged, and the fix removes it", `${CIN}😀`, { valid: false, kind: "cin", fix: CIN });
check(ASSUMED + ": Hindi digits are not read as normal digits", "L१७११०MH१९७३PLC०१९७८६", { valid: false });
check(ASSUMED + ": Russian letters that look like M and H are not accepted", "L17110\u041c\u041d1973PLC019786", { valid: false }, "a look-alike CIN");

// A fix that leaves the number wrong is worse than no fix.
const honestFix = (input, about) => custom("R7. That a fix must lead to a valid number is " + ASSUMED, show(input), "invalid, and any suggested fix gives a valid number", () => {
  const r = checkText(input, TODAY).results[0], f = READ.fix(r);
  if (r.valid) return "read as valid: " + r.value;
  if (f === null) return "invalid, and any suggested fix gives a valid number";
  const after = checkText(f, TODAY).results[0];
  return after.valid ? "invalid, and any suggested fix gives a valid number" : `offers ${show(f)}, which is still invalid: ${READ.says(after)}`;
}, about);
honestFix("L17110\u041c\u041d1973PLC019786", "Russian look-alike letters");
honestFix("L17110MH1973PLC01978?", "a symbol in place of the last digit");
honestFix("L17110M#1973PLC019786", "a symbol in place of a letter");
honestFix(`<b>${CIN}</b>`, "HTML around a CIN");

["<script>alert(1)</script>", "<img src=x onerror=alert(1)>", "<b>bold</b>", "=1+1"]
  .forEach(t => check("Section 8 Safety" + (t.startsWith("<script") ? " (N6)" : ""), t, junk(t), "comes back as the same plain text"));
check("Section 8 Safety", "javascript:alert(1)", { valid: false, kind: "other" });
check(ASSUMED + ": text we do not recognise is shown exactly as typed", "Acme (India)", junk("Acme (India)"), "a name ending in a bracket");
check(ASSUMED + ": a quoted name with a comma is one name, shown as typed", '"Acme, Inc (India)"', { ...junk('"Acme, Inc (India)"'), says: "looks like a name" });
check(ASSUMED + ": a name beside a number is skipped, not marked wrong", `"Acme, Inc (India)"\t${CIN}`, good(CIN), "a quoted name with a comma");
custom("Section 8 Safety (N6)", "The code of app.js", "no command that could turn pasted text into a page element or code", () => {
  const code = require("fs").readFileSync(require("path").join(__dirname, "../app.js"), "utf8");
  const bad = code.match(/innerHTML|outerHTML|insertAdjacentHTML|document\.write|createContextualFragment|\beval\(|new Function/g);
  return bad ? "found " + bad.join(", ") : "no command that could turn pasted text into a page element or code";
}, "tests/page_test.py also pastes real script tags in a browser");

function longLine(covers, about, text, total) {
  tests.push({ group, covers, about, input: `${about} (${text.length.toLocaleString("en-IN")} characters)`, expected: `${total} result(s), 0 valid, under ${LIMIT_MS} ms`,
    run() {
      const t = process.hrtime.bigint(), c = checkText(text, TODAY).counts, ms = Number(process.hrtime.bigint() - t) / 1e6;
      times.push([about, ms]);
      return { ok: c.total === total && c.valid === 0 && ms < LIMIT_MS, actual: `${c.total} result(s), ${c.valid} valid, in ${ms.toFixed(0)} ms` };
    } });
}
const LONG = `R14 (P9). The ${LIMIT_MS} ms limit is ${ASSUMED}`;
longLine(LONG, "one line of the letter A", "A".repeat(5000), 1);
longLine(LONG, "one very long line of the letter A", "A".repeat(1e6), 1);
longLine(LONG, "a CIN glued to itself many times", CIN.repeat(5000), 1);
longLine(LONG, "two words with a huge gap of spaces between them", "A" + " ".repeat(50000) + "B", 1);
longLine("R13, R14 (P3)", "only spaces, a lot of them", " ".repeat(1e6), 0);
check("R13 (P3)", "     ", [], "only spaces");
check("R13 (P3)", " \n\t\n \u00a0\n\u200b\n", [], "only spaces, tabs, hidden characters and blank lines");

// ------------------------------------------------------------------- the report

tests.forEach((t, i) => {
  t.id = "T" + (i + 1);
  try { Object.assign(t, t.run()); } catch (e) { t.ok = false; t.actual = "crashed: " + e.message; }
});
const print = t => console.log(`${t.ok ? "pass" : "FAIL"}  ${t.id}  ${t.about ? t.about : ""}\n      input:    ${t.input}\n      expected: ${t.expected}\n      ${t.ok ? "" : `actual:   ${t.actual}\n      `}covers:   ${t.covers}`);
const flags = process.argv.slice(2);
const failed = tests.filter(t => !t.ok), assumed = tests.filter(t => t.covers.includes(ASSUMED));

if (flags.includes("--all")) tests.forEach(print);
else if (flags.includes("--assumptions")) assumed.forEach(print);
else failed.forEach(print);

console.log("\nGroup                    Passed  Failed");
[...new Set(tests.map(t => t.group))].forEach(g => {
  const mine = tests.filter(t => t.group === g), ok = mine.filter(t => t.ok).length;
  console.log(g.padEnd(25) + String(ok).padStart(6) + String(mine.length - ok).padStart(8));
});
console.log("Total".padEnd(25) + String(tests.length - failed.length).padStart(6) + String(failed.length).padStart(8));
console.log("\nTime taken");
times.forEach(([name, ms]) => console.log(`  ${ms.toFixed(0).padStart(5)} ms  ${name}`));
console.log(`\n${assumed.length} tests rest on a rule that is not in the PRD. To see them: node tests/tester.js --assumptions`);
process.exit(failed.length ? 1 : 0);
