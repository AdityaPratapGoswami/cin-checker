/*
  Runs every logic test in TESTS.md, plus one test for each state and type code.
  Run it with:  node tests/logic.test.js
  Add --table to print each ID with its result.
*/
const { checkText } = require("../checker.js");
const { STATES, TYPES } = require("../codes.js");
const today = new Date(2026, 11, 22);
const out = [];
const test = (id, what, fn) => {
  let error = "";
  try { fn(); } catch (e) { error = e.message; }
  out.push({ id, what, error });
};
const must = (ok, msg) => { if (!ok) throw new Error(msg); };
const all = (t, d = today) => checkText(t, d).results;
const one = (t, d) => { const r = all(t, d); must(r.length === 1, `expected 1 result, got ${r.length}`); return r[0]; };
const said = r => r.problems.map(p => p.title + " " + p.detail).join(" | ");

// Section 1 and 2: valid CINs
const valid = (id, cin, listed, state, year, type) => test(id, cin, () => {
  const r = one(cin);
  must(r.valid, "not valid: " + said(r));
  must(r.facts.kind === "Company", "kind");
  if (listed) must(r.facts.listed === listed, "listed: " + r.facts.listed);
  must(r.facts.state === state, "state: " + r.facts.state);
  if (year) must(r.facts.year === year, "year: " + r.facts.year);
  if (type) must(r.facts.type === type, "type: " + r.facts.type);
  must(!r.warnings.length, "unexpected warning");
});
valid("V1", "L17110MH1973PLC019786", "Listed", "Maharashtra", "1973", "Public");
valid("V2", "U74996GJ2023PTC140363", "Unlisted", "Gujarat", "2023", "Private");
valid("V3", "U85300WB2020OPC240708", "Unlisted", "West Bengal", "2020", "One person company");
valid("V4", "U40108DL2020GOI367417", "Unlisted", "Delhi", "2020", "Central government company");
valid("V5", "U60230UP2021SGC150339", "Unlisted", "Uttar Pradesh", "2021", "State government company");
valid("V6", "U85320DL2020NPL372545", "Unlisted", "Delhi", "2020", "Not-for-profit (Section 8)");
valid("V7", "U65929PN2021PLN199456", "Unlisted", "Maharashtra", "2021", "Nidhi company");
valid("V8", "U72900TG2016FTC111661", "Unlisted", "Telangana", "2016", "Private, foreign subsidiary");
valid("V9", "U72900CH2016FLC035927", "Unlisted", "Chandigarh", "2016", "Public, foreign subsidiary");
valid("V10", "U92490PN2019GAP182182", "Unlisted", "Maharashtra", "2019", "Public, limited by guarantee");
valid("V11", "U74999RJ2016GAT056448", "Unlisted", "Rajasthan", "2016", "Private, limited by guarantee");
valid("V12", "U74220CT2016ULT002147", "Unlisted", "Chhattisgarh", "2016", "Private, unlimited liability");
valid("V13", "U74999MH2000ULL123456", "Unlisted", "Maharashtra", "2000", "Public, unlimited liability");
[["U46630TS2026PTC228010", "Telangana"], ["U45309OR2021PTC035432", "Odisha"], ["U62011OD2026PTC056711", "Odisha"],
 ["U65990UR2021PTC013368", "Uttarakhand"], ["U20221UT2026PTC022916", "Uttarakhand"], ["U72900TZ2021PTC037842", "Tamil Nadu"],
 ["U01100LH2021PTC011281", "Ladakh"], ["U86100DC2026PTC477442", "Delhi"], ["U46305MR2026PTC483976", "Maharashtra"],
 ["U01631ME2026PTC478110", "Maharashtra"], ["U62011UW2026PTC262609", "Uttar Pradesh"], ["U46510WR2026PTC298836", "West Bengal"]
].forEach(([c, s], i) => valid("S" + (i + 1), c, "Unlisted", s));

