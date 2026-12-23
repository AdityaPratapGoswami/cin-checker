"""
Opens the page in a real browser (Chromium) and runs the whole-page tests in TESTS.md,
section 7, plus the quality rules in PRD section 8.
Setup:  pip install playwright && playwright install chromium
Run:    python tests/page_test.py [folder for screenshots]
"""
import functools, http.server, os, re, sys, threading, time
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHOTS = sys.argv[1] if len(sys.argv) > 1 else None
V1, V2, L3 = "L17110MH1973PLC019786", "U74996GJ2023PTC140363", "AAB-2596"
X4, X7, X14 = "L1711OMH1973PLC019786", "L17110ZZ1973PLC019786", "X17110ZZ2099XYZ019786"
SIZES = {"360": (360, 740), "390": (390, 844), "1280": (1280, 800)}

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=ROOT))
threading.Thread(target=server.serve_forever, daemon=True).start()
URL = f"http://127.0.0.1:{server.server_port}/index.html"

results = []
def ok(id, what, passed, note=""):
    results.append(passed)
    print(("pass" if passed else "FAIL"), "", id, "", what, f"({note})" if note else "")

def paste(page, text):
    page.evaluate("""t => { const b = document.getElementById('list'); b.focus(); b.select();
        b.dispatchEvent(new ClipboardEvent('paste', {bubbles: true})); b.setRangeText(t, 0, b.value.length, 'end');
        b.dispatchEvent(new Event('input', {bubbles: true})); }""", text)
    page.wait_for_timeout(120)
def summary(page): return page.inner_text("#summary")
def sideways(page): return page.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
def shot(page, name):
    if SHOTS: page.screenshot(path=f"{SHOTS}/{name}.png", full_page=True)

