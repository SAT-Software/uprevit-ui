import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const scriptDir = import.meta.dirname;
const marketingRoot = path.resolve(scriptDir, "..");
const repoRoot = path.resolve(marketingRoot, "..", "..");
const outputPath = path.join(
  marketingRoot,
  "public",
  "templates",
  "uprevit-fda-qmsr-labeling-checklist.xlsx",
);

function loadXlsx() {
  const candidates = [
    path.join(repoRoot, "apps", "app", "package.json"),
    path.join(repoRoot, "package.json"),
    import.meta.url,
  ];

  for (const candidate of candidates) {
    try {
      const req = createRequire(candidate);
      return req("xlsx-js-style");
    } catch {
      continue;
    }
  }

  throw new Error(
    "Unable to resolve xlsx-js-style from apps/app or workspace node_modules.",
  );
}

const XLSX = loadXlsx();

const SECTIONS = [
  "MDF & Document Control",
  "US Label Content & Formatting",
  "UDI Assignment, Carrier & GUDID",
  "Pre-Release Accuracy & Mix-Up Controls",
  "Records, UDI Traceability & Complaints",
];

const CHECKLIST_ITEMS = [
  {
    id: "QMSR-01",
    section: "MDF & Document Control",
    requirement:
      "Maintain current labeling and packaging specifications in the Medical Device File (MDF) for each device family and configuration.",
    citation: "ISO 13485 Cl. 4.2.3 · 21 CFR § 820.45",
    artifact:
      "Approved MDF labeling index linking current artwork, IFU, and packaging spec revisions",
    owner: "QA",
    priority: "Critical",
  },
  {
    id: "QMSR-02",
    section: "MDF & Document Control",
    requirement:
      "Update labeling SOPs to 21 CFR § 820.45 and ISO 13485:2016 (replacing legacy § 820.120/§ 820.130) with formal ECO and obsolescence control.",
    citation: "ISO 13485 Cl. 4.2.4 · 21 CFR § 820.45",
    artifact:
      "Revised labeling SOP, ECO approval history, redline sign-offs, and obsolete label removal log",
    owner: "RA",
    priority: "Critical",
  },
  {
    id: "QMSR-03",
    section: "MDF & Document Control",
    requirement:
      "Link labeling changes (warnings, contraindications, storage, IFU) to Clause 7.1 risk files and verify internal audit coverage under Cl. 8.2.4 and CP 7382.850.",
    citation: "ISO 13485 Cl. 7.1, 8.2.4 · CP 7382.850",
    artifact:
      "Risk file traceability matrix for label updates and closed internal audit reports/CAPAs",
    owner: "QA",
    priority: "High",
  },
  {
    id: "QMSR-04",
    section: "US Label Content & Formatting",
    requirement:
      "Conspicuously state manufacturer, packer, or distributor legal name and place of business (city, state, ZIP, and street address unless listed in a current city or telephone directory per § 801.1(d)).",
    citation: "21 CFR § 801.1",
    artifact:
      "Approved primary and carton label proofs verified against FDA establishment registration",
    owner: "RA",
    priority: "Critical",
  },
  {
    id: "QMSR-05",
    section: "US Label Content & Formatting",
    requirement:
      "Confirm English prominence, legibility, and stand-alone symbols conforming to an FDA-recognized or SDO-developed standard with a paper or electronic symbols glossary referenced prominently on/within the package.",
    citation: "21 CFR § 801.15(c)",
    artifact:
      "Label legibility check sheet, stand-alone symbol conformance review, and symbols glossary reference check",
    owner: "RA",
    priority: "High",
  },
  {
    id: "QMSR-06",
    section: "US Label Content & Formatting",
    requirement:
      "Format all user-facing expiration, manufacture, and use-by dates strictly as YYYY-MM-DD per § 801.18(a) (unless a § 801.18(b) exception applies).",
    citation: "21 CFR § 801.18",
    artifact:
      "Date-format verification record across primary, sterile pouch, shelf-box, and shipper labels",
    owner: "Packaging",
    priority: "High",
  },
  {
    id: "QMSR-07",
    section: "US Label Content & Formatting",
    requirement:
      "Verify intended use, OTC adequate directions for use (§ 801.5), or prescription 'Rx only' and practitioner information for use (§ 801.109) align with the 510(k) clearance, PMA approval, or De Novo grant.",
    citation: "21 CFR §§ 801.4, 801.5, 801.109",
    artifact:
      "Labeling claims matrix cross-referenced to FDA marketing authorization and approved IFU",
    owner: "RA",
    priority: "Critical",
  },
  {
    id: "QMSR-08",
    section: "US Label Content & Formatting",
    requirement:
      "Verify In Vitro Diagnostic (IVD) specific disclosures ('For In Vitro Diagnostic Use', reagent quantities, storage, performance claims) where applicable.",
    citation: "21 CFR § 809.10",
    artifact:
      "IVD label and package insert checklist (or documented non-IVD applicability rationale)",
    owner: "RA",
    priority: "Standard",
  },
  {
    id: "QMSR-09",
    section: "UDI Assignment, Carrier & GUDID",
    requirement:
      "Assign FDA-accredited Issuing Agency UDI (Device Identifier + applicable Production Identifiers: lot, serial, expiry, manufacture date).",
    citation: "21 CFR § 830.20 · § 830.40",
    artifact:
      "Issuing agency DI allocation register and packaging-level UDI hierarchy specification",
    owner: "RA",
    priority: "Critical",
  },
  {
    id: "QMSR-10",
    section: "UDI Assignment, Carrier & GUDID",
    requirement:
      "Print dual easily readable plain-text (HRI) and machine-readable AIDC UDI carriers on the device label and every device package (excluding shipping containers per § 801.30(c)).",
    citation: "21 CFR § 801.20 · § 801.40(a) · § 801.30(c)",
    artifact:
      "Barcode verifier grade report (ISO/IEC 15415/15416, e.g. GS1-recommended grade 1.5/C or better) and HRI-to-AIDC scan match log",
    owner: "Packaging",
    priority: "Critical",
  },
  {
    id: "QMSR-11",
    section: "UDI Assignment, Carrier & GUDID",
    requirement:
      "Apply permanent Direct Part Marking (DPM) for reusable devices reprocessed before each use, or document a § 801.45(d) exception in the design and development files (§ 820.10(c) / ISO 13485 Cl. 7.3.10).",
    citation: "21 CFR § 801.20 · § 801.45(d)–(e)",
    artifact:
      "Direct-marking legibility validation after reprocessing cycles or documented § 801.45(d) exception in design and development files",
    owner: "Packaging",
    priority: "High",
  },
  {
    id: "QMSR-12",
    section: "UDI Assignment, Carrier & GUDID",
    requirement:
      "Submit complete DI records to FDA GUDID no later than the date the label must bear a UDI and submit GUDID updates within 10 business days of any change (§ 830.330(b)).",
    citation: "21 CFR §§ 830.300–830.330",
    artifact:
      "Published GUDID export reconciled line-by-line against current MDF label attributes",
    owner: "RA",
    priority: "Critical",
  },
  {
    id: "QMSR-13",
    section: "Pre-Release Accuracy & Mix-Up Controls",
    requirement:
      "Pre-release § 820.45(a) accuracy check: inspect UDI, UPC, or other device identifier and expiration date (where applicable) before release or storage.",
    citation: "21 CFR § 820.45(a) · ISO 13485 Cl. 7.5.1",
    artifact:
      "Signed pre-release inspection record confirming UDI/UPC scan and expiration date match MDF",
    owner: "QA",
    priority: "Critical",
  },
  {
    id: "QMSR-14",
    section: "Pre-Release Accuracy & Mix-Up Controls",
    requirement:
      "Pre-release § 820.45(a) accuracy check: verify storage conditions, handling precautions, and any additional processing instructions before release.",
    citation: "21 CFR § 820.45(a)",
    artifact:
      "Completed 5-point § 820.45(a) pre-release accuracy checklist with independent QA sign-off",
    owner: "QA",
    priority: "Critical",
  },
  {
    id: "QMSR-15",
    section: "Pre-Release Accuracy & Mix-Up Controls",
    requirement:
      "Document formal labeling release authorization (revision ID, approver, release date) under ISO 13485 Cl. 4.2.5 controlled record rules.",
    citation: "21 CFR § 820.45(b) · ISO 13485 Cl. 4.2.5",
    artifact:
      "Controlled labeling release record specifying revision ID, signature, and effective date",
    owner: "QA",
    priority: "Critical",
  },
  {
    id: "QMSR-16",
    section: "Pre-Release Accuracy & Mix-Up Controls",
    requirement:
      "Enforce label storage segregation, line clearance, and pre-use MDF inspection to prevent mix-ups and document inspection results per ISO 13485 Cl. 4.2.5.",
    citation: "21 CFR § 820.45 (intro) & (c) · ISO 13485 Cl. 4.2.5, 7.5.8",
    artifact:
      "Line clearance checklist, label count reconciliation, and documented pre-use MDF match record",
    owner: "Ops",
    priority: "Critical",
  },
  {
    id: "QMSR-17",
    section: "Pre-Release Accuracy & Mix-Up Controls",
    requirement:
      "Validate label legibility, adhesion, and packaging integrity across sterilization, storage, handling, distribution, and point-of-use conditions.",
    citation: "21 CFR § 820.45 · ISO 13485 Cl. 7.5.11",
    artifact:
      "Packaging distribution validation, label adhesion/rub permanence, and shelf-life test reports",
    owner: "Packaging",
    priority: "High",
  },
  {
    id: "QMSR-18",
    section: "Records, UDI Traceability & Complaints",
    requirement:
      "Record the UDI for each medical device or batch produced, linking applied label revision, quantity reconciled, and QA release acceptance.",
    citation: "21 CFR § 820.35(c) · ISO 13485 Cl. 7.5.1, 7.5.8, 7.5.9 & 8.2.6",
    artifact:
      "Batch/device production record containing UDI, label specimen/revision, and QA release sign-off",
    owner: "Ops",
    priority: "Critical",
  },
  {
    id: "QMSR-19",
    section: "Records, UDI Traceability & Complaints",
    requirement:
      "Capture device UDI or UPC (when available) in complaint handling and servicing records alongside labeling-defect root cause evaluation.",
    citation: "21 CFR § 820.35(a)–(b)",
    artifact:
      "Complaint and servicing record templates with UDI/UPC fields and audited sample closed files",
    owner: "QA",
    priority: "High",
  },
  {
    id: "QMSR-20",
    section: "Records, UDI Traceability & Complaints",
    requirement:
      "Reconcile UDI across labels, MDF, GUDID, and complaint logs and verify labeling CAPA and rapid lot-traceability for recalls or FDA inspections.",
    citation: "ISO 13485 Cl. 7.5.9, 8.3.3, 8.5.2 · CP 7382.850",
    artifact:
      "Cross-system UDI reconciliation report, labeling nonconformance trend review, and mock recall log",
    owner: "QA",
    priority: "High",
  },
];

