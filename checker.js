/*
  The checking logic. It knows nothing about the page: text goes in, results come out.

    CinChecker.checkText(text, today)
      -> { results, skipped, counts }

  How it works, in order:
    1. Split the text into lines, and lines into cells (comma, tab, semicolon, |).
    2. In each cell, find the number and ignore labels such as "CIN:".
    3. Decide what it is: a CIN, an LLPIN, or something else.
    4. Check it part by part and list every problem.
    5. Mark duplicates and count the totals.
*/
(function (root) {
  "use strict";

  var codes = typeof require === "function" && typeof module !== "undefined"
    ? require("./codes.js") : root.CinCodes;
  var STATES = codes.STATES, STATE_MIXUPS = codes.STATE_MIXUPS, TYPES = codes.TYPES;

  var EARLIEST_USUAL_YEAR = 1850; // Decision D6: warn before this, never reject.

  // The six parts of a CIN. "kind" says what characters the part is made of.
  var PARTS = [
    { key: "listing",  name: "listing letter",      size: 1, kind: "letter" },
    { key: "industry", name: "industry code",       size: 5, kind: "digit" },
    { key: "state",    name: "state code",          size: 2, kind: "letter" },
    { key: "year",     name: "year",                size: 4, kind: "digit" },
    { key: "type",     name: "company type",        size: 3, kind: "letter" },
    { key: "reg",      name: "registration number", size: 6, kind: "digit" }
  ];
  var CIN_LENGTH = 21;
  var SLOTS = []; // Which part each of the 21 positions belongs to.
  PARTS.forEach(function (p, i) { for (var n = 0; n < p.size; n++) SLOTS.push(i); });

  // Characters that look alike. Used only to suggest a fix.
  var LETTER_TO_DIGIT = { O: "0", Q: "0", I: "1", L: "1", Z: "2", S: "5", G: "6", B: "8" };
  var DIGIT_TO_LETTER = { "0": "O", "1": "I", "2": "Z", "5": "S", "6": "G", "8": "B" };

  function isLetter(c) { return c >= "A" && c <= "Z"; }
  function isDigit(c) { return c >= "0" && c <= "9"; }
  function fits(c, kind) { return kind === "digit" ? isDigit(c) : isLetter(c); }
  function count(n, word) { return n + " " + word + (n === 1 ? "" : "s"); }
  function replaceAt(s, i, len, by) { return s.slice(0, i) + by + s.slice(i + len); }

  // ---------------------------------------------------------------- cleaning

  var HIDDEN = "\\u00AD\\u200B-\\u200F\\u202A-\\u202E\\u2060-\\u2064\\u2066-\\u2069\\uFEFF";
  var HIDDEN_ALL = new RegExp("[" + HIDDEN + "]", "g");
  var DASHES = /[\u2010-\u2015\u2212\uFE58\uFE63\uFF0D]/g;
  var EDGE_START = new RegExp("^[\\s" + HIDDEN + "\"'`\u201C\u201D\u2018\u2019(\\[]+");
  var EDGE_END = new RegExp("[\\s" + HIDDEN + "\"'`\u201C\u201D\u2018\u2019)\\].]+$");
  var LIST_MARK = /^(?:\d{1,5}[.)]|[\u2022*\-])\s+/;
  var LABEL = /^(?:cin\s*(?:\/|or)\s*llpin|llpin|cin)(?![a-z0-9])\s*(?:(?:no|number|num)(?![a-z0-9]))?\s*[.:=#\-\u2010-\u2015]*\s*/i;

  function clean(s) {
    return s.replace(HIDDEN_ALL, "").normalize("NFKC").replace(DASHES, "-").toUpperCase();
  }

  // ---------------------------------------------------------- what is this?

  /*
    Lines the typed characters up against the 21 positions of a CIN, so that a missing or
    extra character is blamed on the right part. This is the standard "edit distance" method:
    try every way to match, skip or add a character, and keep the cheapest.
    Returns the text of each part, and the total cost (0 = perfect shape).
  */
  function alignToCin(s) {
    var n = s.length, m = CIN_LENGTH, i, j;
    var cost = [], step = [];
    for (i = 0; i <= n; i++) { cost.push(new Array(m + 1)); step.push(new Array(m + 1)); }
    for (i = 0; i <= n; i++) for (j = 0; j <= m; j++) {
      if (!i && !j) { cost[0][0] = 0; continue; }
      var best = Infinity, how = "";
      if (i && j) {
        var ok = fits(s[i - 1], PARTS[SLOTS[j - 1]].kind);
        var c = cost[i - 1][j - 1] + (ok ? 0 : 1);
        if (c <= best) { best = c; how = "match"; }
      }
      if (j && cost[i][j - 1] + 1 < best) { best = cost[i][j - 1] + 1; how = "missing"; }
      if (i && cost[i - 1][j] + 1 < best) { best = cost[i - 1][j] + 1; how = "extra"; }
      cost[i][j] = best; step[i][j] = how;
    }
    var owner = new Array(n); // Which part each typed character belongs to.
    i = n; j = m;
    while (i || j) {
      var h = step[i][j];
      if (h === "match") { owner[i - 1] = SLOTS[j - 1]; i--; j--; }
      else if (h === "missing") j--;
      else {
        var before = j ? SLOTS[j - 1] : 0, after = j < m ? SLOTS[j] : before;
        var ch = s[i - 1];
        owner[i - 1] = !fits(ch, PARTS[before].kind) && fits(ch, PARTS[after].kind) ? after : before;
        i--;
      }
    }
    var parts = PARTS.map(function () { return { start: -1, text: "" }; });
    for (i = 0; i < n; i++) {
      var p = parts[owner[i]];
      if (p.start < 0) p.start = i;
      p.text += s[i];
    }
    // An empty part starts where the part before it ended.
    for (i = 0, j = 0; i < parts.length; i++) {
      if (parts[i].start < 0) parts[i].start = j;
      j = parts[i].start + parts[i].text.length;
    }
    return { parts: parts, cost: cost[n][m] };
  }

  var CIN_SHAPE = /^[A-Z]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6}$/;
  var LLPIN_SHAPE = /^[A-Z]{3}-?\d{4}$/;

  function isPerfect(s) { return CIN_SHAPE.test(s) || /^[A-Z]{3}-\d{4}$/.test(s); }

  function looksLikeCin(s, maxCost) {
    if (CIN_SHAPE.test(s)) return true;
    var bare = s.replace(/[^A-Z0-9]/g, "");
    if (bare.length < 12 || bare.length > 32 || s.length > 40) return false;
    var letters = bare.replace(/[0-9]/g, "").length, digits = bare.length - letters;
    if (letters < 2 || digits < 6) return false;
    return alignToCin(bare).cost <= maxCost;
  }

  function looksLikeLlpin(s) {
    if (LLPIN_SHAPE.test(s)) return true;
    var m = /^([A-Z0-9]{1,5})-([A-Z0-9]{1,7})$/.exec(s);
    if (m) {
      return /[A-Z]/.test(m[1]) && m[2].replace(/[^0-9]/g, "").length * 2 >= m[2].length;
    }
    if (/^[A-Z]{2,4}\d{3,5}$/.test(s)) return s.length >= 6 && s.length <= 8;
    if (!/^[A-Z0-9]{7}$/.test(s)) return false;
    var wrong = 0;
    for (var i = 0; i < 7; i++) if (!fits(s[i], i < 3 ? "letter" : "digit")) wrong++;
    return wrong === 1;
  }

  // Other things people paste. The first match wins.
  var OTHERS = [
    { id: "fcrn", test: /^F\d{5}$/, title: "This looks like a foreign company number (FCRN).",
      detail: "This tool reads CINs and LLPINs only." },
    { id: "pan", test: /^[A-Z]{5}\d{4}[A-Z]$/, title: "Not recognised. This looks like a PAN.",
      detail: "Paste the CIN or LLPIN instead." },
    { id: "gstin", test: /^\d{2}[A-Z]{5}\d{4}[A-Z][A-Z0-9]Z[A-Z0-9]$/, title: "Not recognised. This looks like a GSTIN.",
      detail: "Paste the CIN or LLPIN instead." },
    { id: "reg", test: /^\d{6}$/, title: "Not recognised. This looks like only the registration number.",
      detail: "That is the last 6 digits of a CIN. Paste all 21 characters." }
  ];

  // "Mar 2023" is a date, not the LLPIN MAR-2023.
  var MONTH_YEAR = /^(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)(19|20)\d\d$/;

  function identify(s, spaced) {
    for (var i = 0; i < OTHERS.length; i++) if (OTHERS[i].test.test(s)) return OTHERS[i].id;
    if (spaced && MONTH_YEAR.test(s)) return "other";
    // With spaces, "Flat 204" could pass for a broken LLPIN, so be stricter.
    if (spaced ? LLPIN_SHAPE.test(s) || (s.indexOf("-") > 0 && looksLikeLlpin(s)) : looksLikeLlpin(s)) return "llpin";
    if (looksLikeCin(s, spaced ? 5 : 9)) return "cin";
    return "other";
  }
  function isNumberKind(kind) { return kind === "cin" || kind === "llpin"; }

  var NAME_CHARS = /^[\p{L}\p{M}\p{N}\s.,'&()\/@+:\-]+$/u;

  // Plain words, row numbers and dates: things that sit beside a number in a spreadsheet.
  function isSideText(s) {
    if (/^\d{1,5}[.)]?$/.test(s)) return true;
    if (/^\d{1,4}[\/.\-]\d{1,2}[\/.\-]\d{1,4}$/.test(s)) return true;
    return isName(s) || isAddress(s);
  }
  // "Mumbai 400021": several words, with no CIN, LLPIN or PAN among them.
  function isAddress(s) {
    var words = s.split(/\s+/);
    return words.length > 1 && NAME_CHARS.test(s) && /\p{L}{2}/u.test(s) &&
      words.every(function (w) { var k = identify(w); return k === "other" || k === "reg"; });
  }
  function isName(s) {
    if (!NAME_CHARS.test(s)) return false;
    var letters = (s.match(/\p{L}/gu) || []).length;
    var solid = s.replace(/\s/g, "").length;
    return letters >= 2 && letters / solid >= 0.6;
  }

  // ------------------------------------------------------ reading the text

  // Finds the number or numbers in one cell. "from" is where the cell starts in the full text.
  function readCell(raw, from) {
    var start = 0, end = raw.length, m;
    function trim() {
      var t = raw.slice(start, end);
      if ((m = EDGE_START.exec(t))) start += m[0].length;
      t = raw.slice(start, end);
      if ((m = EDGE_END.exec(t))) end -= m[0].length;
    }
    trim();
    if (start >= end) {
      var left = raw.replace(HIDDEN_ALL, "").trim();
      return left ? [make("other", raw, raw, from, from + raw.length)] : [];
    }
    if ((m = LIST_MARK.exec(raw.slice(start, end)))) { start += m[0].length; trim(); }
    if ((m = LABEL.exec(raw.slice(start, end)))) {
      start += m[0].length; trim();
      if (start >= end) return [{ kind: "label" }];
    }
    var body = raw.slice(start, end);
    var words = [], re = /\S+/g;
    while ((m = re.exec(body))) {
      // "(L17110MH1973PLC019786)" in the middle of a line: leave the brackets and quotes out.
      var open = EDGE_START.exec(m[0]), skip = open ? open[0].length : 0;
      var core = m[0].slice(skip).replace(EDGE_END, "");
      if (clean(core)) words.push({ text: clean(core), at: m.index + skip, len: core.length });
    }
    if (!words.length) return [];
    var joined = words.map(function (w) { return w.text; }).join("");
    var spaced = words.length > 1;
    var whole = make(identify(joined, spaced), joined, body, from + start, from + end, spaced);

    // Where the whole cell sits. Text that is not a number is shown from here, brackets and quotes included.
    whole.cell = [from, from + raw.length];

    // One number, or one number with spaces inside it (D2).
    if (!spaced || CIN_SHAPE.test(joined) || LLPIN_SHAPE.test(joined)) return [whole];

    // Several words: some may be complete numbers, such as "Reliance L17110MH1973PLC019786".
    var strong = words.map(function (w) {
      return /^[A-Z]{3}-\d{4}$/.test(w.text) || (w.text.length >= 16 && looksLikeCin(w.text, 5));
    });
    // A perfect number in a sentence counts, whatever words are around it.
    var sentence = words.some(function (w) { return isPerfect(w.text); });
    // Other numbers beside it, such as a PAN, get their own result. A 6-digit one may be a PIN code.
    var keep = words.map(function (w, i) {
      var kind = identify(w.text);
      return strong[i] || (sentence && kind !== "other" && kind !== "reg");
    });
    var rest = words.filter(function (w, i) { return !keep[i]; })
      .map(function (w) { return w.text; }).join(" ").replace(LABEL, "");
    if (strong.indexOf(true) >= 0 && (!rest || !/[A-Z0-9]/.test(rest) || isSideText(rest) || sentence)) {
      var found = [];
      words.forEach(function (w, i) {
        if (!keep[i]) return;
        var a = from + start + w.at;
        found.push(make(identify(w.text), w.text, w.text, a, a + w.len));
      });
      if (/[A-Z0-9]/.test(rest)) found.push({ kind: "side" });
      return found;
    }
    // A name that happens to look a little like a number is still a name.
    if (isNumberKind(whole.kind) && isName(body) && !/\d{3}/.test(joined)) whole.kind = "other";
    return [whole];
  }

  function make(kind, value, original, start, end, spaced) {
    return { kind: kind, value: value, original: original.replace(HIDDEN_ALL, "").trim(),
             start: start, end: end, spaced: !!spaced };
  }

  function readText(text) {
    var items = [], skipped = 0;
    var lineRe = /\r\n|[\n\r\u2028\u2029\u0085\v\f]/g;
    var lineNo = 0, pos = 0, done = false;
    while (!done) {
      lineNo++;
      var brk = lineRe.exec(text);
      var stop = brk ? brk.index : text.length;
      var line = text.slice(pos, stop);
      if (line.trim()) readLine(line, pos, lineNo);
      if (brk) pos = brk.index + brk[0].length; else done = true;
    }
    return { items: items, skipped: skipped };

    function readLine(line, from, no) {
      var found = [], cellRe = /[^,;|\t]+/g, m;
      while ((m = cellRe.exec(line))) {
        readCell(m[0], from + m.index).forEach(function (x) { found.push(x); });
      }
      var hasNumber = found.some(function (x) { return isNumberKind(x.kind); });
      var hasLabel = found.some(function (x) { return x.kind === "label"; });
      var lastName = null;
      found.forEach(function (x) {
        if (x.kind === "label") { if (!hasNumber) skipped++; return; }
        if (x.kind === "side") { skipped++; return; }
        var side = x.kind === "other" && isSideText(clean(x.original));
        // Names beside a number, and heading rows such as "Company name, CIN", are skipped and counted.
        if (side && (hasNumber || hasLabel)) { skipped++; return; }
        // "Infosys Limited, Bangalore" is one name, not two.
        if (side && lastName) {
          lastName.end = x.end;
          if (lastName.cell && x.cell) lastName.cell[1] = x.cell[1];
          lastName.original = text.slice(lastName.start, x.end).replace(HIDDEN_ALL, "").trim();
          return;
        }
        x.line = no;
        items.push(x);
        lastName = side ? x : null;
      });
    }
  }

  // --------------------------------------------------------- checking a CIN

  /*
    A problem is { start, end, missing, title, detail, fix }.
    start and end mark the wrong characters. missing is how many more are needed.
    fix is { label, value }: a suggestion only. The page never applies it unasked.
  */
  function checkCin(s, today) {
    var problems = [], warnings = [], facts = null;

    // Work on letters and digits only, but remember where each one sat.
    var at = [], bare = "", odd = [];
    for (var i = 0; i < s.length; i++) {
      if (isLetter(s[i]) || isDigit(s[i])) { at.push(i); bare += s[i]; } else odd.push(i);
    }
    at.push(s.length);
    // Offer to remove symbols only if that leaves a valid CIN. Otherwise a symbol replaced a real character.
    var cleanFix = odd.length && CIN_SHAPE.test(bare) && !checkCin(bare, today).problems.length
      ? { label: odd.length > 1 ? "Remove the symbols" : "Remove it", value: bare } : null;
    odd.forEach(function (i, n) {
      if (n && odd[n - 1] === i - 1) return; // Report a run of symbols once.
      problems.push({ start: i, end: i + 1, title: "Position " + (i + 1) + " is \"" + s[i] + "\". A CIN has only letters and digits.",
        detail: "", fix: cleanFix });
    });
    if (odd.length > 1) problems.splice(0, problems.length, {
      marks: odd, start: odd[0], end: odd[0] + 1,
      title: "This has symbols in it. A CIN has only letters and digits.", detail: "",
      fix: cleanFix });

    var parts = alignToCin(bare).parts, ok = {};
    PARTS.forEach(function (def, n) {
      var text = parts[n].text, from = parts[n].start;
      var a = at[from], b = text ? at[from + text.length - 1] + 1 : a;
      var before = problems.length;

      if (text.length !== def.size) {
        problems.push(sizeProblem(def, text, a, b, bare));
      } else if (def.key === "listing") {
        if (text !== "L" && text !== "U") {
          var l = text === "1" || text === "I";
          problems.push({ start: a, end: b,
            title: "Position " + (a + 1) + " must be L or U, not " + text + "." + (l ? " Did you mean L?" : ""),
            detail: "L means listed. U means unlisted.",
            fix: l ? { label: "Change " + text + " to L", value: replaceAt(s, a, 1, "L") } : null });
        }
      } else {
        for (var k = 0; k < text.length; k++) {
          if (!fits(text[k], def.kind)) problems.push(charProblem(s, at[from + k], text, k, def, today));
        }
        if (problems.length === before) codeProblem(def, text, a, b);
      }
      ok[def.key] = problems.length === before;
    });

    function codeProblem(def, text, a, b) {
      if (def.key === "state" && !STATES[text]) {
        var mix = STATE_MIXUPS[text];
        problems.push(mix
          ? { start: a, end: b, title: text + " is not a CIN state code. Did you mean " + mix.use + "?",
              detail: mix.state + " is " + mix.use + " in a CIN" + (mix.older ? ", or " + mix.older + " in older ones" : "") + ".",
              fix: { label: "Change " + text + " to " + mix.use, value: replaceAt(s, a, b - a, mix.use) } }
          : { start: a, end: b, title: text + " is not a state code we know.",
              detail: "Positions 7 and 8 should be a state code, such as MH for Maharashtra.", fix: null });
      }
      if (def.key === "type" && !TYPES[text]) {
        problems.push({ start: a, end: b, title: text + " is not a company type we know.",
          detail: "Positions 13 to 15 should be a type, such as PTC for private or PLC for public.", fix: null });
      }
      if (def.key === "year" && Number(text) > today.getFullYear()) {
        problems.push({ start: a, end: b, title: "The year " + text + " is in the future.",
          detail: "Positions 9 to 12 are the year the company was registered.", fix: null });
      }
    }

    if (!problems.length) {
      var state = STATES[parts[2].text], type = TYPES[parts[4].text], year = Number(parts[3].text);
      facts = { kind: "Company", listed: parts[0].text === "L" ? "Listed" : "Unlisted",
                state: state[0], office: state[1] || "", year: parts[3].text, type: type.name };
      if (parts[0].text === "L" && type.isPrivate) {
        warnings.push("Listed and " + (parts[4].text === "OPC" ? "one person company" : "private") + " do not normally go together.");
      }
      if (year < EARLIEST_USUAL_YEAR) warnings.push("The year " + parts[3].text + " is unusually early.");
    }
    return { problems: problems, warnings: warnings, facts: facts };
  }

  function sizeProblem(def, text, a, b, bare) {
    var unit = def.kind, title;
    if (!text) title = "The " + def.name + " is missing. It needs " + count(def.size, unit) + ".";
    else title = "The " + def.name + " has " + count(text.length, isAll(text, unit) ? unit : "character") +
                 ". It needs " + def.size + ".";
    var detail = bare.length === CIN_LENGTH ? ""
      : "This CIN has " + count(bare.length, "character") + ". It needs " + CIN_LENGTH + ".";
    if (def.key === "reg" && text && text.length < def.size) detail += " We cannot tell which digit is missing, so check it at the source.";
    if (def.key === "industry" && !text) detail = "It goes right after the first letter. " + detail;
    return { start: a, end: b, missing: Math.max(0, def.size - text.length),
             title: title, detail: detail.trim(), fix: null };
  }
  function isAll(text, kind) {
    return text.split("").every(function (c) { return fits(c, kind); });
  }

  // One wrong character: a letter where a digit belongs, or the other way round.
  function charProblem(s, i, text, k, def, today) {
    var c = s[i], swap;
    var first = SLOTS.indexOf(PARTS.indexOf(def)) + 1;
    var where = s.length === CIN_LENGTH // Positions only help when nothing is missing or extra.
      ? "Positions " + first + " to " + (first + def.size - 1) + " are the " + def.name + ". It has " + def.kind + "s only."
      : "The " + def.name + " has " + def.kind + "s only.";
    if (def.kind === "digit") {
      swap = LETTER_TO_DIGIT[c];
      // 2I16 would become 2116. Do not suggest a year that is itself wrong.
      if (swap && def.key === "year" && Number(replaceAt(text, k, 1, swap)) > today.getFullYear()) swap = "";
      if (swap) return { start: i, end: i + 1, title: "Position " + (i + 1) + " is the letter " + c + ". Did you mean " + swap + "?",
        detail: where, fix: { label: "Change " + c + " to " + swap, value: replaceAt(s, i, 1, swap) } };
    } else {
      swap = DIGIT_TO_LETTER[c];
      // Suggest a letter only if it makes a code we know.
      var made = swap && replaceAt(text, k, 1, swap);
      if (made && ((def.key === "state" && STATES[made]) || (def.key === "type" && TYPES[made]))) {
        return { start: i, end: i + 1, title: "Position " + (i + 1) + " is the number " + c + ". Did you mean the letter " + swap + "?",
          detail: where, fix: { label: "Change " + c + " to " + swap, value: replaceAt(s, i, 1, swap) } };
      }
    }
    return { start: i, end: i + 1, title: "Position " + (i + 1) + " must be a " + def.kind + ", not " + c + ".", detail: where, fix: null };
  }

  // ------------------------------------------------------ checking an LLPIN

  var LLP_FACTS = { kind: "LLP", listed: null, state: null, office: "", year: null, type: null };

  function checkLlpin(s) {
    var problems = [], notes = [];
    if (LLPIN_SHAPE.test(s)) {
      if (s.indexOf("-") < 0) {
        s = s.slice(0, 3) + "-" + s.slice(3);
        notes.push("Usually written " + s + ".");
      }
      return { value: s, problems: problems, notes: notes, facts: LLP_FACTS };
    }
    var dash = s.indexOf("-");
    var cut = dash >= 0 ? dash : (/^[A-Z]*(?=\d+$)/.exec(s) || ["AAA"])[0].length;
    var left = s.slice(0, cut), from = dash >= 0 ? dash + 1 : cut, right = s.slice(from);
    var rule = "An LLPIN is 3 letters, a hyphen, then 4 digits, such as AAB-2596.";

    if (!isAll(left, "letter")) {
      var bad = left.search(/[^A-Z]/);
      problems.push({ start: bad, end: bad + 1, title: "The first 3 characters must be letters. Position " + (bad + 1) + " is " + left[bad] + ".", detail: rule, fix: null });
    }
    if (left.length !== 3) {
      problems.push({ start: 0, end: left.length, missing: Math.max(0, 3 - left.length),
        title: "It starts with " + count(left.length, isAll(left, "letter") ? "letter" : "character") + ". It needs 3.", detail: rule, fix: null });
    }
    for (var i = 0; i < right.length; i++) {
      if (isDigit(right[i])) continue;
      var c = right[i], swap = LETTER_TO_DIGIT[c], p = from + i;
      problems.push(swap
        ? { start: p, end: p + 1, title: "Position " + (p + 1) + " is the letter " + c + ". Did you mean " + swap + "?", detail: rule,
            fix: { label: "Change " + c + " to " + swap, value: replaceAt(s, p, 1, swap) } }
        : { start: p, end: p + 1, title: "Position " + (p + 1) + " must be a digit, not " + c + ".", detail: rule, fix: null });
    }
    if (right.length !== 4) {
      problems.push({ start: from, end: s.length, missing: Math.max(0, 4 - right.length),
        title: "It ends with " + count(right.length, isAll(right, "digit") ? "digit" : "character") + ". It needs 4.", detail: rule, fix: null });
    }
    return { value: s, problems: problems, notes: notes, facts: null };
  }

  // -------------------------------------------------------- everything else

  function explainOther(item) {
    var known = OTHERS.filter(function (o) { return o.id === item.kind; })[0];
    if (known) return { title: known.title, detail: known.detail };
    if (isName(item.original) && item.original.length <= 200) {
      return { title: "This looks like a name. Paste its CIN instead.", detail: "This tool checks numbers. It cannot look up names." };
    }
    return { title: "Not recognised as a CIN or an LLPIN.", detail: "A CIN has 21 letters and digits. An LLPIN looks like AAB-2596." };
  }

  // -------------------------------------------------------------- the lot

  function checkText(text, today) {
    today = today || new Date();
    text = String(text == null ? "" : text);
    var read = readText(text);
    var firstLine = new Map(), counts = { total: 0, valid: 0, invalid: 0, warnings: 0, duplicates: 0 };

    var results = read.items.map(function (item) {
      var r = { line: item.line, start: item.start, end: item.end, kind: item.kind, value: item.value,
                valid: false, problems: [], warnings: [], notes: [], facts: null, duplicateOf: 0 };
      if (item.kind === "cin") {
        var c = checkCin(item.value, today);
        r.problems = c.problems; r.warnings = c.warnings; r.facts = c.facts;
      } else if (item.kind === "llpin") {
        var l = checkLlpin(item.value);
        r.value = l.value; r.problems = l.problems; r.notes = l.notes; r.facts = l.facts;
      } else {
        r.kind = "other";
        r.value = item.cell ? text.slice(item.cell[0], item.cell[1]).replace(HIDDEN_ALL, "").trim() : item.original;
        var why = explainOther(item);
        r.problems = [{ start: 0, end: 0, title: why.title, detail: why.detail, fix: null }];
      }
      r.valid = r.problems.length === 0;
      if (item.spaced && r.kind !== "other") r.notes.push("We ignored the spaces inside this number.");

      if (r.kind !== "other") {
        if (firstLine.has(r.value)) { r.duplicateOf = firstLine.get(r.value); counts.duplicates++; }
        else firstLine.set(r.value, r.line);
      }
      counts.total++;
      counts[r.valid ? "valid" : "invalid"]++;
      if (r.warnings.length) counts.warnings++;
      return r;
    });
    return { results: results, skipped: read.skipped, counts: counts };
  }

  var api = { checkText: checkText, countNumbers: function (t) { return readText(t).items.length; } };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.CinChecker = api;
})(typeof self !== "undefined" ? self : this);
