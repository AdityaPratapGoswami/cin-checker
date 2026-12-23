# Manual checks

For the parts code cannot judge well. About 10 minutes. Tick each one, and write down anything odd.

Page: https://adityapratapgoswami.github.io/cin-checker/

Paste this for most checks:

```
L17110MH1973PLC019786
U74996GJ2023PTC140363
L1711OMH1973PLC019786
AAB-2596
AAA-123
L17110MH1973PTC019786
Infosys Limited
L17110MH1973PLC019786
```

Expected summary: **5 valid, 3 invalid**.

## 1. How results look (laptop)

- [ ] The summary is the first thing you notice after pasting (R9)
- [ ] On line 3, the letter O is marked, and the message tells you what to change (R6, R7)
- [ ] You can tell valid from invalid without the colours (section 7, Colour)
- [ ] Line 4 (the LLPIN) says what it does not contain, and does not look like an error (R5)
- [ ] Line 6 looks valid but worth a second look (R8)
- [ ] Line 8 says it is a duplicate of line 1 (R15)
- [ ] The note that valid does not mean the company exists is easy to find (R16)
- [ ] The words make sense to someone who has never seen a CIN (section 7, Words)

## 2. Buttons

- [ ] "invalid" shows 3 results with their original line numbers, and "all" brings back 8 (R10)
- [ ] "Change O to 0" changes only line 3. The summary becomes 6 valid, 2 invalid (R7)
- [ ] "Undo" puts the O back (not in PRD, my assumption)
- [ ] "Copy for Excel" says "Copied". Paste into Excel: 1 heading row and 8 rows, each field in its own column (R17)
- [ ] "Clear", then "Check" on the empty box: a friendly message, not a red error (R13)
- [ ] "Try an example" fills the box and shows results (R12)

There is no download button. The PRD asks only for copy (R17).

## 3. Phone width, 360 px

In Chrome: View, Developer, Developer Tools, then the phone icon, and set the width to 360. Try a real phone too.

- [ ] The box and the Check button are both on the first screen (section 5, On a phone)
- [ ] After pasting, the page moves to the summary (section 5)
- [ ] Results are stacked cards, and the page never scrolls sideways (section 5, section 8)
- [ ] A 21-character CIN is readable without zooming (P12)
- [ ] Buttons are easy to tap with a thumb (P12)

## 4. Keyboard only

Put the mouse away. Tab moves forward, Shift+Tab moves back, Enter presses. In Safari, use Option+Tab.

- [ ] You can always see where you are on the page (section 8, Keyboard)
- [ ] You can type a list, reach Check and press it (P13)
- [ ] You can reach the filters, the fix button, Undo and Copy (P13)
- [ ] You never get stuck, and the order feels natural (P13)