const CROSS_MAP = [
  {
    legacyRef: "21 CFR § 820.120 & § 820.130",
    legacyTopic: "Device Labeling & Device Packaging",
    qmsrEquivalent: "21 CFR § 820.45(a)–(c) + ISO 13485 Cl. 4.2.5, 7.5.1 & 7.5.11",
    keyShift:
      "FDA retained explicit 5-point pre-release accuracy checks, documented release under Cl. 4.2.5, and pre-use mix-up/MDF inspection on top of ISO 13485.",
    mappedIds: "QMSR-01, QMSR-02, QMSR-13–17",
  },
  {
    legacyRef: "21 CFR § 820.181",
    legacyTopic: "Device Master Record (DMR)",
    qmsrEquivalent: "ISO 13485:2016 Cl. 4.2.3 (Medical Device File — MDF)",
    keyShift:
      "Replaces DMR terminology with Medical Device File (MDF) while keeping approved labeling and packaging specs mandatory inside the file.",
    mappedIds: "QMSR-01, QMSR-16",
  },
  {
    legacyRef: "21 CFR § 820.184, § 820.198 & § 820.200",
    legacyTopic: "DHR, Complaint Files & Servicing",
    qmsrEquivalent: "21 CFR § 820.35(a)–(c) + ISO 13485 Cl. 4.2.5, 7.5.1, 7.5.4, 7.5.8, 7.5.9, 8.2.2 & 8.2.6",
    keyShift:
      "Requires UDI/UPC capture in complaint (Cl. 8.2.2) and servicing (Cl. 7.5.4) records and UDI recording for each device or batch produced (§ 820.35(c)).",
    mappedIds: "QMSR-15, QMSR-18, QMSR-19",
  },
  {
    legacyRef: "21 CFR § 820.40",
    legacyTopic: "Document Controls",
    qmsrEquivalent: "ISO 13485:2016 Cl. 4.2.4 (Control of Documents)",
    keyShift:
      "Harmonizes labeling artwork approval, revision control, distribution, and obsolete-label prevention with ISO 13485.",
    mappedIds: "QMSR-02",
  },
  {
    legacyRef: "FDA QSIT",
    legacyTopic: "Quality System Inspection Technique",
    qmsrEquivalent: "FDA Compliance Program 7382.850",
    keyShift:
      "Effective Feb 2, 2026: internal audits, supplier audits, and management reviews are now inspectable, with elevated emphasis on Cl. 7.1 risk management.",
    mappedIds: "QMSR-03, QMSR-20",
  },
];

