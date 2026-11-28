export type ChecklistSectionId =
  | "mdf-control"
  | "us-label-content"
  | "udi-gudid"
  | "pre-release"
  | "records-complaints";

export type ChecklistOwner = "RA" | "QA" | "Packaging" | "Ops";

export type ChecklistPriority = "Critical" | "High" | "Standard";

export interface ChecklistSectionMeta {
  id: ChecklistSectionId;
  code: string;
  label: string;
  shortLabel: string;
  description: string;
}

export interface ChecklistControlItem {
  id: string;
  sectionId: ChecklistSectionId;
  sectionLabel: string;
  requirement: string;
  guidance: string;
  citation: string;
  artifact: string;
  owner: ChecklistOwner;
  priority: ChecklistPriority;
}

export interface QsrCrossMapEntry {
  legacyRef: string;
  legacyTopic: string;
  qmsrEquivalent: string;
  keyShift: string;
  mappedIds: string;
}

export const QMSR_WORKBOOK_HREF =
  "/templates/uprevit-fda-qmsr-labeling-checklist.xlsx";

export const QMSR_WORKBOOK_FILENAME =
  "uprevit-fda-qmsr-labeling-checklist.xlsx";

export const CHECKLIST_OWNERS: readonly ChecklistOwner[] = [
  "RA",
  "QA",
  "Packaging",
  "Ops",
] as const;

export const CHECKLIST_SECTIONS: readonly ChecklistSectionMeta[] = [
  {
    id: "mdf-control",
    code: "01",
    label: "MDF & Document Control",
    shortLabel: "MDF & Document Control",
    description:
      "Medical Device File specifications, QMSR-updated SOPs, and Clause 7.1 risk traceability.",
  },
  {
    id: "us-label-content",
    code: "02",
    label: "US Label Content & Formatting",
    shortLabel: "US Label Content",
    description:
      "21 CFR Part 801 & Part 809 mandatory statements, English prominence, YYYY-MM-DD dates, and Rx rules.",
  },
  {
    id: "udi-gudid",
    code: "03",
    label: "UDI Assignment, Carrier & GUDID",
    shortLabel: "UDI & GUDID",
    description:
      "Issuing agency DI/PI allocation, dual HRI/AIDC carriers, direct marking, and GUDID synchronization.",
  },
  {
    id: "pre-release",
    code: "04",
    label: "Pre-Release Accuracy & Mix-Up Controls",
    shortLabel: "Pre-Release & Mix-Up",
    description:
      "All five 21 CFR § 820.45(a) accuracy checks, § 820.45(b) documented release, and § 820.45(c) line clearance.",
  },
  {
    id: "records-complaints",
    code: "05",
    label: "Records, UDI Traceability & Complaints",
    shortLabel: "Records & Complaints",
    description:
      "21 CFR § 820.35 batch/device UDI records, complaint/servicing capture, and recall reconciliation.",
  },
] as const;

