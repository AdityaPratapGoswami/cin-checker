/*
  The page. It reads the box, asks checker.js for the answers, and draws them.
  Pasted text is only ever added with textContent, so it can never run as code.
*/
(function () {
  "use strict";

  var ROWS_AT_A_TIME = 100;
  var LINE_HEIGHT = 24;      // Same as the text box in styles.css.
  var LONGEST_SHOWN = 80;    // Longer unrecognised text is shortened on screen.

  var EXAMPLE = [
    "L17110MH1973PLC019786",
    "U74996GJ2023PTC140363",
    "AAB-2596",
    "L1711OMH1973PLC019786",
    "U85300WB2020OPC240708",
    "L17110CG1973PLC019786",
    "AAA-123"
  ].join("\n");

  function $(id) { return document.getElementById(id); }
  var body = document.body, box = $("list"), rows = $("rows"), summary = $("summary");
  var wide = window.matchMedia("(min-width: 1000px)");

  var checked = null;   // The last answer from the checker.
  var checkedText = ""; // The text it was for.
  var filter = "all";   // "all", "invalid" or "valid"
  var shown = [];       // Results that match the filter.
  var drawn = 0;        // How many of them are on the page.
  var undoText = null;

  // ------------------------------------------------------------- helpers

  function make(tag, className, text) {
    var e = document.createElement(tag);
    if (className) e.className = className;
    if (text != null) e.textContent = text;
    return e;
  }
  function button(className, text, onClick) {
    var b = make("button", className, text);
    b.type = "button";
    b.addEventListener("click", onClick);
    return b;
  }
  function icon(ok) {
    var ns = "http://www.w3.org/2000/svg", s = document.createElementNS(ns, "svg"), p = document.createElementNS(ns, "path");
    s.setAttribute("viewBox", "0 0 16 16");
    s.setAttribute("aria-hidden", "true");
    s.setAttribute("class", "icon " + (ok ? "ok" : "bad"));
    p.setAttribute("d", ok ? "M3 8.5l3.5 3.5L13 4.5" : "M4 4l8 8M12 4l-8 8");
    s.appendChild(p);
    return s;
  }
  function num(n) { return n.toLocaleString("en-IN"); }
  function plural(n, word) { return num(n) + " " + word + (n === 1 ? "" : "s"); }
  function say(text) { $("announce").textContent = ""; setTimeout(function () { $("announce").textContent = text; }, 50); }
  function shorten(text) {
    return text.length <= LONGEST_SHOWN ? text
      : text.slice(0, LONGEST_SHOWN) + "... (" + num(text.length) + " characters)";
  }

  // ------------------------------------------------------------- the box

  var countTimer = 0;
  function onEdit() {
    $("emptyHint").textContent = "";
    body.dataset.empty = "false";
    clearTimeout(countTimer);
    // Count at once for normal lists. Wait for a pause in typing for very long ones.
    if (box.value.length < 50000) showCount(); else countTimer = setTimeout(showCount, 200);
    if (checked) $("stale").hidden = box.value === checkedText;
    drawGutter();
  }
  function showCount() {
    var n = CinChecker.countNumbers(box.value);
    $("count").textContent = plural(n, "number");
    $("listBarCount").textContent = "Your list, " + plural(n, "number");
  }

  // Line numbers beside the box. Only the visible ones are drawn, so 10,000 lines stay quick.
  function drawGutter() {
    if (body.dataset.view !== "results") return;
    var first = Math.floor(box.scrollTop / LINE_HEIGHT), many = Math.ceil(box.clientHeight / LINE_HEIGHT) + 1;
    var total = box.value.split("\n").length, bad = badLines(), g = $("gutter");
    g.textContent = "";
    for (var i = first; i < Math.min(total, first + many); i++) {
      g.appendChild(make("div", bad.has(i + 1) ? "bad" : "", String(i + 1)));
    }
    g.style.transform = "translateY(" + (12 + first * LINE_HEIGHT - box.scrollTop) + "px)";
  }
  function badLines() {
    return checked && box.value === checkedText ? checked.badLines : new Set();
  }

  function setText(text) { box.value = text; onEdit(); }

  // -------------------------------------------------------------- check

  // moveTo: take the person to the summary. True when they asked for a check or pasted.
  function check(moveTo) {
    var answer = CinChecker.checkText(box.value);
    showCount();
    if (!answer.counts.total) { showEmpty(); return; }

    checked = answer;
    checkedText = box.value;
    checked.badLines = new Set(answer.results.filter(function (r) { return !r.valid; }).map(function (r) { return r.line; }));
    // Stay on the chosen filter, unless there is nothing left in it.
    if (answer.counts.total === 1 || !answer.counts[filter]) filter = "all";
    body.dataset.view = "results";
    body.dataset.empty = "false";
    body.dataset.list = "closed";
    setBar(false);
    $("results").hidden = false;
    $("stale").hidden = true;
    $("emptyHint").textContent = "";
    $("check").textContent = "Check again";
    drawSummary();
    draw();
    drawGutter();
    if (moveTo) window.scrollTo(0, 0);
    if (moveTo && !wide.matches) { // On a phone, put the keyboard away so the summary can be seen.
      box.blur();
      summary.focus({ preventScroll: true });
    }
    say(summary.textContent);
  }

  function showEmpty() {
    $("emptyHint").textContent = "Paste at least one CIN or LLPIN. You can also try an example.";
    body.dataset.empty = "true";
    if (checked) showStart();
    box.focus();
  }

  function showStart() {
    checked = null; checkedText = ""; filter = "all";
    body.dataset.view = "start";
    $("results").hidden = true;
    $("check").textContent = "Check";
    rows.textContent = "";
  }

  // ------------------------------------------------------------- summary

  function drawSummary() {
    var c = checked.counts, only = c.total === 1 ? checked.results[0] : null, text;
    if (only) {
      var name = { cin: "CIN", llpin: "LLPIN" }[only.kind];
      text = !name ? "This is not a CIN or an LLPIN" : only.valid ? "This " + name + " is in a valid format" : "This " + name + " is not valid";
    } else if (!c.invalid) text = "All " + num(c.total) + " are in a valid format";
    else text = num(c.valid) + " valid, " + num(c.invalid) + " invalid";
    summary.textContent = text;

    var f = $("filters");
    f.textContent = "";
    if (!only) [["invalid", c.invalid], ["valid", c.valid], ["all", c.total]].forEach(function (x) {
      var b = button("filter", null, function () { setFilter(x[0]); });
      b.dataset.filter = x[0];
      if (x[0] !== "all") b.appendChild(icon(x[0] === "valid"));
      b.appendChild(make("b", "", num(x[1])));
      b.appendChild(make("span", "", x[0]));
      b.setAttribute("aria-pressed", String(filter === x[0]));
      b.disabled = !x[1];
      f.appendChild(b);
    });

    $("hint").hidden = only || c.valid > 0;
    $("hint").textContent = "None of these are valid. You may have copied the wrong column. A CIN looks like L17110MH1973PLC019786.";

    var extras = [];
    if (c.warnings && !only) extras.push(num(c.warnings) + " valid but worth a second look.");
    if (c.duplicates) extras.push(plural(c.duplicates, "duplicate") + ".");
    if (checked.skipped) extras.push(plural(checked.skipped, "name") + " or other text skipped. We only check the numbers.");
    $("extras").textContent = extras.join(" ");
  }

  function setFilter(name) {
    filter = name;
    Array.prototype.forEach.call($("filters").children, function (b) {
      b.setAttribute("aria-pressed", String(b.dataset.filter === name));
    });
    draw();
    say("Showing " + plural(shown.length, name === "all" ? "result" : name + " result"));
  }

  // ------------------------------------------------------------- results

  function draw() {
    shown = checked.results.filter(function (r) { return filter === "all" || r.valid === (filter === "valid"); });
    drawn = 0;
    rows.textContent = "";
    if (useTable()) {
      var holder = make("div", "table-box"), table = make("table"), head = make("tr");
      table.appendChild(make("caption", "sr-only", "Results, in the order you pasted them"));
      [["Line", 7], ["Number", 27], ["Result", 11], ["Kind", 10], ["Listed?", 10], ["State", 14], ["Year", 8], ["Type", 13]].forEach(function (h) {
        var th = make("th", "", h[0]);
        th.scope = "col";
        th.style.width = h[1] + "%";
        head.appendChild(th);
      });
      table.appendChild(make("thead")).appendChild(head);
      table.appendChild(make("tbody"));
      holder.appendChild(table);
      rows.appendChild(holder);
    } else rows.appendChild(make("ul", "cards"));
    drawMore();
  }
  // A table is best for scanning many. Cards show the detail of one number, or of the wrong ones.
  function useTable() { return wide.matches && filter !== "invalid" && checked.counts.total > 1; }

  function drawMore() {
    var into = rows.querySelector("tbody, ul"), row = useTable() ? tableRow : card;
    var piece = document.createDocumentFragment();
    shown.slice(drawn, drawn + ROWS_AT_A_TIME).forEach(function (r) { piece.appendChild(row(r)); });
    into.appendChild(piece);
    drawn = Math.min(shown.length, drawn + ROWS_AT_A_TIME);
    $("more").hidden = drawn >= shown.length;
    $("moreText").textContent = "Showing " + num(drawn) + " of " + num(shown.length);
  }

  function chip(ok) {
    var c = make("span", "chip " + (ok ? "ok" : "bad"));
    c.appendChild(icon(ok));
    c.appendChild(document.createTextNode(ok ? "Valid" : "Invalid"));
    return c;
  }

  // Marks each character: is it wrong, and how many are missing after it?
  function marks(r) {
    var wrong = [], gaps = {};
    r.problems.forEach(function (p) {
      (p.marks || []).forEach(function (i) { wrong[i] = true; });
      for (var i = p.start; i < p.end; i++) wrong[i] = true;
      if (p.missing) gaps[p.end] = (gaps[p.end] || 0) + p.missing;
    });
    return { wrong: wrong, gaps: gaps };
  }

  // The number on one line, wrong part highlighted.
  function numberLine(r) {
    var line = make("div", "number"), m = marks(r), i = 0;
    if (r.kind === "other") { line.textContent = shorten(r.value); return line; }
    while (i <= r.value.length) {
      if (m.gaps[i]) line.appendChild(make("span", "gap", "?".repeat(m.gaps[i])));
      if (i === r.value.length) break;
      var from = i, w = !!m.wrong[i];
      do i++; while (i < r.value.length && !!m.wrong[i] === w && !m.gaps[i]);
      line.appendChild(w ? make("mark", "", r.value.slice(from, i)) : document.createTextNode(r.value.slice(from, i)));
    }
    return line;
  }

  // The number with one cell for each character, and positions under the wrong ones.
  function strip(r) {
    var m = marks(r), starts = {}, s = make("div", "strip" + (r.value.length > 24 ? " long" : ""));
    s.setAttribute("role", "img");
    s.setAttribute("aria-label", r.value);
    r.problems.forEach(function (p) { starts[p.start] = true; });
    function cell(cls, ch, label) {
      var c = make("span", "cell" + cls);
      c.appendChild(make("b", "", ch));
      c.appendChild(make("i", "", label));
      s.appendChild(c);
    }
    for (var i = 0; i <= r.value.length; i++) {
      for (var g = 0; g < (m.gaps[i] || 0); g++) cell(" gap", "?", "");
      if (i === r.value.length) break;
      var edge = m.wrong[i] && (starts[i] || !m.wrong[i - 1] || !m.wrong[i + 1]);
      cell(m.wrong[i] ? " wrong" : "", r.value[i], edge ? String(i + 1) : "");
    }
    return s;
  }

  function problemList(r) {
    var ul = make("ul", "problems");
    r.problems.forEach(function (p) {
      var li = make("li", "problem"), words = make("div");
      words.appendChild(make("strong", "", p.title));
      if (p.detail) words.appendChild(make("span", "detail", p.detail));
      li.appendChild(words);
      if (p.fix) {
        var b = button("button fix", p.fix.label, function () { applyFix(r, p.fix); });
        b.setAttribute("aria-label", p.fix.label + " on line " + r.line);
        li.appendChild(b);
      }
      ul.appendChild(li);
    });
    return ul;
  }

  function notes(r) {
    var out = [];
    if (r.duplicateOf) out.push(make("div", "side-note", r.duplicateOf === r.line ? "Duplicate, twice on this line" : "Duplicate of line " + num(r.duplicateOf)));
    r.warnings.forEach(function (w) { out.push(make("div", "side-note warn", "Check this: " + w)); });
    r.notes.forEach(function (n) { out.push(make("div", "side-note", n)); });
    return out;
  }

  var NOT_IN_LLPIN = "Not contained in an LLPIN";

  function tableRow(r) {
    var tr = make("tr", r.valid ? "" : "invalid"), number = make("td"), result = make("td");
    tr.appendChild(make("td", "line", num(r.line)));
    number.appendChild(numberLine(r));
    notes(r).forEach(function (n) { number.appendChild(n); });
    result.appendChild(chip(r.valid));
    tr.appendChild(number);
    tr.appendChild(result);
    if (r.valid && r.kind === "llpin") {
      tr.appendChild(make("td", "", r.facts.kind));
      var gone = make("td", "none", "Listing, state, year and type: not contained in an LLPIN");
      gone.colSpan = 4;
      tr.appendChild(gone);
    } else if (r.valid) {
      var f = r.facts;
      [f.kind, f.listed, f.state, f.year, f.type].forEach(function (v, i) {
        var td = make("td", "", v);
        if (i === 2 && f.office) td.appendChild(make("div", "side-note", f.office));
        tr.appendChild(td);
      });
    } else {
      var td = make("td");
      td.colSpan = 5;
      td.appendChild(problemList(r));
      tr.appendChild(td);
    }
    return tr;
  }

  function card(r) {
    var li = make("li", "card"), top = make("div", "card-top");
    top.appendChild(make("span", "", "Line " + num(r.line)));
    top.appendChild(chip(r.valid));
    li.appendChild(top);
    if (r.valid) {
      li.appendChild(numberLine(r));
      var f = r.facts, dl = make("dl", "facts");
      [["Kind", f.kind], ["Listed?", f.listed], ["State", f.state && f.office ? f.state + " (" + f.office + ")" : f.state], ["Year", f.year], ["Type", f.type]].forEach(function (x) {
        dl.appendChild(make("dt", "", x[0]));
        dl.appendChild(make("dd", x[1] ? "" : "none", x[1] || NOT_IN_LLPIN));
      });
      li.appendChild(dl);
    } else {
      li.appendChild(r.kind === "other" ? numberLine(r) : strip(r));
      li.appendChild(problemList(r));
    }
    notes(r).forEach(function (n) { li.appendChild(n); });
    return li;
  }

  // ---------------------------------------------------------------- fixes

  // Runs only when the person presses a fix button. Changes that one number in their list.
  function applyFix(r, fix) {
    if (box.value !== checkedText) { // They edited since the check, so positions may be off.
      check(false);
      toast("Your list had changed, so we checked it again. Press the fix once more.", null);
      return;
    }
    var before = box.value, y = window.scrollY, had = drawn;
    setText(before.slice(0, r.start) + fix.value + before.slice(r.end));
    check(false);
    while (drawn < Math.min(had, shown.length)) drawMore(); // Keep their place in a long list.
    window.scrollTo(0, y);
    toast("Line " + num(r.line) + " is now " + fix.value, before);
    summary.focus({ preventScroll: true });
  }

  var toastTimer = 0;
  function toast(text, before) {
    undoText = before;
    $("toastText").textContent = text;
    $("undo").hidden = before == null;
    $("toast").hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { $("toast").hidden = true; }, 10000);
  }

  // ----------------------------------------------------------------- copy

  function forExcel() {
    var head = ["Line", "Number", "Result", "Company or LLP", "Listed or unlisted", "State", "Year", "Type", "What to fix", "Notes"];
    var lines = checked.results.map(function (r) {
      var f = r.facts || {}, none = r.valid && r.kind === "llpin" ? NOT_IN_LLPIN : "";
      var extra = r.warnings.concat(r.notes);
      if (r.duplicateOf) extra.unshift("Duplicate of line " + r.duplicateOf + ".");
      return [r.line, r.value, r.valid ? "Valid" : "Invalid", f.kind || "", f.listed || none, f.state || none, f.year || none, f.type || none,
              r.problems.map(function (p) { return p.title; }).join(" "), extra.join(" ")];
    });
    return [head].concat(lines).map(function (cells) {
      return cells.map(function (c) {
        c = String(c).replace(/[\t\r\n]+/g, " ").replace(/"/g, "'");
        return /^[=+\-@]/.test(c) ? "'" + c : c; // Stops Excel from running pasted text as a formula.
      }).join("\t");
    }).join("\r\n");
  }

  function copy() {
    var text = forExcel();
    function done(ok) {
      $("copy").textContent = ok ? "Copied" : "Could not copy";
      say(ok ? "Copied. Paste into Excel." : "Could not copy");
      setTimeout(function () { $("copy").textContent = "Copy for Excel"; }, 2500);
    }
    function oldWay() { // For browsers that block the newer way.
      var t = make("textarea");
      t.value = text; t.className = "sr-only";
      body.appendChild(t); t.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) { /* reported below */ }
      t.remove(); $("copy").focus();
      done(ok);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { done(true); }, oldWay);
    else oldWay();
  }

  // --------------------------------------------------------------- wiring

  function setBar(open) {
    body.dataset.list = open ? "open" : "closed";
    $("listBar").setAttribute("aria-expanded", String(open));
    $("listBarAction").textContent = open ? "Hide list" : "Edit list";
  }

  $("form").addEventListener("submit", function (e) { e.preventDefault(); check(true); });
  box.addEventListener("input", onEdit);
  box.addEventListener("scroll", drawGutter);
  box.addEventListener("paste", function () { setTimeout(function () { if (box.value.trim()) check(true); }, 0); });
  $("example").addEventListener("click", function () { setText(EXAMPLE); check(true); });
  $("clear").addEventListener("click", function () {
    var before = box.value;
    setText(""); showStart(); box.focus();
    if (before) toast("List cleared", before);
  });
  $("undo").addEventListener("click", function () {
    var text = undoText;
    $("toast").hidden = true;
    if (text != null) { setText(text); check(false); }
  });
  $("copy").addEventListener("click", copy);
  $("listBar").addEventListener("click", function () {
    var open = body.dataset.list !== "open";
    setBar(open);
    if (open) { drawGutter(); box.focus(); }
  });
  $("moreButton").addEventListener("click", drawMore);
  // Load more rows when the end of the list is close. The button does the same for keyboards.
  window.addEventListener("scroll", function () {
    if (checked && drawn < shown.length && $("more").getBoundingClientRect().top < window.innerHeight + 600) drawMore();
  }, { passive: true });
  wide.addEventListener("change", function () { if (checked) { draw(); drawGutter(); } });
  window.addEventListener("resize", drawGutter);
  if (box.value) onEdit(); // Some browsers keep the text after a refresh.
})();