const BORDER_THIN = {
  top: { style: "thin", color: { rgb: "E2E2E2" } },
  bottom: { style: "thin", color: { rgb: "E2E2E2" } },
  left: { style: "thin", color: { rgb: "E2E2E2" } },
  right: { style: "thin", color: { rgb: "E2E2E2" } },
};

const BORDER_HEADER = {
  top: { style: "thin", color: { rgb: "171717" } },
  bottom: { style: "medium", color: { rgb: "171717" } },
  left: { style: "thin", color: { rgb: "303030" } },
  right: { style: "thin", color: { rgb: "303030" } },
};

const STYLES = {
  bannerTitle: {
    font: { name: "Calibri", sz: 14, bold: true, color: { rgb: "FFFFFF" } },
    fill: { patternType: "solid", fgColor: { rgb: "171717" } },
    alignment: { horizontal: "left", vertical: "center", wrapText: true },
  },
  bannerSub: {
    font: { name: "Calibri", sz: 10, color: { rgb: "560FB2" } },
    fill: { patternType: "solid", fgColor: { rgb: "F7F2FF" } },
    alignment: { horizontal: "left", vertical: "center", wrapText: true },
    border: {
      bottom: { style: "thin", color: { rgb: "DDC6FF" } },
    },
  },
  sectionBarDark: {
    font: { name: "Calibri", sz: 10.5, bold: true, color: { rgb: "FFFFFF" } },
    fill: { patternType: "solid", fgColor: { rgb: "171717" } },
    alignment: { horizontal: "left", vertical: "center" },
  },
  sectionBarPurple: {
    font: { name: "Calibri", sz: 10.5, bold: true, color: { rgb: "FFFFFF" } },
    fill: { patternType: "solid", fgColor: { rgb: "7F22FE" } },
    alignment: { horizontal: "left", vertical: "center" },
  },
  tableHeader: {
    font: { name: "Calibri", sz: 10, bold: true, color: { rgb: "FFFFFF" } },
    fill: { patternType: "solid", fgColor: { rgb: "7F22FE" } },
    alignment: { horizontal: "left", vertical: "center", wrapText: true },
    border: BORDER_HEADER,
  },
  tableHeaderCenter: {
    font: { name: "Calibri", sz: 10, bold: true, color: { rgb: "FFFFFF" } },
    fill: { patternType: "solid", fgColor: { rgb: "7F22FE" } },
    alignment: { horizontal: "center", vertical: "center", wrapText: true },
    border: BORDER_HEADER,
  },
  tableHeaderDark: {
    font: { name: "Calibri", sz: 10, bold: true, color: { rgb: "FFFFFF" } },
    fill: { patternType: "solid", fgColor: { rgb: "171717" } },
    alignment: { horizontal: "left", vertical: "center", wrapText: true },
    border: BORDER_HEADER,
  },
  labelCell: {
    font: { name: "Calibri", sz: 10, bold: true, color: { rgb: "171717" } },
    fill: { patternType: "solid", fgColor: { rgb: "F6F6F6" } },
    alignment: { horizontal: "left", vertical: "center", wrapText: true },
    border: BORDER_THIN,
  },
  inputCell: {
    font: { name: "Calibri", sz: 10, color: { rgb: "171717" } },
    fill: { patternType: "solid", fgColor: { rgb: "FFFFFF" } },
    alignment: { horizontal: "left", vertical: "center", wrapText: true },
    border: BORDER_THIN,
  },
  bodyCell: (shaded) => ({
    font: { name: "Calibri", sz: 10, color: { rgb: "171717" } },
    fill: { patternType: "solid", fgColor: { rgb: shaded ? "FAFAFA" : "FFFFFF" } },
    alignment: { horizontal: "left", vertical: "top", wrapText: true },
    border: BORDER_THIN,
  }),
  monoCell: (shaded) => ({
    font: { name: "Consolas", sz: 9.5, bold: true, color: { rgb: "3F3F46" } },
    fill: { patternType: "solid", fgColor: { rgb: shaded ? "FAFAFA" : "FFFFFF" } },
    alignment: { horizontal: "center", vertical: "top", wrapText: true },
    border: BORDER_THIN,
  }),
  citationCell: (shaded) => ({
    font: { name: "Consolas", sz: 9, color: { rgb: "450E8C" } },
    fill: { patternType: "solid", fgColor: { rgb: shaded ? "FAFAFA" : "FFFFFF" } },
    alignment: { horizontal: "left", vertical: "top", wrapText: true },
    border: BORDER_THIN,
  }),
  centerCell: (shaded) => ({
    font: { name: "Calibri", sz: 10, color: { rgb: "171717" } },
    fill: { patternType: "solid", fgColor: { rgb: shaded ? "FAFAFA" : "FFFFFF" } },
    alignment: { horizontal: "center", vertical: "top", wrapText: true },
    border: BORDER_THIN,
  }),
  priorityCell: (priority) => {
    const map = {
      Critical: { bg: "FEF2F2", fg: "B91C1C" },
      High: { bg: "FFFBEB", fg: "B45309" },
      Standard: { bg: "F6F6F6", fg: "525252" },
    };
    const colors = map[priority] || map.Standard;
    return {
      font: { name: "Calibri", sz: 9.5, bold: true, color: { rgb: colors.fg } },
      fill: { patternType: "solid", fgColor: { rgb: colors.bg } },
      alignment: { horizontal: "center", vertical: "top" },
      border: BORDER_THIN,
    };
  },
  statusCell: {
    font: { name: "Calibri", sz: 9.5, bold: true, color: { rgb: "525252" } },
    fill: { patternType: "solid", fgColor: { rgb: "F6F6F6" } },
    alignment: { horizontal: "center", vertical: "top" },
    border: BORDER_THIN,
  },
  metricNum: (shaded, bold = false) => ({
    font: { name: "Calibri", sz: 10, bold, color: { rgb: "171717" } },
    fill: { patternType: "solid", fgColor: { rgb: shaded ? "F7F2FF" : "FFFFFF" } },
    alignment: { horizontal: "center", vertical: "center" },
    border: BORDER_THIN,
  }),
  metricPct: (highlight = false) => ({
    font: {
      name: "Calibri",
      sz: 10.5,
      bold: true,
      color: { rgb: highlight ? "560FB2" : "171717" },
    },
    fill: { patternType: "solid", fgColor: { rgb: highlight ? "F7F2FF" : "FFFFFF" } },
    alignment: { horizontal: "center", vertical: "center" },
    border: BORDER_THIN,
  }),
  exampleCell: {
    font: { name: "Calibri", sz: 9.5, italic: true, color: { rgb: "560FB2" } },
    fill: { patternType: "solid", fgColor: { rgb: "F7F2FF" } },
    alignment: { horizontal: "left", vertical: "center", wrapText: true },
    border: BORDER_THIN,
  },
};