// Section 3 and part of 4: invalid. "n" is how many problems, "mark" the highlighted text.
const invalid = (id, input, n, words, mark, fix) => test(id, input, () => {
  const r = one(input);
  must(!r.valid, "was valid");
  must(r.problems.length === n, `expected ${n} problems, got ${r.problems.length}: ${said(r)}`);
  words.forEach(w => must(said(r).includes(w), `"${w}" not in: ${said(r)}`));
  if (mark !== undefined) {
    const got = r.problems.map(p => r.value.slice(p.start, p.end)).join(",");
    must(got === mark, `highlighted "${got}", expected "${mark}"`);
  }
  const f = r.problems[0].fix;
  must(fix ? f && f.value === fix : !f, "fix: " + JSON.stringify(f));
  if (fix) must(one(fix).valid, "the suggested fix is not valid");
  must(r.value === input.toUpperCase(), "the number was changed: " + r.value);
});
invalid("X1", "L17110MH1973PLC01978", 1, ["20 characters", "needs 21", "registration number has 5 digits"], "01978");
invalid("X2", "L17110MH1973PLC0197866", 1, ["22 characters", "needs 21", "registration number has 7 digits"], "0197866");
invalid("X3", "X17110MH1973PLC019786", 1, ["Position 1 must be L or U, not X"], "X");
invalid("X4", "L1711OMH1973PLC019786", 1, ["Position 6 is the letter O. Did you mean 0?"], "O", "L17110MH1973PLC019786");
invalid("X5", "L17110MHI973PLC019786", 1, ["Position 9 is the letter I. Did you mean 1?"], "I", "L17110MH1973PLC019786");
invalid("X6", "L17110MH1973PLC01978A", 1, ["Position 21 must be a digit, not A"], "A");
invalid("X7", "L17110ZZ1973PLC019786", 1, ["ZZ is not a state code we know"], "ZZ");
invalid("X8", "L17110CG1973PLC019786", 1, ["CG is not a CIN state code", "Chhattisgarh is CT"], "CG", "L17110CT1973PLC019786");
invalid("X9", "L17110LA1973PLC019786", 1, ["LA is not a CIN state code", "Ladakh is LH"], "LA", "L17110LH1973PLC019786");
invalid("X10", "L17110MH2099PLC019786", 1, ["2099 is in the future"], "2099");
invalid("X11", "L17110MH1973XYZ019786", 1, ["XYZ is not a company type we know"], "XYZ");
invalid("X12", "UGJ2023PTC140363", 1, ["industry code is missing", "5 digits"], "");
invalid("X13", "U72UT2023PTC015311", 1, ["industry code has 2 digits. It needs 5"], "72");
invalid("X14", "X17110ZZ2099XYZ019786", 4, ["Position 1", "ZZ", "2099", "XYZ"], "X,ZZ,2099,XYZ");
test("Year", "This year is valid, next year is not, using today's date", () => {
  for (const y of [2026, 2031]) {
    const d = new Date(y, 0, 1);
    must(one(`U74999MH${y}PTC123456`, d).valid, y + " should be valid");
    must(!one(`U74999MH${y + 1}PTC123456`, d).valid, y + 1 + " should be invalid");
  }
  const now = new Date().getFullYear();
  must(checkText(`U74999MH${now}PTC123456`).results[0].valid && !checkText(`U74999MH${now + 1}PTC123456`).results[0].valid, "default date");
});

// Section 4: LLPINs
const llp = (id, input, value) => test(id, input, () => {
  const r = one(input);
  must(r.valid && r.kind === "llpin" && r.facts.kind === "LLP", "not a valid LLPIN");
  must(r.value === value, "read as " + r.value);
  must(r.facts.state === null && r.facts.year === null && r.facts.listed === null && r.facts.type === null, "facts should be empty");
  must(!/exist/i.test(JSON.stringify(r)), "must not mention existence");
});
llp("L1", "AAA-1234", "AAA-1234"); llp("L2", "ACV-8905", "ACV-8905"); llp("L3", "AAB-2596", "AAB-2596");
llp("L4", "ZZZ-9999", "ZZZ-9999"); llp("L5", "AAB2596", "AAB-2596");
test("L5 note", "AAB2596", () => must(one("AAB2596").notes.join().includes("Usually written AAB-2596"), "no note"));
invalid("L6", "AA-1234", 1, ["2 letters. It needs 3"], "AA");
invalid("L7", "AAA-123", 1, ["3 digits. It needs 4"], "123");
invalid("L8", "AAA-12345", 1, ["5 digits. It needs 4"], "12345");
invalid("L9", "AAA-12O4", 1, ["letter O. Did you mean 0?"], "O", "AAA-1204");
invalid("L10", "A1A-1234", 1, ["first 3 characters must be letters"], "1");

