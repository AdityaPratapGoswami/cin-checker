/*
  The code lists. To add a new code, add one line here. Nothing else changes.
  Evidence for each code is in docs/RESEARCH.md, sections 2 and 3.
*/
(function (root) {
  "use strict";

  // Position 7 to 8. The second value is the ROC office, when the code belongs to one office.
  var STATES = {
    AN: ["Andaman and Nicobar Islands"],
    AP: ["Andhra Pradesh"],
    AR: ["Arunachal Pradesh"],
    AS: ["Assam"],
    BR: ["Bihar"],
    CH: ["Chandigarh"],
    CT: ["Chhattisgarh"],
    DN: ["Dadra and Nagar Haveli"],
    DD: ["Daman and Diu"],
    DL: ["Delhi"],
    DC: ["Delhi", "ROC Delhi-II"],
    GA: ["Goa"],
    GJ: ["Gujarat"],
    HR: ["Haryana"],
    HP: ["Himachal Pradesh"],
    JK: ["Jammu and Kashmir"],
    JH: ["Jharkhand"],
    KA: ["Karnataka"],
    KL: ["Kerala"],
    LH: ["Ladakh"],
    LD: ["Lakshadweep"],
    MP: ["Madhya Pradesh"],
    MH: ["Maharashtra"],
    PN: ["Maharashtra", "ROC Pune"],
    MR: ["Maharashtra", "ROC Mumbai-II"],
    ME: ["Maharashtra", "ROC Nagpur"],
    MN: ["Manipur"],
    ML: ["Meghalaya"],
    MZ: ["Mizoram"],
    NL: ["Nagaland"],
    OR: ["Odisha"],
    OD: ["Odisha"],
    PY: ["Puducherry"],
    PB: ["Punjab"],
    RJ: ["Rajasthan"],
    SK: ["Sikkim"],
    TN: ["Tamil Nadu"],
    TZ: ["Tamil Nadu", "ROC Coimbatore"],
    TG: ["Telangana"],
    TS: ["Telangana"],
    TR: ["Tripura"],
    UP: ["Uttar Pradesh"],
    UW: ["Uttar Pradesh", "ROC UP-II, Noida"],
    UR: ["Uttarakhand"],
    UT: ["Uttarakhand"],
    WB: ["West Bengal"],
    WR: ["West Bengal", "ROC Kolkata-II"]
  };

  // Codes people borrow from elsewhere, and what a CIN uses instead.
  var STATE_MIXUPS = {
    CG: { state: "Chhattisgarh", use: "CT" },
    LA: { state: "Ladakh", use: "LH" },
    UK: { state: "Uttarakhand", use: "UT", older: "UR" }
  };

  // Position 13 to 15. "isPrivate" is used only for the listed-but-private warning.
  var TYPES = {
    PTC: { name: "Private", isPrivate: true },
    PLC: { name: "Public" },
    OPC: { name: "One person company", isPrivate: true },
    NPL: { name: "Not-for-profit (Section 8)" },
    PLN: { name: "Nidhi company" },
    FTC: { name: "Private, foreign subsidiary", isPrivate: true },
    FLC: { name: "Public, foreign subsidiary" },
    GOI: { name: "Central government company" },
    SGC: { name: "State government company" },
    GAP: { name: "Public, limited by guarantee" },
    GAT: { name: "Private, limited by guarantee", isPrivate: true },
    ULT: { name: "Private, unlimited liability", isPrivate: true },
    ULL: { name: "Public, unlimited liability" }
  };

  var api = { STATES: STATES, STATE_MIXUPS: STATE_MIXUPS, TYPES: TYPES };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.CinCodes = api;
})(typeof self !== "undefined" ? self : this);