function setCell(ws, ref, value, style, extra = {}) {
  ws[ref] = {
    ...(typeof value === "number"
      ? { t: "n", v: value }
      : { t: "s", v: value }),
    s: style,
    ...extra,
  };
}

function setFormula(ws, ref, formula, style, numFmt, cachedValue = 0) {
  ws[ref] = {
    t: "n",
    v: cachedValue,
    f: formula,
    s: style,
    ...(numFmt ? { z: numFmt } : {}),
  };
}

function buildOverviewSheet() {
  const ws = {};

  setCell(
    ws,
    "A1",
    "UPREVIT  ·  FDA QMSR LABELING & PACKAGING AUDIT CHECKLIST",
    STYLES.bannerTitle,
  );
  setCell(
    ws,
    "A2",
    "Aligned to 21 CFR §§ 820.7, 820.10, 820.35, 820.45, Parts 801 / 809 / 830, ISO 13485:2016 & FDA Compliance Program 7382.850 (Effective February 2, 2026)",
    STYLES.bannerSub,
  );

  setCell(ws, "A4", "DOCUMENT CONTROL & AUDIT SCOPE", STYLES.sectionBarPurple);
  const docFields = [
    ["Product / Device Family", "", "Lead Reviewer (QA / RA)", ""],
    ["Catalog / REF #", "", "Audit / Assessment Date", ""],
    ["Primary UDI-DI", "", "Target Release / Inspection Date", ""],
    ["Device Class & Market", "US FDA (Class I / II / III)", "QMS / MDF Document Ref", ""],
  ];

  docFields.forEach((row, idx) => {
    const r = 5 + idx;
    setCell(ws, `A${r}`, row[0], STYLES.labelCell);
    setCell(ws, `B${r}`, row[1], STYLES.inputCell);
    setCell(ws, `C${r}`, "", STYLES.inputCell);
    setCell(ws, `D${r}`, row[2], STYLES.labelCell);
    setCell(ws, `E${r}`, row[3], STYLES.inputCell);
    setCell(ws, `F${r}`, "", STYLES.inputCell);
  });

  setCell(
    ws,
    "A10",
    "LIVE AUDIT READINESS SUMMARY (AUTO-CALCULATED FROM CHECKLIST TAB)",
    STYLES.sectionBarDark,
  );
  const statusHeaders = ["Status", "Count", "% of Total", "Audit Interpretation"];
  ["A", "B", "C", "D"].forEach((col, i) => {
    setCell(
      ws,
      `${col}11`,
      statusHeaders[i],
      i === 1 || i === 2 ? STYLES.tableHeaderCenter : STYLES.tableHeader,
    );
  });
  setCell(ws, "E11", "", STYLES.tableHeader);
  setCell(ws, "F11", "", STYLES.tableHeader);

  const statusRows = [
    ["Compliant", "Objective evidence verified and linked in MDF / QMS", 0, 0],
    ["In Progress", "Remediation or artwork revision actively underway", 0, 0],
    ["Gap Identified", "Non-conformity or missing evidence requiring CAPA before inspection", 0, 0],
    ["N/A", "Not applicable to device type (document rationale in Action Plan)", 0, 0],
    ["Not Started", "Control not yet reviewed during this audit cycle", CHECKLIST_ITEMS.length, 1],
  ];

  statusRows.forEach(([status, note, initialCount, initialPct], idx) => {
    const r = 12 + idx;
    setCell(ws, `A${r}`, status, STYLES.labelCell);
    setFormula(
      ws,
      `B${r}`,
      `COUNTIF('QMSR Labeling Checklist'!$H$4:$H$23,"${status}")`,
      STYLES.metricNum(false, true),
      undefined,
      initialCount,
    );
    setFormula(
      ws,
      `C${r}`,
      `IF($B$17>0,B${r}/$B$17,0)`,
      STYLES.metricPct(false),
      "0.0%",
      initialPct,
    );
    setCell(ws, `D${r}`, note, STYLES.inputCell);
    setCell(ws, `E${r}`, "", STYLES.inputCell);
    setCell(ws, `F${r}`, "", STYLES.inputCell);
  });

  setCell(ws, "A17", "Total Controls", STYLES.labelCell);
  setFormula(
    ws,
    "B17",
    "COUNTA('QMSR Labeling Checklist'!$A$4:$A$23)",
    STYLES.metricNum(true, true),
    undefined,
    CHECKLIST_ITEMS.length,
  );
  setFormula(
    ws,
    "C17",
    "IF(B17>0,SUM(C12:C16),0)",
    STYLES.metricPct(true),
    "0.0%",
    1,
  );
  setCell(
    ws,
    "D17",
    "All 20 verified FDA QMSR labeling, UDI, packaging & record controls",
    STYLES.labelCell,
  );
  setCell(ws, "E17", "", STYLES.labelCell);
  setCell(ws, "F17", "", STYLES.labelCell);

  setCell(ws, "A18", "Overall % Ready (Excl. N/A)", STYLES.sectionBarPurple);
  setFormula(
    ws,
    "B18",
    "B17-B15",
    STYLES.metricNum(true, true),
    undefined,
    CHECKLIST_ITEMS.length,
  );
  setFormula(
    ws,
    "C18",
    "IF((B17-B15)>0,B12/(B17-B15),0)",
    STYLES.metricPct(true),
    "0.0%",
    0,
  );
  setCell(
    ws,
    "D18",
    "Compliant controls divided by applicable controls (Total minus N/A)",
    STYLES.bannerSub,
  );
  setCell(ws, "E18", "", STYLES.bannerSub);
  setCell(ws, "F18", "", STYLES.bannerSub);

  setCell(ws, "A20", "READINESS BY AUDIT SECTION", STYLES.sectionBarDark);
  const secHeaders = [
    "Audit Section",
    "Controls",
    "Compliant",
    "Gaps",
    "% Ready",
    "Primary Citations",
  ];
  const secCitations = [
    "21 CFR § 820.45 · ISO 13485 Cl. 4.2.3, 4.2.4, 7.1, 8.2.4 · CP 7382.850",
    "21 CFR §§ 801.1, 801.4, 801.5, 801.15(c), 801.18, 801.109, 809.10",
    "21 CFR §§ 801.20, 801.30(c), 801.40(a), 801.45(d)–(e), 830.20, 830.40, 830.300–830.330",
    "21 CFR § 820.45(a)–(c) · ISO 13485 Cl. 4.2.5, 7.5.1, 7.5.8, 7.5.11",
    "21 CFR § 820.35(a)–(c) · ISO 13485 Cl. 7.5.1, 7.5.8, 7.5.9, 8.2.2, 8.2.6, 8.3.3, 8.5.2 · CP 7382.850",
  ];

  ["A", "B", "C", "D", "E", "F"].forEach((col, i) => {
    setCell(
      ws,
      `${col}21`,
      secHeaders[i],
      i >= 1 && i <= 4 ? STYLES.tableHeaderCenter : STYLES.tableHeader,
    );
  });

  SECTIONS.forEach((sec, idx) => {
    const r = 22 + idx;
    const shaded = idx % 2 === 1;
    const sectionCount = CHECKLIST_ITEMS.filter((item) => item.section === sec).length;
    setCell(ws, `A${r}`, sec, STYLES.bodyCell(shaded));
    setFormula(
      ws,
      `B${r}`,
      `COUNTIF('QMSR Labeling Checklist'!$B$4:$B$23,A${r})`,
      STYLES.metricNum(false, true),
      undefined,
      sectionCount,
    );
    setFormula(
      ws,
      `C${r}`,
      `COUNTIFS('QMSR Labeling Checklist'!$B$4:$B$23,A${r},'QMSR Labeling Checklist'!$H$4:$H$23,"Compliant")`,
      STYLES.metricNum(false, false),
      undefined,
      0,
    );
    setFormula(
      ws,
      `D${r}`,
      `COUNTIFS('QMSR Labeling Checklist'!$B$4:$B$23,A${r},'QMSR Labeling Checklist'!$H$4:$H$23,"Gap Identified")`,
      STYLES.metricNum(false, false),
      undefined,
      0,
    );
    setFormula(
      ws,
      `E${r}`,
      `IF((B${r}-COUNTIFS('QMSR Labeling Checklist'!$B$4:$B$23,A${r},'QMSR Labeling Checklist'!$H$4:$H$23,"N/A"))>0,C${r}/(B${r}-COUNTIFS('QMSR Labeling Checklist'!$B$4:$B$23,A${r},'QMSR Labeling Checklist'!$H$4:$H$23,"N/A")),0)`,
      STYLES.metricPct(false),
      "0.0%",
      0,
    );
    setCell(ws, `F${r}`, secCitations[idx], STYLES.citationCell(shaded));
  });

  setCell(ws, "A28", "HOW TO USE THIS WORKBOOK", STYLES.sectionBarDark);
  const instructions = [
    "1. Complete the Document Control block above for the product family or audit scope under review.",
    "2. Open the 'QMSR Labeling Checklist' tab and update Column H (Status) using: Compliant, In Progress, Gap Identified, N/A, or Not Started.",
    "3. Link objective evidence (MDF IDs, ECO numbers, barcode grade reports, GUDID exports) in Column I and assign corrective actions in Columns J–K.",
    "4. Use the 'Pre-Release 820.45 Log' tab during batch/lot release to record all five mandatory 21 CFR § 820.45(a) checks, § 820.45(c) MDF match, and § 820.45(b) release date.",
    "5. Reference the 'QSR to QMSR Cross-Map' tab when retiring legacy 21 CFR § 820.120 / § 820.130 / § 820.184 / § 820.198 / § 820.200 citations in your labeling SOPs.",
  ];
  instructions.forEach((line, idx) => {
    const r = 29 + idx;
    setCell(ws, `A${r}`, line, STYLES.inputCell);
  });

  ws["!ref"] = "A1:F33";
  ws["!merges"] = [
    { s: { r: 0, c: 0 }, e: { r: 0, c: 5 } },
    { s: { r: 1, c: 0 }, e: { r: 1, c: 5 } },
    { s: { r: 3, c: 0 }, e: { r: 3, c: 5 } },
    { s: { r: 4, c: 1 }, e: { r: 4, c: 2 } },
    { s: { r: 4, c: 4 }, e: { r: 4, c: 5 } },
    { s: { r: 5, c: 1 }, e: { r: 5, c: 2 } },
    { s: { r: 5, c: 4 }, e: { r: 5, c: 5 } },
    { s: { r: 6, c: 1 }, e: { r: 6, c: 2 } },
    { s: { r: 6, c: 4 }, e: { r: 6, c: 5 } },
    { s: { r: 7, c: 1 }, e: { r: 7, c: 2 } },
    { s: { r: 7, c: 4 }, e: { r: 7, c: 5 } },
    { s: { r: 9, c: 0 }, e: { r: 9, c: 5 } },
    { s: { r: 10, c: 3 }, e: { r: 10, c: 5 } },
    { s: { r: 11, c: 3 }, e: { r: 11, c: 5 } },
    { s: { r: 12, c: 3 }, e: { r: 12, c: 5 } },
    { s: { r: 13, c: 3 }, e: { r: 13, c: 5 } },
    { s: { r: 14, c: 3 }, e: { r: 14, c: 5 } },
    { s: { r: 15, c: 3 }, e: { r: 15, c: 5 } },
    { s: { r: 16, c: 3 }, e: { r: 16, c: 5 } },
    { s: { r: 17, c: 3 }, e: { r: 17, c: 5 } },
    { s: { r: 19, c: 0 }, e: { r: 19, c: 5 } },
    { s: { r: 27, c: 0 }, e: { r: 27, c: 5 } },
    { s: { r: 28, c: 0 }, e: { r: 28, c: 5 } },
    { s: { r: 29, c: 0 }, e: { r: 29, c: 5 } },
    { s: { r: 30, c: 0 }, e: { r: 30, c: 5 } },
    { s: { r: 31, c: 0 }, e: { r: 31, c: 5 } },
    { s: { r: 32, c: 0 }, e: { r: 32, c: 5 } },
  ];

  ws["!cols"] = [
    { wch: 36 },
    { wch: 14 },
    { wch: 14 },
    { wch: 28 },
    { wch: 14 },
    { wch: 44 },
  ];

  ws["!rows"] = [
    { hpt: 30 },
    { hpt: 22 },
    { hpt: 10 },
    { hpt: 24 },
    { hpt: 22 },
    { hpt: 22 },
    { hpt: 22 },
    { hpt: 22 },
    { hpt: 10 },
    { hpt: 24 },
    { hpt: 24 },
    { hpt: 22 },
    { hpt: 22 },
    { hpt: 22 },
    { hpt: 22 },
    { hpt: 22 },
    { hpt: 24 },
    { hpt: 26 },
    { hpt: 10 },
    { hpt: 24 },
    { hpt: 24 },
    { hpt: 26 },
    { hpt: 26 },
    { hpt: 26 },
    { hpt: 26 },
    { hpt: 26 },
    { hpt: 10 },
    { hpt: 24 },
    { hpt: 24 },
    { hpt: 24 },
    { hpt: 24 },
    { hpt: 28 },
    { hpt: 24 },
  ];

  return ws;
}