with sync_playwright() as p:
    browser = p.chromium.launch(channel=os.environ.get("BROWSER") or None)
    ctx = browser.new_context(viewport={"width": 1280, "height": 800}, permissions=["clipboard-read", "clipboard-write"])
    errors, requests = [], []
    def new(size="1280"):
        pg = ctx.new_page(); w, h = SIZES[size]; pg.set_viewport_size({"width": w, "height": h})
        pg.on("pageerror", lambda e: errors.append(str(e))); pg.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        pg.on("request", lambda r: requests.append((r.method, r.url))); pg.on("dialog", lambda d: (errors.append("DIALOG " + d.message), d.dismiss()))
        pg.goto(URL); pg.evaluate("document.fonts.ready"); return pg

    pg = new()
    ok("P1", "First visit: headline, box and example, no error", pg.is_visible("h1") and pg.is_visible("#example") and pg.inner_text("#emptyHint") == "" and not pg.is_visible("#results"))
    shot(pg, "1280-empty")
    # The hero effect: follows the mouse, rests when the mouse rests, and goes away with results
    spot = """(() => { const e = document.querySelector('.spotlight'), c = getComputedStyle(e); return [c.display, e.style.getPropertyValue('--x'), e.checkVisibility()] })()"""
    pg.evaluate("(() => { window.frames_ = 0; const r = window.requestAnimationFrame; window.requestAnimationFrame = f => { window.frames_++; return r(f) } })()")
    pg.mouse.move(150, 480); pg.wait_for_timeout(100); moved = pg.evaluate(spot); used = pg.evaluate("window.frames_")
    pg.wait_for_timeout(400); idle = pg.evaluate("window.frames_") - used
    ok("Hero", "Spotlight follows the mouse, and does nothing while it is still", moved == ["block", "150px", True] and used >= 1 and idle == 0, f"{idle} updates while still")
    for name, opts in {"reduced motion": {"reduced_motion": "reduce"}, "touch": {"has_touch": True, "is_mobile": True}}.items():
        if name == "touch" and browser.browser_type.name == "firefox": continue
        c2 = browser.new_context(viewport={"width": 360, "height": 740}, **opts); q = c2.new_page(); q.goto(URL); q.mouse.move(150, 480); q.wait_for_timeout(100)
        ok("Hero", f"No spotlight with {name}, background still shown", q.evaluate(spot)[:2] == ["none", ""] and q.is_visible(".marks")); c2.close()
    pg.click("#check")
    color = pg.evaluate("getComputedStyle(document.getElementById('emptyHint')).color")
    ok("P2", "Check with an empty box: friendly prompt, not red", "Paste at least one CIN or LLPIN" in pg.inner_text("#emptyHint") and color == "rgb(25, 40, 57)" and pg.is_visible("#example"))
    pg.fill("#list", "  \n\n \t \n"); pg.click("#check")
    ok("P3", "Only blank lines: same prompt", "Paste at least one" in pg.inner_text("#emptyHint") and not pg.is_visible("#results"))

    fifty = "\n\n".join(f"U74996GJ2023PTC1{i:05d}" for i in range(50))
    pg.fill("#list", fifty)
    ok("P16", "50 numbers with blank lines: count says 50 before checking", pg.inner_text("#count") == "50 numbers" and not pg.is_visible("#results"))
    pg.click("#check")
    ok("P4", "Blank lines skipped, line numbers kept", summary(pg) == "All 50 are in a valid format" and pg.inner_text("tbody tr:nth-child(2) td") == "3")
    shot(pg, "1280-all-valid")

    pg = new(); pg.click("#example")
    t = pg.input_value("#list")
    ok("P17", "Example has valid, invalid and LLP numbers", V1 in t and X4 in t and L3 in t and summary(pg) == "4 valid, 3 invalid")
    shot(pg, "1280-example")

    paste(pg, f"{V1}\n{X7}\nAAA-1234")
    ok("P5", "Checks on paste, right order, right totals", summary(pg) == "2 valid, 1 invalid" and [x.split("\n")[0] for x in pg.locator("tbody .number").all_inner_texts()] == [V1, X7, "AAA-1234"])

    paste(pg, f"{V1}\n{L3}\n{V1}")
    ok("P6", "Duplicate shown and marked", pg.locator("tbody tr").count() == 3 and "Duplicate of line 1" in pg.inner_text("tbody tr:nth-child(3)"))

    for n, id in ((1000, "P7"), (10000, "P8")):
        lines = [f"U74996GJ2023PTC{i:06d}" if i % 10 else f"L1711OMH1973PLC{i:06d}" for i in range(n)]
        t0 = time.time(); paste(pg, "\n".join(lines)); took = time.time() - t0 - .12
        good = summary(pg) == f"{n*9//10:,} valid, {n//10:,} invalid" and pg.locator("tbody tr").count() == 100
        for _ in range(400):
            if not pg.is_visible("#more"): break
            pg.evaluate("window.scrollTo(0, document.body.scrollHeight)"); pg.wait_for_timeout(15)
        end = pg.locator("tbody tr").count() == n and pg.inner_text("tbody tr:last-child td") == f"{n:,}"
        ok(id, f"{n:,} lines: all counted, rows load as you scroll", good and end and took < 2, f"{took:.2f} s to results, {pg.locator('tbody tr').count():,} rows reached")
    pg.evaluate("window.scrollTo(0,0)")
    pg.evaluate("document.getElementById('list').scrollTop = 1e9"); pg.wait_for_timeout(100)
    ok("Gutter", "Line numbers follow the box at line 10,000", "10000" in pg.inner_text("#gutter"))
    t0 = time.time(); paste(pg, "\n".join(["L1711MH1973PLC01978"] * 10000)); 
    ok("P8b", "10,000 broken lines, the slowest case", summary(pg) == "0 valid, 10,000 invalid", f"{time.time()-t0-.12:.2f} s")

    for s in SIZES:
        q = new(s); paste(q, "A" * 5000)
        ok("P9", f"One line of 5,000 characters at {s} px", sideways(q) <= 0 and "5,000 characters" in q.inner_text("#rows") and len(q.inner_text("#rows")) < 400)
        q.close()

    paste(pg, "L17110MH1973PTC019786")
    ok("P10", "Listed and private: valid with a warning", "valid format" in summary(pg) and "Listed and private do not normally go together" in pg.inner_text("#rows"))
    shot(pg, "1280-warning-one")
    paste(pg, "U74999MH1700PLC123456")
    ok("P11", "Very early year: valid with a warning", "valid format" in summary(pg) and "unusually early" in pg.inner_text("#rows"))

    # Every state in the PRD, at three widths
    states = {
        "example": None, "one-valid": V1, "one-invalid": X4, "one-llpin": L3, "one-name": "Infosys Limited",
        "all-valid": f"{V1}\n{V2}\n{L3}", "all-invalid": f"Infosys Limited\nTCS Limited\n{X14}\nUGJ2023PTC140363",
        "duplicates": f"{V1}\n{V1}\n{L3}\naab2596", "warnings": "L17110MH1973PTC019786\nU74999MH1700PLC123456",
        "mixed": "\n".join([V1, X14, "L17110MH1973PLC01978", "L17110MH1973PLC0197866", "UGJ2023PTC140363", "U72UT2023PTC015311", "A1A-1234", "AA-1234", "F05010", "019786", "U72900TZ2021PTC037842", "L17110-MH-1973-PLC-019786", "<script>alert(1)</script>"]),
        "names-skipped": f"Company Name\tCIN\nReliance Industries Limited\t{V1}\nAcme, Sons & Co\t{X4}",
        "10000": "\n".join(f"U74996GJ2023PTC{i:06d}" for i in range(10000)),
    }
    for s in SIZES:
        q = new(s); bad = []; small = []
        if sideways(q) > 0: bad.append("empty")
        shot(q, f"{s}-empty")
        if s != "1280":
            b = q.locator("#check").bounding_box()
            ok("Phone", f"Box and Check button on the first screen at {s} px", b["y"] + b["height"] <= SIZES[s][1], f"button ends at {b['y']+b['height']:.0f} of {SIZES[s][1]}")
        for name, text in states.items():
            if text is None: q.click("#example")
            else: paste(q, text)
            for f in ["all"] + (["invalid"] if q.locator('.filter[data-filter=invalid]:not([disabled])').count() else []):
                if q.locator(f".filter[data-filter={f}]").count(): q.click(f".filter[data-filter={f}]")
                if sideways(q) > 0: bad.append(f"{name}/{f}")
                small += [x for x in q.evaluate("[...document.querySelectorAll('button')].filter(b=>b.offsetParent&&(b.offsetHeight<44||b.offsetWidth<44)).map(b=>b.textContent)")]
                cut = q.evaluate("[...document.querySelectorAll('td,.card,.filter,.chip,.button,h2')].filter(e=>e.offsetParent&&e.scrollWidth>e.clientWidth+1).map(e=>e.textContent.slice(0,40))")
                if cut: bad.append(f"{name}/{f} cut off: {cut[:2]}")
                if name != "10000": shot(q, f"{s}-{name}-{f}")
        ok("P12", f"No sideways scroll or cut-off text in any state at {s} px", not bad, "; ".join(bad) or f"{len(states)+1} states")
        ok("P12", f"Every button is at least 44 px at {s} px", not small, "; ".join(set(small)))
        q.close()

    pg = new(); paste(pg, "\n".join([V1] * 10000)); pg.evaluate("(() => { window.frames_ = 0; const r = window.requestAnimationFrame; window.requestAnimationFrame = f => { window.frames_++; return r(f) } })()")
    for i in range(20): pg.mouse.move(400 + i * 20, 400)
    pg.wait_for_timeout(100)
    ok("Hero", "Gone, with no work on mouse moves, once there are results", not pg.is_visible(".hero-effect") and pg.evaluate("window.frames_") == 0)

    # P13: keyboard only
    pg = new(); reached = []
    pg.keyboard.press("Tab"); first = pg.evaluate("document.activeElement.id")
    pg.keyboard.type(f"{V1}\n{X4}\n{L3}"); pg.keyboard.press("Tab"); pg.keyboard.press("Enter"); pg.wait_for_timeout(100)
    typed = summary(pg) == "2 valid, 1 invalid"
    for _ in range(12):
        pg.keyboard.press("Tab"); reached.append(pg.evaluate("document.activeElement.textContent.trim()"))
    ring = pg.evaluate("(()=>{document.querySelector('#copy').focus();return getComputedStyle(document.activeElement).outlineStyle})()")
    ok("P13", "Keyboard only: type, check, reach filters, fix and copy", first == "list" and typed and all(any(w in r for r in reached) for w in ["invalid", "Copy for Excel", "Change O to 0"]) and ring == "solid")

    chips = pg.locator("tbody .chip").all_inner_texts()
    ok("P14", "Words and icons, not only colour", chips == ["Valid", "Invalid", "Valid"] and pg.locator("tbody .chip svg").count() == 3 and "Position 6 is the letter O" in pg.inner_text("tbody"))

    paste(pg, "L17110MH1973PLC01978\nL17110CG1973PLC019786\nF05010")
    seen = pg.inner_text("tbody")
    ok("R6", "The full reason shows in the table too", all(w in seen for w in ["20 characters. It needs 21", "Chhattisgarh is CT", "reads CINs and LLPINs only"]))
    paste(pg, f"{V1}\n{X4}\n{L3}")
    pg.click('.filter[data-filter=invalid]')
    a = pg.locator(".card").count() == 1 and "Line 2" in pg.inner_text(".card") and pg.locator(".cell.wrong").inner_text().split() == ["O", "6"]
    shot(pg, "1280-invalid-filter")
    pg.click('.filter[data-filter=all]')
    ok("P15", "Invalid filter keeps line numbers, easy to go back", a and pg.locator("tbody tr").count() == 3)

    pg.click('.filter[data-filter=invalid]')
    before = pg.input_value("#list"); pg.click(".fix"); pg.wait_for_timeout(80)
    ok("R7", "Fix is applied only when pressed, on that line only", before.split("\n")[1] == X4 and pg.input_value("#list") == f"{V1}\n{V1}\n{L3}" and "All 3" in summary(pg))
    pg.click("#undo")
    ok("R7", "Undo puts it back", pg.input_value("#list") == before and summary(pg) == "2 valid, 1 invalid")
    pg.focus("#list"); pg.keyboard.press("End"); pg.keyboard.type("7")
    ok("Step 7", "Typed edits do not wipe the results, and say they are out of date", pg.is_visible("#stale") and summary(pg) == "2 valid, 1 invalid")

    paste(pg, f"{V1}\n{X4}\naab2596\n{V1}\n=1+1")
    pg.click("#copy"); pg.wait_for_timeout(100)
    grid = [r.split("\t") for r in pg.evaluate("navigator.clipboard.readText()").replace("\r\n", "\n").split("\n")]
    ok("P18", "Copy: one row each, each field in its own column", len(grid) == 6 and all(len(r) == 10 for r in grid) and grid[1][:8] == ["1", V1, "Valid", "Company", "Listed", "Maharashtra", "1973", "Public"] and "Duplicate of line 1" in grid[4][9] and grid[5][1] == "'=1+1", "Clipboard text checked. Excel itself not opened")

    paste(pg, f"<script>alert(1)</script>\n<img src=x onerror=alert(1)>")
    ok("N6", "Pasted code is shown as text and does not run", "<script>alert(1)</script>" in pg.inner_text("#rows") and pg.locator("#rows script, #rows img").count() == 0 and not any("DIALOG" in e for e in errors))
    ok("R16", "Says a valid format does not prove the company exists", "does not prove that the company exists" in pg.inner_text("#results"))

    outside = [u for m, u in requests if m != "GET" or not (u.startswith(URL.rsplit("/", 1)[0]) or u.startswith("data:"))]
    ok("Privacy", "Nothing sent anywhere: only the page's own files are loaded", not outside, "; ".join(outside[:3]))
    blocked = pg.evaluate("fetch('https://example.com').then(()=>false,()=>true)")
    errors = [e for e in errors if "example.com" not in e]
    ok("Privacy", "The browser blocks the page from sending data", blocked)
    ok("Errors", "No errors in the browser console", not errors, "; ".join(errors[:3]))

    f = ctx.new_page(); f.goto("file://" + ROOT + "/index.html"); f.click("#example")
    ok("File", "Also works by double-clicking index.html", summary(f) == "4 valid, 3 invalid")
    browser.close()

print(f"\n{sum(results)} of {len(results)} passed")
sys.exit(0 if all(results) else 1)