// Section 5: messy input
const V1 = "L17110MH1973PLC019786";
const reads = (id, input, ...want) => test(id, JSON.stringify(input), () => {
  const r = all(input);
  must(r.map(x => x.value).join() === want.join(), "read as " + r.map(x => x.value).join());
  must(r.every(x => x.valid), "not valid");
});
reads("M1", "l17110mh1973plc019786", V1);
reads("M2", "aab-2596", "AAB-2596");
reads("M3", " \t  " + V1 + " \t ", V1);
reads("M4", "\u00A0" + V1.slice(0, 6) + "\u200B" + V1.slice(6) + "\uFEFF", V1);
reads("M5", "L17110 MH1973 PLC019786", V1);
test("M5 note", "spaces note", () => must(one("L17110 MH1973 PLC019786").notes.join().includes("spaces"), "no note"));
reads("M6", "AAB\u20132596", "AAB-2596");
reads("M7", "CIN: " + V1, V1);
reads("M8", V1 + ", AAB-2596", V1, "AAB-2596");
reads("M9", V1 + "\r\nAAB-2596\r\n", V1, "AAB-2596");
reads("R1", V1 + ";AAB-2596\tACV-8905", V1, "AAB-2596", "ACV-8905");
test("M9 lines", "Windows line numbers", () => must(all(V1 + "\r\nAAB-2596").map(r => r.line).join() === "1,2", "lines"));

// Section 6: not a number
const other = (id, input, word) => test(id, input, () => {
  const r = one(input);
  must(!r.valid && r.kind === "other", "kind " + r.kind);
  must(said(r).includes(word), said(r));
  must(r.value === input, "text changed to " + r.value);
});
other("N1", "Infosys Limited", "looks like a name");
other("N2", "F05010", "FCRN");
other("N3", "019786", "registration number");
other("N4", "AAAAA1234A", "PAN");
other("N5", "!!!???", "Not recognised");
other("N6", "<script>alert(1)</script>", "Not recognised");

// Section 7: the parts that are logic
test("P3", "only spaces", () => must(all(" \n\t\n \u00A0\n\u200B\n").length === 0, "should be empty"));
test("P4", "blank lines", () => must(all(`\n${V1}\n\n\nAAB-2596\n`).map(r => r.line).join() === "2,5", "lines"));
test("P5", "three results", () => {
  const r = checkText(`${V1}\nL17110ZZ1973PLC019786\nAAA-1234`, today);
  must(r.counts.valid === 2 && r.counts.invalid === 1, "counts");
  must(r.results.map(x => x.valid).join() === "true,false,true", "order");
});
test("P6", "duplicates", () => {
  const r = all(`${V1}\nAAB-2596\n${V1.toLowerCase()}\naab2596`);
  must(r.length === 4 && r.map(x => x.duplicateOf).join() === "0,0,1,2", r.map(x => x.duplicateOf).join());
});
test("P10", "listed and private", () => { const r = one("L17110MH1973PTC019786"); must(r.valid && /private/.test(r.warnings[0]), "warning"); });
test("P11", "early year", () => { const r = one("U74999MH1700PLC123456"); must(r.valid && /unusually early/.test(r.warnings[0]), "warning"); });
test("P11 edge", "1849 warns, 1850 does not", () => must(one("U74999MH1849PLC123456").warnings.length === 1 && !one("U74999MH1850PLC123456").warnings.length, "edge"));

// The choice made on 22 Dec: skip a name when its line also has a number, and say so
test("Q1", "two Excel columns", () => {
  const rows = Array.from({ length: 50 }, (_, i) => `${i + 1}\tSharma, Rao & Sons ${i} Pvt. Ltd.\tU74996GJ2023PTC1${String(i).padStart(5, "0")}`);
  const r = checkText("Sr No\tCompany Name\tCIN\n" + rows.join("\n"), today);
  must(r.counts.total === 50 && r.counts.valid === 50, JSON.stringify(r.counts));
  must(r.skipped > 50, "skipped " + r.skipped);
});
test("Q2", "name beside a broken number", () => { const r = all("Acme Limited\tL1711OMH1973PLC019786"); must(r.length === 1 && !r[0].valid, r.length); });
test("Q3", "name with a comma, no number", () => must(all("Infosys Limited, Bangalore").length === 1, "should be one"));
test("Q4", "name and number split by spaces", () => { const r = checkText(`Reliance Industries Limited ${V1}`, today); must(r.counts.valid === 1 && r.counts.total === 1 && r.skipped === 1, JSON.stringify(r.counts)); });
test("Q5", "a PAN beside a CIN is not hidden", () => must(all(`AAAAA1234A\t${V1}`).length === 2, "should be two"));
test("Q6", "two numbers with a space", () => must(all(`${V1} AAB-2596`).length === 2, "should be two"));
test("Q7", "Names are never read as numbers", () => ["3M India Limited", "Bajaj Auto Ltd", "Cinema Limited", "Page 3 Media Pvt Ltd", "20 Microns Limited", "ITC", "Company Name", "Flat 204, Mumbai 400021", "Mar 2023"]
  .forEach(n => all(n).forEach(r => must(r.kind === "other", n + " read as " + r.kind))));