function buildChecklistSheet() {
  const ws = {};

  setCell(
    ws,
    "A1",
    "FDA QMSR LABELING & PACKAGING AUDIT CHECKLIST (20 CONTROLS)",
    STYLES.bannerTitle,
  );
  setCell(
    ws,
    "A2",
    "Valid Status entries for Column H: Not Started | In Progress | Compliant | Gap Identified | N/A — Overview & Readiness formulas update automatically.",
    STYLES.bannerSub,
  );

  const headers = [
    "Item ID",
    "Section",
    "Requirement",
    "Regulatory Citation",
    "Expected Audit Artifact",
    "Owner",
    "Priority",
    "Status",
    "Evidence Link / Doc Ref",
    "Gap & Action Plan",
    "Target Date",
  ];
  const cols = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K"];
  cols.forEach((col, i) => {
    const centered = [0, 5, 6, 7, 10].includes(i);
    setCell(
      ws,
      `${col}3`,
      headers[i],
      centered ? STYLES.tableHeaderCenter : STYLES.tableHeader,
    );
  });

  CHECKLIST_ITEMS.forEach((item, idx) => {
    const r = 4 + idx;
    const shaded = idx % 2 === 1;
    setCell(ws, `A${r}`, item.id, STYLES.monoCell(shaded));
    setCell(ws, `B${r}`, item.section, STYLES.bodyCell(shaded));
    setCell(ws, `C${r}`, item.requirement, STYLES.bodyCell(shaded));
    setCell(ws, `D${r}`, item.citation, STYLES.citationCell(shaded));
    setCell(ws, `E${r}`, item.artifact, STYLES.bodyCell(shaded));
    setCell(ws, `F${r}`, item.owner, STYLES.centerCell(shaded));
    setCell(ws, `G${r}`, item.priority, STYLES.priorityCell(item.priority));
    setCell(ws, `H${r}`, "Not Started", STYLES.statusCell);
    setCell(ws, `I${r}`, "", STYLES.bodyCell(shaded));
    setCell(ws, `J${r}`, "", STYLES.bodyCell(shaded));
    setCell(ws, `K${r}`, "", STYLES.centerCell(shaded));
  });

  ws["!ref"] = `A1:K${3 + CHECKLIST_ITEMS.length}`;
  ws["!merges"] = [
    { s: { r: 0, c: 0 }, e: { r: 0, c: 10 } },
    { s: { r: 1, c: 0 }, e: { r: 1, c: 10 } },
  ];
  ws["!autofilter"] = { ref: `A3:K${3 + CHECKLIST_ITEMS.length}` };

  ws["!cols"] = [
    { wch: 11 },
    { wch: 30 },
    { wch: 48 },
    { wch: 28 },
    { wch: 38 },
    { wch: 12 },
    { wch: 11 },
    { wch: 16 },
    { wch: 24 },
    { wch: 28 },
    { wch: 14 },
  ];

  ws["!rows"] = [
    { hpt: 30 },
    { hpt: 22 },
    { hpt: 28 },
    ...CHECKLIST_ITEMS.map(() => ({ hpt: 44 })),
  ];

  return ws;
}