export const QMSR_CHECKLIST_ITEMS: readonly ChecklistControlItem[] = [
  {
    id: "QMSR-01",
    sectionId: "mdf-control",
    sectionLabel: "MDF & Document Control",
    requirement:
      "Maintain current labeling and packaging specifications in the Medical Device File (MDF)",
    guidance:
      "Include approved primary, pouch, carton, shipper, and IFU specifications for each device family and configuration in the controlled MDF.",
    citation: "ISO 13485 Cl. 4.2.3 · 21 CFR § 820.45",
    artifact:
      "Approved MDF labeling index linking current artwork, IFU, and packaging spec revisions",
    owner: "QA",
    priority: "Critical",
  },
  {
    id: "QMSR-02",
    sectionId: "mdf-control",
    sectionLabel: "MDF & Document Control",
    requirement:
      "Update labeling SOPs and document change controls to QMSR and ISO 13485:2016",
    guidance:
      "Replace legacy § 820.120/§ 820.130 references with 21 CFR § 820.45 and enforce formal ECO review, approval, and obsolete-artwork removal.",
    citation: "ISO 13485 Cl. 4.2.4 · 21 CFR § 820.45",
    artifact:
      "Revised labeling SOP, ECO approval history, redline sign-offs, and obsolete label removal log",
    owner: "RA",
    priority: "Critical",
  },
  {
    id: "QMSR-03",
    sectionId: "mdf-control",
    sectionLabel: "MDF & Document Control",
    requirement:
      "Link labeling changes to risk management files and verify internal audit readiness",
    guidance:
      "Connect warnings, contraindications, and IFU updates to Clause 7.1 risk files and ensure internal audits test labeling controls under CP 7382.850.",
    citation: "ISO 13485 Cl. 7.1 · CP 7382.850",
    artifact:
      "Risk file traceability matrix for label updates and closed internal audit reports/CAPAs",
    owner: "QA",
    priority: "High",
  },
  {
    id: "QMSR-04",
    sectionId: "us-label-content",
    sectionLabel: "US Label Content & Formatting",
    requirement:
      "State manufacturer, packer, or distributor legal name and place of business",
    guidance:
      "Conspicuously display the full legal name and street address (city, state, ZIP code) with qualifying phrases when the entity is not the manufacturer.",
    citation: "21 CFR § 801.1",
    artifact:
      "Approved primary and carton label proofs verified against FDA establishment registration",
    owner: "RA",
    priority: "Critical",
  },
  {
    id: "QMSR-05",
    sectionId: "us-label-content",
    sectionLabel: "US Label Content & Formatting",
    requirement:
      "Confirm English prominence, legibility, and stand-alone symbol compliance",
    guidance:
      "Verify required US text appears prominently in English and that any stand-alone symbols conform to FDA-recognized standards with a glossary where required.",
    citation: "21 CFR § 801.15",
    artifact:
      "Label legibility and font-size check sheet plus recognized-symbol compliance review",
    owner: "RA",
    priority: "High",
  },
  {
    id: "QMSR-06",
    sectionId: "us-label-content",
    sectionLabel: "US Label Content & Formatting",
    requirement:
      "Enforce standardized YYYY-MM-DD date formatting across all user-facing dates",
    guidance:
      "Format expiration, manufacture, and use-by dates strictly as YYYY-MM-DD (or YYYY-MM where day is not applicable) on every packaging level.",
    citation: "21 CFR § 801.18",
    artifact:
      "Date-format verification record across primary, sterile pouch, shelf-box, and shipper labels",
    owner: "Packaging",
    priority: "High",
  },
  {
    id: "QMSR-07",
    sectionId: "us-label-content",
    sectionLabel: "US Label Content & Formatting",
    requirement:
      "Verify Rx Only statement, intended use, and directions against FDA clearance",
    guidance:
      "Confirm prescription caution ('Rx only'), indications, contraindications, warnings, and adequate directions for use align with 510(k), PMA, or De Novo clearance.",
    citation: "21 CFR § 801.109",
    artifact:
      "Labeling claims matrix cross-referenced to FDA marketing authorization and approved IFU",
    owner: "RA",
    priority: "Critical",
  },
  {
    id: "QMSR-08",
    sectionId: "us-label-content",
    sectionLabel: "US Label Content & Formatting",
    requirement:
      "Verify In Vitro Diagnostic (IVD) specific labeling disclosures where applicable",
    guidance:
      "For IVD devices, confirm 'For In Vitro Diagnostic Use', reagent quantities, storage conditions, warnings, and performance claims on labels and inserts.",
    citation: "21 CFR § 809.10",
    artifact:
      "IVD label and package insert checklist (or documented non-IVD applicability rationale)",
    owner: "RA",
    priority: "Standard",
  },
  {
    id: "QMSR-09",
    sectionId: "udi-gudid",
    sectionLabel: "UDI Assignment, Carrier & GUDID",
    requirement:
      "Assign FDA-accredited Issuing Agency UDI (Device Identifier + Production Identifiers)",
    guidance:
      "Allocate a compliant DI and applicable PIs (lot/batch, serial, expiration, manufacture date) through an FDA-accredited agency (GS1, HIBCC, or ICCBBA).",
    citation: "21 CFR § 830.20 · § 830.40",
    artifact:
      "Issuing agency DI allocation register and packaging-level UDI hierarchy specification",
    owner: "RA",
    priority: "Critical",
  },
  {
    id: "QMSR-10",
    sectionId: "udi-gudid",
    sectionLabel: "UDI Assignment, Carrier & GUDID",
    requirement:
      "Print dual human-readable (HRI) and AIDC UDI carriers on device and packaging levels",
    guidance:
      "Include both plain-text HRI and machine-readable AIDC barcode/2D matrix on the device label and all higher packaging levels (excluding shipping containers).",
    citation: "21 CFR § 801.20",
    artifact:
      "Barcode verifier grade report (ISO/ANSI Grade C/1.5+) and HRI-to-AIDC scan match log",
    owner: "Packaging",
    priority: "Critical",
  },
  {
    id: "QMSR-11",
    sectionId: "udi-gudid",
    sectionLabel: "UDI Assignment, Carrier & GUDID",
    requirement:
      "Apply Direct Part Marking (DPM) for reusable devices reprocessed before each use",
    guidance:
      "Permanently mark the UDI directly on reusable, reprocessed devices or document a valid 21 CFR § 801.45 exception inside the Medical Device File.",
    citation: "21 CFR § 801.20 · § 801.45",
    artifact:
      "Direct-marking legibility validation after reprocessing cycles or documented § 801.45 exception",
    owner: "Packaging",
    priority: "High",
  },
  {
    id: "QMSR-12",
    sectionId: "udi-gudid",
    sectionLabel: "UDI Assignment, Carrier & GUDID",
    requirement:
      "Submit and reconcile GUDID records with active labeling specifications",
    guidance:
      "Publish complete DI records to FDA's Global Unique Device Identification Database prior to distribution and update GUDID whenever label attributes change.",
    citation: "21 CFR § 830.300",
    artifact:
      "Published GUDID export reconciled line-by-line against current MDF label attributes",
    owner: "RA",
    priority: "Critical",
  },
  {
    id: "QMSR-13",
    sectionId: "pre-release",
    sectionLabel: "Pre-Release Accuracy & Mix-Up Controls",
    requirement:
      "Pre-release § 820.45(a) accuracy check: UDI/UPC and expiration date verification",
    guidance:
      "Inspect labeling before release or storage to verify the exact UDI, UPC, or other device identifier and accurate expiration date (where applicable).",
    citation: "21 CFR § 820.45(a) · ISO 13485 Cl. 7.5.1",
    artifact:
      "Signed pre-release inspection record confirming UDI/UPC scan and expiration date match MDF",
    owner: "QA",
    priority: "Critical",
  },
  {
    id: "QMSR-14",
    sectionId: "pre-release",
    sectionLabel: "Pre-Release Accuracy & Mix-Up Controls",
    requirement:
      "Pre-release § 820.45(a) accuracy check: storage, handling, and processing instructions",
    guidance:
      "Confirm before release or storage that storage conditions, handling precautions, and any additional processing or reprocessing instructions match approved specs.",
    citation: "21 CFR § 820.45(a)",
    artifact:
      "Completed 5-point § 820.45(a) pre-release accuracy checklist with independent QA sign-off",
    owner: "QA",
    priority: "Critical",
  },
  {
    id: "QMSR-15",
    sectionId: "pre-release",
    sectionLabel: "Pre-Release Accuracy & Mix-Up Controls",
    requirement:
      "Document formal labeling release authorization under controlled record rules",
    guidance:
      "Record labeling release with exact revision identifier, authorized approver, and release date per ISO 13485 Cl. 4.2.5—never informal email sign-offs.",
    citation: "21 CFR § 820.45(b) · ISO 13485 Cl. 4.2.5",
    artifact:
      "Controlled labeling release record specifying revision ID, signature, and effective date",
    owner: "QA",
    priority: "Critical",
  },
  {
    id: "QMSR-16",
    sectionId: "pre-release",
    sectionLabel: "Pre-Release Accuracy & Mix-Up Controls",
    requirement:
      "Enforce storage segregation, line clearance, and pre-use MDF verification to prevent mix-ups",
    guidance:
      "Segregate stored labels, perform documented line clearance, and inspect labels/packaging before use to verify each device matches its MDF.",
    citation: "21 CFR § 820.45(c) · ISO 13485 Cl. 7.5.8",
    artifact:
      "Line clearance checklist, label count reconciliation, and documented pre-use MDF match record",
    owner: "Ops",
    priority: "Critical",
  },
  {
    id: "QMSR-17",
    sectionId: "pre-release",
    sectionLabel: "Pre-Release Accuracy & Mix-Up Controls",
    requirement:
      "Validate label legibility, adhesion, and packaging integrity through distribution and use",
    guidance:
      "Demonstrate labels stay legible and adhered and packaging remains intact across sterilization, storage, handling, shipping, and point-of-use conditions.",
    citation: "21 CFR § 820.45 · ISO 13485 Cl. 7.5.11",
    artifact:
      "Packaging distribution validation, label adhesion/rub permanence, and shelf-life test reports",
    owner: "Packaging",
    priority: "High",
  },
  {
    id: "QMSR-18",
    sectionId: "records-complaints",
    sectionLabel: "Records, UDI Traceability & Complaints",
    requirement:
      "Record device or batch UDI and applied label revision in production release records",
    guidance:
      "Capture the UDI (or UPC) for each device or batch produced along with applied label revision, quantity reconciled, and final release acceptance.",
    citation: "21 CFR § 820.35 · ISO 13485 Cl. 8.2.6",
    artifact:
      "Batch/device production record containing UDI, label specimen/revision, and QA release sign-off",
    owner: "Ops",
    priority: "Critical",
  },
  {
    id: "QMSR-19",
    sectionId: "records-complaints",
    sectionLabel: "Records, UDI Traceability & Complaints",
    requirement:
      "Capture device UDI or UPC in complaint handling and servicing records",
    guidance:
      "Update complaint and servicing forms/eQMS workflows to record the device UDI or UPC (when available) and evaluate labeling-related root causes.",
    citation: "21 CFR § 820.35(a)–(b)",
    artifact:
      "Complaint and servicing record templates with UDI/UPC fields and audited sample closed files",
    owner: "QA",
    priority: "High",
  },
  {
    id: "QMSR-20",
    sectionId: "records-complaints",
    sectionLabel: "Records, UDI Traceability & Complaints",
    requirement:
      "Reconcile UDI across systems and verify labeling CAPA and recall trace readiness",
    guidance:
      "Periodically audit UDI alignment across printed labels, MDF, GUDID, and complaint logs, and verify rapid lot-level traceability for inspections or recalls.",
    citation: "ISO 13485 Cl. 4.2.5 · CP 7382.850",
    artifact:
      "Cross-system UDI reconciliation report, labeling nonconformance trend review, and mock recall log",
    owner: "QA",
    priority: "High",
  },
] as const;

export const QSR_TO_QMSR_CROSS_MAP: readonly QsrCrossMapEntry[] = [
  {
    legacyRef: "21 CFR § 820.120 & § 820.130",
    legacyTopic: "Device Labeling & Device Packaging",
    qmsrEquivalent: "21 CFR § 820.45(a)–(c) + ISO 13485 Cl. 7.5.1 & 7.5.11",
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
    legacyRef: "21 CFR § 820.184 & § 820.198",
    legacyTopic: "Device History Record (DHR) & Complaint Files",
    qmsrEquivalent: "21 CFR § 820.35 + ISO 13485 Cl. 4.2.5 & 8.2.6",
    keyShift:
      "Requires UDI/UPC capture in complaint and servicing records and UDI recording for each device or batch produced.",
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
] as const;