test("Q8", "position of the text, for fixes", () => {
  const t = `x\nCIN: L1711OMH1973PLC019786, AAB-2596`; const r = all(t)[1];
  must(t.slice(r.start, r.end) === "L1711OMH1973PLC019786", t.slice(r.start, r.end));
});
test("Q9", "more broken CINs, right part blamed", () => {
  [["L1711MH1973PLC019786", "industry code has 4 digits"], ["L17110MH973PLC019786", "year has 3 digits"], ["L17110M1973PLC019786", "state code has 1 letter"],
   ["L17110MH1973PL019786", "company type has 2 letters"], ["17110MH1973PLC019786", "listing letter is missing"], ["L17110MH19973PLC019786", "year has 5 digits"],
   ["L17110-MH-1973-PLC-019786", "symbols"], ["L17110MH1973PLC", "registration number is missing"]]
    .forEach(([c, w]) => { const r = one(c); must(r.kind === "cin" && r.problems.length === 1 && said(r).includes(w), c + ": " + said(r)); });
});

// Found by stress testing on 22 Dec, after the first build
reads("T1", "AAB-2596 LLP", "AAB-2596");
reads("T2", `CIN ${V1} dated 12/3/2020`, V1);
reads("T3", `${V1}|AAB-2596`, V1, "AAB-2596");
reads("T4", `Reliance (${V1})`, V1);
reads("T5", `Reliance (${V1}) Mumbai 400021`, V1);
invalid("T6", "L17110UK1973PLC019786", 1, ["UK is not a CIN state code", "Uttarakhand is UT", "UR in older"], "UK", "L17110UT1973PLC019786");
test("T7", "a PAN in the same sentence gets its own result", () => must(all(`${V1} AAAAA1234A`).map(r => r.valid).join() === "true,false", "PAN was hidden"));
test("T9", "address columns from Excel are skipped, not marked invalid", () => {
  const r = checkText(`Acme Pvt Ltd\t${V1}\t12 MG Road, Pune 411001\nBeta LLP\tAAB-2596\tFlat 4, Mumbai 400021`, today);
  must(r.counts.total === 2 && r.counts.valid === 2, JSON.stringify(r.results.map(x => x.value)));
});
test("T8", "position of a number in brackets, for fixes", () => {
  const t = "Acme (L1711OMH1973PLC019786) Pune", r = one(t);
  must(t.slice(r.start, r.end) === "L1711OMH1973PLC019786", t.slice(r.start, r.end));
});

test("T10", "says which positions, and does not guess a missing digit", () => {
  must(one("L1711OMH1973PLC019786").problems[0].detail === "Positions 2 to 6 are the industry code. It has digits only.", "positions");
  must(one("L17110MH1973PLC01978").problems[0].detail.includes("cannot tell which digit"), "missing digit");
});

test("T11", "never suggests a year in the future", () => {
  must(one("U74999RJ2I16PTC055658").problems[0].fix === null, "suggested 2116");
  must(one("U74999RJ2O16PTC055658").problems[0].fix.value === "U74999RJ2016PTC055658", "lost a good fix");
});

// One test for every code
Object.keys(STATES).forEach(c => test("State " + c, STATES[c][0], () => must(one(`U74999${c}2020PTC123456`).facts.state === STATES[c][0], "state")));
Object.keys(TYPES).forEach(c => test("Type " + c, TYPES[c].name, () => must(one(`U74999MH2020${c}123456`).facts.type === TYPES[c].name, "type")));
test("Codes", "47 state codes and 13 types, as in RESEARCH.md", () => must(Object.keys(STATES).length === 47 && Object.keys(TYPES).length === 13, Object.keys(STATES).length + " and " + Object.keys(TYPES).length));

const failed = out.filter(t => t.error);
if (process.argv.includes("--table")) out.forEach(t => console.log(`${t.error ? "FAIL" : "pass"}  ${t.id}  ${t.what}`));
failed.forEach(t => console.log(`FAIL  ${t.id}  ${t.what}\n      ${t.error}`));
console.log(`${out.length - failed.length} of ${out.length} passed`);
process.exit(failed.length ? 1 : 0);