function buildPreReleaseLogSheet() {
  const ws = {};

  setCell(
    ws,
    "A1",
    "21 CFR § 820.45 PRE-RELEASE LABELING & PACKAGING VERIFICATION LOG",
    STYLES.bannerTitle,
  );
  setCell(
    ws,
    "A2",
    "Mandatory § 820.45(a) five-point pre-release accuracy check, § 820.45(c) MDF match & line clearance, and § 820.45(b) documented release (ISO 13485 Cl. 4.2.5).",
    STYLES.bannerSub,
  );

  const headers = [
    "Lot / Batch #",
    "Device / REF #",
    "Label Rev",
    "§820.45(a) UDI / UPC",
    "§820.45(a) Expiry (YYYY-MM-DD)",
    "§820.45(a) Storage Instructions",
    "§820.45(a) Handling Instructions",
    "§820.45(a) Processing Instructions",
    "§820.45(c) MDF Match & Line Clearance",
    "Verifier Name, Role & Signature",
    "§820.45(b) Release Date",
    "Decision",
  ];
  const cols = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L"];
  cols.forEach((col, i) => {
    setCell(ws, `${col}3`, headers[i], STYLES.tableHeaderCenter);
  });

  const exampleRow = [
    "[Example] LOT-2026-041",
    "PX-2042",
    "Rev 04",
    "Pass (Scanned)",
    "Pass (2028-04-30)",
    "Pass (15–30°C)",
    "Pass (Sterile/Single-use)",
    "N/A",
    "Pass — MDF v4",
    "J. Patel (QA)",
    "2026-04-02",
    "Released",
  ];
  cols.forEach((col, i) => {
    setCell(ws, `${col}4`, exampleRow[i], STYLES.exampleCell);
  });

  const entryRows = 20;
  for (let i = 0; i < entryRows; i += 1) {
    const r = 5 + i;
    const shaded = i % 2 === 1;
    cols.forEach((col, cIdx) => {
      setCell(
        ws,
        `${col}${r}`,
        "",
        cIdx >= 2 && cIdx <= 8 ? STYLES.centerCell(shaded) : STYLES.bodyCell(shaded),
      );
    });
  }

  const summaryRow = 5 + entryRows;
  setCell(ws, `A${summaryRow}`, "LOG SUMMARY (ROWS 5–24)", STYLES.sectionBarDark);
  setCell(ws, `D${summaryRow}`, "Released Lots:", STYLES.labelCell);
  setFormula(
    ws,
    `E${summaryRow}`,
    `COUNTIF(L5:L${summaryRow - 1},"Released")`,
    STYLES.metricNum(true, true),
  );
  setCell(ws, `F${summaryRow}`, "Hold / Rejected:", STYLES.labelCell);
  setFormula(
    ws,
    `G${summaryRow}`,
    `COUNTIF(L5:L${summaryRow - 1},"Hold")+COUNTIF(L5:L${summaryRow - 1},"Rejected")`,
    STYLES.metricNum(true, true),
  );

  ws["!ref"] = `A1:L${summaryRow}`;
  ws["!merges"] = [
    { s: { r: 0, c: 0 }, e: { r: 0, c: 11 } },
    { s: { r: 1, c: 0 }, e: { r: 1, c: 11 } },
    { s: { r: summaryRow - 1, c: 0 }, e: { r: summaryRow - 1, c: 2 } },
  ];

  ws["!cols"] = [
    { wch: 22 },
    { wch: 15 },
    { wch: 11 },
    { wch: 18 },
    { wch: 20 },
    { wch: 19 },
    { wch: 20 },
    { wch: 20 },
    { wch: 22 },
    { wch: 20 },
    { wch: 16 },
    { wch: 14 },
  ];

  ws["!rows"] = [
    { hpt: 30 },
    { hpt: 22 },
    { hpt: 34 },
    { hpt: 26 },
    ...Array.from({ length: entryRows }, () => ({ hpt: 24 })),
    { hpt: 26 },
  ];

  return ws;
}

function buildCrossMapSheet() {
  const ws = {};

  setCell(
    ws,
    "A1",
    "LEGACY FDA QSR (21 CFR PART 820) TO QMSR & ISO 13485:2016 CROSS-MAP",
    STYLES.bannerTitle,
  );
  setCell(
    ws,
    "A2",
    "Quick reference for retiring legacy QSR labeling citations in SOPs, work instructions, and internal audit checklists (Effective February 2, 2026).",
    STYLES.bannerSub,
  );

  const headers = [
    "Legacy QSR / Inspection Ref",
    "Legacy Topic",
    "QMSR & ISO 13485:2016 Equivalent",
    "Key Compliance Shift for Labeling Teams",
    "Mapped Checklist IDs",
  ];
  ["A", "B", "C", "D", "E"].forEach((col, i) => {
    setCell(ws, `${col}3`, headers[i], STYLES.tableHeader);
  });

  CROSS_MAP.forEach((row, idx) => {
    const r = 4 + idx;
    const shaded = idx % 2 === 1;
    setCell(ws, `A${r}`, row.legacyRef, STYLES.citationCell(shaded));
    setCell(ws, `B${r}`, row.legacyTopic, STYLES.bodyCell(shaded));
    setCell(ws, `C${r}`, row.qmsrEquivalent, STYLES.citationCell(shaded));
    setCell(ws, `D${r}`, row.keyShift, STYLES.bodyCell(shaded));
    setCell(ws, `E${r}`, row.mappedIds, STYLES.monoCell(shaded));
  });

  ws["!ref"] = `A1:E${3 + CROSS_MAP.length}`;
  ws["!merges"] = [
    { s: { r: 0, c: 0 }, e: { r: 0, c: 4 } },
    { s: { r: 1, c: 0 }, e: { r: 1, c: 4 } },
  ];
  ws["!cols"] = [
    { wch: 28 },
    { wch: 30 },
    { wch: 38 },
    { wch: 56 },
    { wch: 24 },
  ];
  ws["!rows"] = [
    { hpt: 30 },
    { hpt: 22 },
    { hpt: 28 },
    ...CROSS_MAP.map(() => ({ hpt: 44 })),
  ];

  return ws;
}

const wb = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(wb, buildOverviewSheet(), "Overview & Readiness");
XLSX.utils.book_append_sheet(wb, buildChecklistSheet(), "QMSR Labeling Checklist");
XLSX.utils.book_append_sheet(wb, buildPreReleaseLogSheet(), "Pre-Release 820.45 Log");
XLSX.utils.book_append_sheet(wb, buildCrossMapSheet(), "QSR to QMSR Cross-Map");

wb.Workbook = {
  Names: [
    {
      Name: "_xlnm.Print_Area",
      Sheet: 0,
      Ref: "'Overview & Readiness'!$A$1:$F$33",
    },
    {
      Name: "_xlnm.Print_Area",
      Sheet: 1,
      Ref: `'QMSR Labeling Checklist'!$A$1:$K$${3 + CHECKLIST_ITEMS.length}`,
    },
    {
      Name: "_xlnm.Print_Area",
      Sheet: 2,
      Ref: "'Pre-Release 820.45 Log'!$A$1:$L$25",
    },
    {
      Name: "_xlnm.Print_Area",
      Sheet: 3,
      Ref: `'QSR to QMSR Cross-Map'!$A$1:$E$${3 + CROSS_MAP.length}`,
    },
  ],
};

fs.mkdirSync(path.dirname(outputPath), { recursive: true });
XLSX.writeFile(wb, outputPath);

console.log(`Generated ${outputPath}`);
