export type StandardEntryType = "country-regulation" | "international-standard";

export type StandardRegion =
  | "North America"
  | "Europe"
  | "Asia-Pacific"
  | "Latin America"
  | "Middle East"
  | "Eurasia"
  | "Global";

export type UdiStatusTone = "mandatory" | "phased" | "deferred" | "standard";

export interface LabelingRequirementRow {
  area: string;
  obligation: string;
  reference: string;
}

export interface UdiDetails {
  summary: string;
  issuingAgencies: string;
  database: string;
  directMarking: string;
  keyDeadlines: string;
}

export interface LanguageAndEifuDetails {
  summary: string;
  languageRules: string[];
  eifuPolicy: string[];
  regionalNotes: string[];
}

export interface OfficialSource {
  label: string;
  url: string;
}

export interface StandardEntry {
  slug: string;
  title: string;
  code: string;
  jurisdiction: string;
  countryCode: string;
  region: StandardRegion;
  type: StandardEntryType;
  authority: string;
  authorityShort: string;
  statusBadge: string;
  statusTone: "released" | "review";
  lastVerified: "2026";
  summary: string;
  udiStatusShort: string;
  udiDetailShort: string;
  udiTone: UdiStatusTone;
  languageShort: string;
  languageDetail: string;
  eifuShort: string;
  eifuDetail: string;
  overview: string[];
  labelingRequirements: LabelingRequirementRow[];
  udiDetails: UdiDetails;
  languageAndEifuDetails: LanguageAndEifuDetails;
  officialSources: OfficialSource[];
  relatedSlugs: string[];
}

export const STANDARDS_DISCLAIMER =
  "Reference notice: Summaries are provided for educational orientation and do not constitute legal or regulatory advice. Always verify current regulatory obligations against official national legislation and purchased ISO/IEC standard texts.";

export const STANDARDS_DATA: StandardEntry[] = [
  {
    slug: "united-states-fda-labeling",
    title: "FDA 21 CFR Parts 801, 809, 820 (QMSR) & 830",
    code: "21 CFR Parts 801, 809, 820 & 830",
    jurisdiction: "United States",
    countryCode: "US",
    region: "North America",
    type: "country-regulation",
    authority: "U.S. Food and Drug Administration (FDA / CDRH)",
    authorityShort: "FDA",
    statusBadge: "In force",
    statusTone: "released",
    lastVerified: "2026",
    summary:
      "General medical device and IVD labeling, QMSR labeling controls effective February 2, 2026, mandatory UDI carriers, and GUDID data submission.",
    udiStatusShort: "Mandatory (GUDID)",
    udiDetailShort: "Class I–III active; GUDID required",
    udiTone: "mandatory",
    languageShort: "English",
    languageDetail: "Puerto Rico: English or Spanish",
    eifuShort: "Pro-use / Rx devices",
    eifuDetail: "21 U.S.C. § 352(f) & FDA guidance",
    overview: [
      "Medical device labeling in the United States is governed by Title 21 of the Code of Federal Regulations, anchored by Part 801 for general medical devices, Part 809 for in vitro diagnostics (IVDs), and Part 830 for the Unique Device Identification (UDI) system. Together, these regulations define what must appear on device labels, outer packaging, and instructions for use before commercial distribution.",
      "Effective February 2, 2026, FDA replaced the legacy Quality System Regulation with the Quality Management System Regulation (QMSR) under revised 21 CFR Part 820. QMSR incorporates ISO 13485:2016 by reference while retaining FDA-specific labeling and packaging inspection, release, and mix-up prevention controls under 21 CFR § 820.45 and record requirements under § 820.35.",
      "Stand-alone graphical symbols are permitted under 21 CFR § 801.15(c) when drawn from an FDA-recognized standard or another SDO-developed standard (where the manufacturer determines the symbol is likely to be understood under FD&C Act § 502(c)), accompanied by a paper or electronic symbols glossary referenced prominently on or within the package."
    ],
    labelingRequirements: [
      {
        area: "Manufacturer & distributor identity",
        obligation:
          "Name and place of business (city, state, ZIP, and street address unless listed in a current city or telephone directory per § 801.1(d)) of manufacturer, packer, or distributor; qualify with 'Manufactured for' or 'Distributed by' when not the manufacturer.",
        reference: "21 CFR § 801.1"
      },
      {
        area: "Intended use & adequate directions",
        obligation:
          "Statement of intended use and adequate directions for lay use, or prescription exemption statement ('Rx only') for devices restricted to licensed practitioners.",
        reference: "21 CFR §§ 801.4, 801.5, 801.109"
      },
      {
        area: "Standardized date formatting",
        obligation:
          "Any date printed on a device label intended for use by the user (expiration, manufacture, or sterilization date) must follow ISO YYYY-MM-DD format.",
        reference: "21 CFR § 801.18"
      },
      {
        area: "IVD-specific label & package insert",
        obligation:
          "Proprietary and established name, intended use, declaration of reagents, storage conditions, warnings, performance characteristics, and 'For In Vitro Diagnostic Use'.",
        reference: "21 CFR § 809.10"
      },
      {
        area: "QMSR labeling & packaging control",
        obligation:
          "Written procedures governing label integrity, accuracy review prior to release, storage separation to prevent mix-ups, and Medical Device File traceability.",
        reference: "21 CFR § 820.45"
      },
      {
        area: "Symbols glossary rule",
        obligation:
          "Stand-alone symbols from an FDA-recognized or SDO-developed standard may appear without adjacent text only if explained in a paper or electronic symbols glossary referenced prominently on or within the package.",
        reference: "21 CFR § 801.15(c)(1)(i)(D)–(E)"
      }
    ],
    udiDetails: {
      summary:
        "FDA enforces UDI compliance across all device classes (Class III, II, I, and unclassified devices unless specifically exempt). Labels and higher package levels must bear both Human Readable Interpretation (HRI) and Automatic Identification and Data Capture (AIDC) carriers.",
      issuingAgencies: "GS1, HIBCC, ICCBBA (FDA-accredited)",
      database: "Global Unique Device Identification Database (GUDID / AccessGUDID)",
      directMarking:
        "Required on devices intended to be used more than once and reprocessed before each use (21 CFR § 801.45).",
      keyDeadlines:
        "All UDI & GUDID compliance dates are in effect; FDA QMSR (21 CFR Part 820) took effect February 2, 2026."
    },
    languageAndEifuDetails: {
      summary:
        "English is mandatory for all required label statements distributed across U.S. states, with targeted Spanish accommodations for Puerto Rico and territories where Spanish is predominant.",
      languageRules: [
        "All required statements, warnings, and instructions must appear in English (21 CFR § 801.15(c)).",
        "Devices distributed solely in Puerto Rico or a U.S. territory where the predominant language is other than English may use the predominant language (such as Spanish) instead of English.",
        "If any voluntary foreign-language representation appears on the label, all mandatory statements must also appear in that foreign language."
      ],
      eifuPolicy: [
        "Electronic instructions for use (eIFU) are allowed under 21 U.S.C. § 352(f) for prescription devices intended for use in health care facilities or by a health care professional, and for IVDs intended for use by health care professionals or in blood establishments, provided paper copies are available upon request at no additional cost.",
        "Over-the-counter (OTC) and home-use devices generally require paper instructions unless specifically cleared otherwise."
      ],
      regionalNotes: [
        "For prescription medical devices, 'Rx only' or '℞ only' is codified in 21 CFR § 801.109(b)(1) as an alternative to the legacy multi-sentence federal caution statement.",
        "Prescription hearing aids (§ 801.422), menstrual tampons (§ 801.430), condoms (§ 801.435), impact-resistant eyeglass lenses (§ 801.410, excluding contact lenses), and natural rubber latex devices (§ 801.437) carry supplemental warning rules under 21 CFR Part 801 Subpart H, while OTC hearing aids are governed by 21 CFR § 800.30."
      ]
    },
    officialSources: [
      {
        label: "eCFR — 21 CFR Part 801 (Medical Device Labeling)",
        url: "https://www.ecfr.gov/current/title-21/chapter-I/subchapter-H/part-801"
      },
      {
        label: "eCFR — 21 CFR Part 820 (Quality Management System Regulation)",
        url: "https://www.ecfr.gov/current/title-21/chapter-I/subchapter-H/part-820"
      },
      {
        label: "eCFR — 21 CFR Part 830 (Unique Device Identification)",
        url: "https://www.ecfr.gov/current/title-21/chapter-I/subchapter-H/part-830"
      },
      {
        label: "FDA — AccessGUDID Portal",
        url: "https://accessgudid.nlm.nih.gov/"
      }
    ],
    relatedSlugs: [
      "iso-13485",
      "iso-15223-1",
      "gs1-general-specifications",
      "mdsap"
    ]
  },
  {
    slug: "european-union-mdr-ivdr",
    title: "EU MDR (2017/745), IVDR (2017/746) & eIFU (2025/1234)",
    code: "EU MDR (EU) 2017/745 & IVDR (EU) 2017/746",
    jurisdiction: "European Union",
    countryCode: "EU",
    region: "Europe",
    type: "country-regulation",
    authority: "European Commission / EU Member State Competent Authorities",
    authorityShort: "European Commission",
    statusBadge: "EUDAMED 2026",
    statusTone: "review",
    lastVerified: "2026",
    summary:
      "Annex I Chapter III labeling and IFU rules, Basic UDI-DI and UDI carriers, mandatory EUDAMED registration from May 28, 2026, and expanded professional eIFU under (EU) 2025/1234.",
    udiStatusShort: "Mandatory (EUDAMED)",
    udiDetailShort: "Mandatory EUDAMED May 28, 2026",
    udiTone: "mandatory",
    languageShort: "24+ EU languages",
    languageDetail: "Member State national language rules",
    eifuShort: "Expanded pro-use",
    eifuDetail: "(EU) 2021/2226 amd. (EU) 2025/1234",
    overview: [
      "Medical devices and in vitro diagnostics placed on the European Union and EEA market must satisfy General Safety and Performance Requirements (GSPR) in Annex I Chapter III of Regulation (EU) 2017/745 (MDR) or Annex I Chapter III of Regulation (EU) 2017/746 (IVDR). These chapters set detailed obligations for labels, packaging, implant cards, and instructions for use.",
      "Under Regulation (EU) 2024/1860 and Commission Decision (EU) 2025/2371 confirming EUDAMED module functionality, the first four EUDAMED modules—including Actor registration and UDI/Device registration—entered mandatory use on May 28, 2026 for newly placed devices, with legacy devices required by November 28, 2026.",
      "Commission Implementing Regulation (EU) 2025/1234 amended the EU eIFU framework ((EU) 2021/2226) to broaden eligibility so manufacturers can supply electronic instructions for use for virtually all medical devices and accessories intended for professional users, subject to risk assessment, website retention, and EUDAMED URL registration."
    ],
    labelingRequirements: [
      {
        area: "Device identification & MD/IVD mark",
        obligation:
          "Device name/trade name, catalogue/model number, lot or serial number, and an explicit indication that the product is a medical device (MD) or in vitro diagnostic (IVD).",
        reference: "MDR Annex I § 23.2 / IVDR Annex I § 20.2"
      },
      {
        area: "Economic operators (MFG, EC REP, Importer)",
        obligation:
          "Registered trade name and address of the manufacturer, plus the EU Authorized Representative (EC REP) for non-EU manufacturers, and EU Importer details on device, packaging, or accompanying document.",
        reference: "MDR Art. 11, 13(3) & Annex I § 23.2(c)–(d)"
      },
      {
        area: "CE marking & Notified Body ID",
        obligation:
          "Visible, legible, indelible CE marking accompanied by the 4-digit Notified Body identification number where conformity assessment involves a Notified Body.",
        reference: "MDR Art. 20 & Annex V"
      },
      {
        area: "CMR & endocrine-disrupting substances",
        obligation:
          "Mandatory label disclosure when invasive or fluid-contacting devices contain carcinogenic, mutagenic, reprotoxic (CMR 1A/1B), or endocrine-disrupting substances above 0.1% w/w.",
        reference: "MDR Annex I § 10.4.5 & § 23.2(f)"
      },
      {
        area: "Single sterile barrier & shelf life",
        obligation:
          "Clear indication of sterile state, sterilization method, sterile barrier system identification, and unambiguous expiry date or manufacturing date.",
        reference: "MDR Annex I § 23.2(i), (j), (l), § 23.3"
      },
      {
        area: "Instructions for Use (IFU) & SSCP",
        obligation:
          "Comprehensive IFU covering intended purpose, clinical benefits, residual risks, contraindications, reprocessing instructions, and Summary of Safety and Clinical Performance (SSCP) access for Class III/implantables.",
        reference: "MDR Art. 32 & Annex I § 23.4"
      }
    ],
    udiDetails: {
      summary:
        "EU MDR and IVDR pair a Basic UDI-DI (used in certificates, Declarations of Conformity, and EUDAMED grouping, never printed on the label) with a label-borne UDI-DI + UDI-PI carrier in AIDC and HRI formats.",
      issuingAgencies: "GS1, HIBCC, ICCBBA, IFA (EU-designated issuing entities)",
      database: "EUDAMED (European Database on Medical Devices)",
      directMarking:
        "Mandatory on reusable devices themselves: Class III (May 26, 2023) and Class IIa/IIb (May 26, 2025) are in force; Class I follows on May 26, 2027 (MDR Art. 27(4), 123(3)(g)).",
      keyDeadlines:
        "Mandatory EUDAMED UDI/Device module use took effect May 28, 2026 for new devices, with legacy devices required by November 28, 2026 (Commission Decision (EU) 2025/2371)."
    },
    languageAndEifuDetails: {
      summary:
        "Each EU Member State determines its own official language requirements for labels, IFUs, and implant cards under MDR Article 10(11) and IVDR Article 10(10).",
      languageRules: [
        "Across the EU/EEA, manufacturers must manage up to 24+ official languages depending on countries of distribution.",
        "Some Member States (such as Belgium, Finland, and Luxembourg) require multiple national languages, while several Member States allow English-only IFUs for strictly professional-use devices under national derogations.",
        "Patient-facing labels, OTC products, and implant cards almost universally require the local official language(s) without exception."
      ],
      eifuPolicy: [
        "Implementing Regulation (EU) 2021/2226 as amended by (EU) 2025/1234 permits eIFU for all MDR devices intended for professional use, subject to a documented risk assessment and clear label instructions on accessing the eIFU.",
        "Manufacturers must provide a paper copy within 7 calendar days upon user request at no extra cost and register the eIFU URL in EUDAMED once mandatory.",
        "Devices intended for lay users still require paper IFUs, though supplementary digital copies may be offered."
      ],
      regionalNotes: [
        "Northern Ireland continues to follow EU MDR and IVDR labeling and CE marking rules under the Windsor Framework.",
        "Turkey, Iceland, Liechtenstein, and Norway align closely with EU MDR/IVDR requirements with local national language rules."
      ]
    },
    officialSources: [
      {
        label: "EUR-Lex — Regulation (EU) 2017/745 (EU MDR)",
        url: "https://eur-lex.europa.eu/eli/reg/2017/745/oj"
      },
      {
        label: "EUR-Lex — Regulation (EU) 2017/746 (EU IVDR)",
        url: "https://eur-lex.europa.eu/eli/reg/2017/746/oj"
      },
      {
        label: "EUR-Lex — Implementing Regulation (EU) 2025/1234 (Amended eIFU)",
        url: "https://eur-lex.europa.eu/eli/reg_impl/2025/1234/oj"
      },
      {
        label: "European Commission — EUDAMED Portal",
        url: "https://ec.europa.eu/tools/eudamed/"
      }
    ],
    relatedSlugs: [
      "switzerland-swissmedic-meddo-ivdo",
      "united-kingdom-mhra-uk-mdr",
      "iso-15223-1",
      "iso-20417"
    ]
  },
  {
    slug: "united-kingdom-mhra-uk-mdr",
    title: "UK MDR 2002 (SI 2002/618) & PMS Part 4A",
    code: "UK MDR 2002 (SI 2002/618)",
    jurisdiction: "United Kingdom",
    countryCode: "GB",
    region: "Europe",
    type: "country-regulation",
    authority: "Medicines and Healthcare products Regulatory Agency (MHRA)",
    authorityShort: "MHRA",
    statusBadge: "Indefinite CE Confirmed",
    statusTone: "review",
    lastVerified: "2026",
    summary:
      "Great Britain medical device and IVD labeling with UKCA and confirmed long-term CE recognition, UK Responsible Person details, Post-Market Surveillance Part 4A, and 2026 draft UK UDI legislation.",
    udiStatusShort: "2026 Draft UDI Rule",
    udiDetailShort: "Proposed under UK pre-market reform",
    udiTone: "phased",
    languageShort: "English",
    languageDetail: "Mandatory across GB & NI",
    eifuShort: "Permitted (Pro-use)",
    eifuDetail: "Aligns with EU eIFU conditions",
    overview: [
      "Medical devices placed on the Great Britain market (England, Scotland, and Wales) are regulated under the UK Medical Devices Regulations 2002 (SI 2002/618), as amended. Great Britain permits both UKCA-marked devices and CE-marked devices, with the UK Government confirming on October 21, 2026 that CE-marked devices will continue to be recognized in Great Britain on an indefinite/long-term basis pending implementing legislation.",
      "Northern Ireland remains aligned with EU MDR (2017/745) and EU IVDR (2017/746) under the Windsor Framework, requiring CE marking (or CE + UKNI where a UK Approved Body is used) and EU Authorized Representative details rather than a UK Responsible Person.",
      "MHRA brought the Post-Market Surveillance (PMS) Statutory Instrument (Part 4A of UK MDR 2002) into force in June 2025 and continues progressing pre-market regulatory reforms in 2026, including formal UK UDI requirements and international reliance pathways."
    ],
    labelingRequirements: [
      {
        area: "Conformity marking (UKCA or CE)",
        obligation:
          "Display the UKCA mark (with 4-digit UK Approved Body number if applicable) or a valid CE mark during the Great Britain transitional acceptance period.",
        reference: "UK MDR 2002 Part II / IV"
      },
      {
        area: "UK Responsible Person (UKRP)",
        obligation:
          "Manufacturers based outside the UK must appoint a UK Responsible Person. UKRP name and address must appear on UKCA-marked labels (optional on CE-marked transitional labels, though required in MHRA registration).",
        reference: "UK MDR 2002 Reg. 7A / MHRA Guidance"
      },
      {
        area: "Manufacturer & device particulars",
        obligation:
          "Manufacturer name and address, device name/details for identification, lot/batch or serial number, sterile state, single-use status, and expiry date where applicable.",
        reference: "UK MDR 2002 Essential Requirements"
      },
      {
        area: "Instructions for use & warnings",
        obligation:
          "Clear English-language IFU detailing intended purpose, performance, contraindications, storage/handling, and any special operating precautions.",
        reference: "UK MDR 2002 Annex I (as incorporated)"
      },
      {
        area: "Northern Ireland labeling split",
        obligation:
          "Devices placed in Northern Ireland must comply with EU MDR/IVDR Annex I Chapter III, bearing CE marking and EU economic operator details.",
        reference: "Windsor Framework / MHRA NI Guidance"
      }
    ],
    udiDetails: {
      summary:
        "While CE-marked devices sold in Great Britain already carry EU UDI carriers, UK-specific statutory UDI rules are being introduced through MHRA's 2026 pre-market statutory instrument reforms.",
      issuingAgencies: "GS1, HIBCC, ICCBBA, IFA (anticipated alignment with EU/IMDRF)",
      database: "MHRA DORS (Device Online Registration System; UDI fields expanding)",
      directMarking:
        "Proposed to align with EU MDR reusable device direct marking rules under the upcoming UK pre-market SI.",
      keyDeadlines:
        "UK PMS Part 4A took effect June 16, 2025; on October 21, 2026, the UK Government confirmed indefinite/long-term recognition of CE-marked devices in GB (implementing legislation pending, alongside existing 2028–2030 statutory transitional dates and May 2026 draft UK UDI amendments)."
    },
    languageAndEifuDetails: {
      summary:
        "All labeling, packaging text, and instructions for use for devices supplied in Great Britain and Northern Ireland must be provided in English.",
      languageRules: [
        "English is mandatory on all labels, outer cartons, and IFUs across the United Kingdom.",
        "Multilingual EU packaging is accepted in Great Britain provided English is included and no claims conflict with the UK conformity assessment."
      ],
      eifuPolicy: [
        "Great Britain accepts eIFUs for eligible professional-use devices consistent with retained EU eIFU principles, and MHRA's pre-market reforms align with expanded digital IFU pathways.",
        "Paper copies must be supplied promptly on user request at no extra charge."
      ],
      regionalNotes: [
        "Dual-market packaging serving both GB and EU/NI commonly lists both the UKRP and EC REP using clearly labeled text or ISO 15223-1:2021 + Amd 1:2025 country-coded representative identifiers."
      ]
    },
    officialSources: [
      {
        label: "legislation.gov.uk — Medical Devices Regulations 2002 (SI 2002/618)",
        url: "https://www.legislation.gov.uk/uksi/2002/618/contents"
      },
      {
        label: "GOV.UK — MHRA Regulating Medical Devices in the UK",
        url: "https://www.gov.uk/guidance/regulating-medical-devices-in-the-uk"
      },
      {
        label: "GOV.UK — MHRA Post-Market Surveillance (Part 4A) Guidance",
        url: "https://www.gov.uk/guidance/medical-devices-post-market-surveillance-requirements"
      }
    ],
    relatedSlugs: [
      "european-union-mdr-ivdr",
      "switzerland-swissmedic-meddo-ivdo",
      "iso-15223-1",
      "iso-20417"
    ]
  },
  {
    slug: "switzerland-swissmedic-meddo-ivdo",
    title: "Swiss MedDO (SR 812.213) & IvDO (SR 812.219)",
    code: "MedDO SR 812.213 & IvDO SR 812.219",
    jurisdiction: "Switzerland",
    countryCode: "CH",
    region: "Europe",
    type: "country-regulation",
    authority: "Swiss Agency for Therapeutic Products (Swissmedic)",
    authorityShort: "Swissmedic",
    statusBadge: "swissdamed Active",
    statusTone: "released",
    lastVerified: "2026",
    summary:
      "EU-aligned Swiss labeling ordinances requiring CH-REP and Swiss importer identification, three official languages, and mandatory swissdamed UDI device registration since July 1, 2026.",
    udiStatusShort: "Mandatory (swissdamed)",
    udiDetailShort: "Mandatory since Jul 1, 2026 (transition to Dec 31)",
    udiTone: "mandatory",
    languageShort: "DE / FR / IT",
    languageDetail: "English allowed for pro-use under conditions",
    eifuShort: "Aligned with EU eIFU",
    eifuDetail: "MedDO Art. 16 / (EU) 2021/2226 amd. (EU) 2025/1234",
    overview: [
      "Following the lapse of the EU–Switzerland Mutual Recognition Agreement (MRA) for medical devices, Switzerland regulates medical devices and IVDs independently through the Medical Devices Ordinance (MedDO, SR 812.213) and the In Vitro Diagnostic Medical Devices Ordinance (IvDO, SR 812.219). Both ordinances mirror EU MDR and IVDR General Safety and Performance Requirements while enforcing distinct Swiss economic-operator and registration obligations.",
      "Every non-Swiss manufacturer (including EU manufacturers) must appoint a Swiss Authorized Representative (CH-REP) and identify both the CH-REP and the Swiss importer in accordance with MedDO/IvDO placement rules.",
      "Swissmedic's national medical device database, swissdamed, activated its mandatory UDI/Devices module on July 1, 2026, with a six-month transitional window through December 31, 2026 for registering devices already placed on the Swiss market (no transition for vigilance-relevant devices)."
    ],
    labelingRequirements: [
      {
        area: "Swiss Authorized Representative (CH-REP)",
        obligation:
          "Name and registered address of the CH-REP must appear on the label (for MDR/IVDR devices; legacy directive devices may use accompanying documents per Swissmedic guidance).",
        reference: "MedDO Art. 51 / IvDO Art. 44"
      },
      {
        area: "Swiss Importer identification",
        obligation:
          "Name, registered trade name, and address of the Swiss importer on the device, packaging, or an accompanying document without obscuring manufacturer information.",
        reference: "MedDO Art. 53 / IvDO Art. 46"
      },
      {
        area: "EU MDR/IVDR Annex I alignment",
        obligation:
          "All GSPR Chapter III label and IFU items (intended purpose, lot/serial number, expiry date, sterile barrier details, CE mark) apply via direct reference to EU MDR/IVDR Annex I.",
        reference: "MedDO Art. 16 / IvDO Art. 15"
      },
      {
        area: "Trilingual product information",
        obligation:
          "Product information (label and IFU) must be supplied in German, French, and Italian unless eligible for the healthcare-professional language exception.",
        reference: "MedDO Art. 16(2)–(3)"
      },
      {
        area: "Conformity mark recognition",
        obligation:
          "Switzerland unilaterally recognizes valid EU CE marking (with Notified Body ID where required) for devices meeting MedDO/IvDO requirements.",
        reference: "MedDO Art. 13 & Annex 5"
      }
    ],
    udiDetails: {
      summary:
        "Switzerland adopts EU MDR/IVDR UDI carrier rules on labels and packaging while maintaining its own national registration repository in swissdamed.",
      issuingAgencies: "GS1, HIBCC, ICCBBA, IFA (EU-designated entities recognized)",
      database: "swissdamed (Swissmedic Medical Devices Database)",
      directMarking:
        "Follows EU MDR Article 27(4) direct marking obligations for reusable medical devices.",
      keyDeadlines:
        "swissdamed UDI/Devices registration became mandatory July 1, 2026, with the transition window for existing Swiss-market devices ending December 31, 2026."
    },
    languageAndEifuDetails: {
      summary:
        "Switzerland requires all three official federal languages (German, French, and Italian) for general-use product information, with a practical exception for devices supplied exclusively to healthcare professionals.",
      languageRules: [
        "German, French, and Italian are mandatory for all lay-use, OTC, and home-care devices.",
        "For devices supplied exclusively to healthcare professionals, product information may be provided in fewer than three official languages or in English, provided the user possesses the necessary professional and linguistic qualifications and agrees (MedDO Art. 16(3)).",
        "Safety-critical warnings must remain unambiguously understandable to the intended Swiss user."
      ],
      eifuPolicy: [
        "MedDO incorporates EU eIFU Regulation (EU) 2021/2226 as amended by (EU) 2025/1234 for eligible professional-use devices.",
        "Manufacturers must provide paper copies free of charge on request and maintain uninterrupted web access."
      ],
      regionalNotes: [
        "Because Switzerland and Liechtenstein form a customs union, devices compliant with MedDO/IvDO (or EEA rules for Liechtenstein) follow specific bilateral customs-treaty provisions."
      ]
    },
    officialSources: [
      {
        label: "Fedlex — Medical Devices Ordinance (MedDO, SR 812.213)",
        url: "https://www.fedlex.admin.ch/eli/cc/2020/552/en"
      },
      {
        label: "Fedlex — In Vitro Diagnostic Ordinance (IvDO, SR 812.219)",
        url: "https://www.fedlex.admin.ch/eli/cc/2022/291/en"
      },
      {
        label: "Swissmedic — Medical Devices & swissdamed Information",
        url: "https://www.swissmedic.ch/swissmedic/en/home/medical-devices.html"
      }
    ],
    relatedSlugs: [
      "european-union-mdr-ivdr",
      "united-kingdom-mhra-uk-mdr",
      "iso-15223-1",
      "iso-20417"
    ]
  },
  {
    slug: "canada-health-canada-mdr",
    title: "Canada Medical Devices Regulations (SOR/98-282)",
    code: "SOR/98-282, Sections 21–23",
    jurisdiction: "Canada",
    countryCode: "CA",
    region: "North America",
    type: "country-regulation",
    authority: "Health Canada (Medical Devices Directorate)",
    authorityShort: "Health Canada",
    statusBadge: "In force",
    statusTone: "released",
    lastVerified: "2026",
    summary:
      "Canadian bilingual labeling and IFU rules under SOR/98-282 Sections 21–23, MDSAP QMS alignment, professional eIFU policy, and non-mandatory UDI status.",
    udiStatusShort: "Not yet mandatory",
    udiDetailShort: "No operational Canadian UDI database yet",
    udiTone: "deferred",
    languageShort: "English & French",
    languageDetail: "Both required for public; EN or FR for pro-use",
    eifuShort: "Allowed (Pro-use)",
    eifuDetail: "Devices not sold to general public",
    overview: [
      "Medical devices and IVDs sold in Canada are governed by the Food and Drugs Act and the Medical Devices Regulations (SOR/98-282). Sections 21 through 23 establish mandatory labeling content, legibility, placement, and official language obligations for Class I–IV medical devices.",
      "For Class II, III, and IV devices, manufacturers must hold a valid Medical Device Licence (MDL) backed by an ISO 13485 certificate issued under the Medical Device Single Audit Program (MDSAP). Labeling submitted during MDL review must match commercial packaging and instructions for use.",
      "Unlike the United States and European Union, Canada does not yet enforce a standalone mandatory Canadian UDI database or UDI carrier mandate, though U.S./EU UDI barcodes are widely accepted on Canadian packaging when compliant with SOR/98-282."
    ],
    labelingRequirements: [
      {
        area: "Device name & identifier",
        obligation:
          "Name of the device and device identifier (catalogue/model number), including identifiers for any device that is part of a system, test kit, group, or family.",
        reference: "SOR/98-282 § 21(1)(a), (c)"
      },
      {
        area: "Manufacturer identification",
        obligation:
          "Name and address of the legal manufacturer clearly expressed on the outer label (no Canadian importer address required on the label itself, though importers hold MDEL obligations).",
        reference: "SOR/98-282 § 21(1)(b)"
      },
      {
        area: "Control number & contents",
        obligation:
          "Control number (lot, batch, or serial number) for Class III and IV devices (and recommended across all classes), plus net contents expressed in weight, volume, or count.",
        reference: "SOR/98-282 § 21(1)(d)–(e)"
      },
      {
        area: "Sterility & expiry date",
        obligation:
          "Word 'Sterile' if intended to be sold in a sterile condition, and the expiration date determined by the manufacturer based on the component with the shortest projected useful life.",
        reference: "SOR/98-282 § 21(1)(f)–(g)"
      },
      {
        area: "Intended use & directions",
        obligation:
          "Medical conditions, purposes, and uses for which the device is manufactured, sold, or represented, plus directions for safe and effective use and special storage conditions.",
        reference: "SOR/98-282 § 21(1)(h)–(j)"
      },
      {
        area: "Display visibility",
        obligation:
          "Required label information must appear on the outside of the package containing the device, or on the device itself when not packaged, in a legible and permanent manner.",
        reference: "SOR/98-282 §§ 21(2), 22"
      }
    ],
    udiDetails: {
      summary:
        "Health Canada has consulted on an IMDRF-aligned UDI framework, but as of 2026 there is no mandatory operational Canadian UDI database or statutory UDI carrier deadline.",
      issuingAgencies: "GS1, HIBCC, ICCBBA (accepted voluntarily on labels)",
      database: "No mandatory Canadian UDI database yet (MDALL lists active licences)",
      directMarking:
        "No standalone Canadian UDI direct marking mandate; existing U.S./EU UDI marks are accepted.",
      keyDeadlines:
        "Monitor Health Canada Forward Regulatory Plan for future UDI rulemaking; MDSAP certification remains mandatory for Class II–IV licences."
    },
    languageAndEifuDetails: {
      summary:
        "Section 23 of SOR/98-282 sets distinct official-language obligations depending on whether a device is sold to the general public or exclusively to healthcare professionals.",
      languageRules: [
        "Under SOR/98-282 § 23(3), devices sold to the general public (including OTC and home-use devices) must provide directions for use and specified label items (§ 21(1)(a) and (e)–(j)) in both English and French.",
        "Devices not sold to the general public may be labeled in either English or French at the time of sale, provided the directions for use are made available in the other official language promptly upon purchaser request.",
        "Devices sold in Quebec are additionally subject to the Charter of the French Language (Bill 96), which mandates prominent French labeling for consumer and retail-distributed goods."
      ],
      eifuPolicy: [
        "Health Canada permits electronic instructions for use (eIFU) for medical devices not sold to the general public, provided the eIFU is identical to the paper version reviewed for licensing, easily accessible, and a paper copy is provided free of charge upon request.",
        "The outer label or package insert should direct users on how to access the eIFU and request paper copies."
      ],
      regionalNotes: [
        "Health Canada recognizes ISO 15223-1 symbols on medical device labels when explained or widely understood by intended users.",
        "Note that the Health Canada Medical Device Licence (MDL) number is not required to be printed on the label."
      ]
    },
    officialSources: [
      {
        label: "Justice Laws Website — Medical Devices Regulations (SOR/98-282)",
        url: "https://laws-lois.justice.gc.ca/eng/regulations/sor-98-282/"
      },
      {
        label: "Health Canada — Guidance for the Labelling of Medical Devices",
        url: "https://www.canada.ca/en/health-canada/services/drugs-health-products/medical-devices/application-information/guidance-documents/guidance-document-guidance-labelling-medical-devices-sections-21-23.html"
      },
      {
        label: "Health Canada — Medical Devices Active Licence Listing (MDALL)",
        url: "https://health-products.canada.ca/mdall-limh/"
      }
    ],
    relatedSlugs: [
      "united-states-fda-labeling",
      "mdsap",
      "iso-13485",
      "iso-15223-1"
    ]
  },
  {
    slug: "australia-tga-essential-principles",
    title: "Australia Therapeutic Goods Regulations — Essential Principle 13",
    code: "TG (Medical Devices) Regs 2002, EP 13",
    jurisdiction: "Australia",
    countryCode: "AU",
    region: "Asia-Pacific",
    type: "country-regulation",
    authority: "Therapeutic Goods Administration (TGA)",
    authorityShort: "TGA",
    statusBadge: "AusUDID Active",
    statusTone: "review",
    lastVerified: "2026",
    summary:
      "Essential Principle 13 labeling and patient implant cards, mandatory Australian Sponsor details, and phased AusUDID UDI compliance active since July 1, 2026 for Class III and IIb devices.",
    udiStatusShort: "Phased (III/IIb live)",
    udiDetailShort: "Class III/IIb live Jul 2026; IIa 2027; Is & IVDs 2028–29",
    udiTone: "phased",
    languageShort: "English",
    languageDetail: "Mandatory for all labels, IFUs & implant cards",
    eifuShort: "Permitted (Pro-use)",
    eifuDetail: "EP 13.2 & TGA eIFU guidance",
    overview: [
      "Medical devices and IVDs supplied in Australia must be included in the Australian Register of Therapeutic Goods (ARTG) and comply with the Essential Principles in Schedule 1 of the Therapeutic Goods (Medical Devices) Regulations 2002. Essential Principle 13 (EP 13) governs information provided with a medical device, including labels, instructions for use, and patient implant cards/leaflets.",
      "Under Regulation 10.2, the Australian Sponsor's name and address must be supplied with every device in a way that allows users to identify the local sponsor—either directly on the label, on outer packaging, or in accompanying documentation if the device is too small.",
      "Australia's mandatory Unique Device Identification system (AusUDID) entered phased statutory enforcement on July 1, 2026 for high-risk Class III and Class IIb medical devices, expanding sequentially through 2029 to Class IIa, Class Is (sterile), and eligible IVD classes (standard Class I and Class Im devices are exempt)."
    ],
    labelingRequirements: [
      {
        area: "Australian Sponsor identification",
        obligation:
          "Name and address of the Australian Sponsor must accompany the device in a manner readily identifiable to the user (on device, packaging, or accompanying leaflet).",
        reference: "TG (MD) Regs 2002 Reg. 10.2"
      },
      {
        area: "Manufacturer & device details",
        obligation:
          "Manufacturer's name/trading name and address, device identification, batch/lot/serial number, sterile status, single-use statement, and expiry date where applicable.",
        reference: "Schedule 1, EP 13.3"
      },
      {
        area: "Instructions for use (IFU)",
        obligation:
          "Intended purpose, performance specifications, warnings, contraindications, reprocessing instructions, and compatibility details; paper IFU required unless exempt for Class I/IIa safe use without IFU or eligible for eIFU.",
        reference: "Schedule 1, EP 13.4"
      },
      {
        area: "Patient Implant Cards & Leaflets",
        obligation:
          "Mandatory Patient Information Leaflets (PIL) and Patient Implant Cards (PIC) for implantable devices, including device name, model, UDI/lot, manufacturer, and sponsor details.",
        reference: "Schedule 1, EP 13A"
      },
      {
        area: "Software & SaMD identification",
        obligation:
          "Electronic display of current software version and build identifier for Software as a Medical Device (SaMD) and programmable medical devices.",
        reference: "Schedule 1, EP 13B"
      }
    ],
    udiDetails: {
      summary:
        "TGA enforces mandatory UDI labeling and AusUDID database submission on a staggered risk-based schedule that began July 1, 2026, accepting UDI carriers issued by globally recognized agencies.",
      issuingAgencies: "GS1, HIBCC, ICCBBA (TGA-recognized issuing agencies)",
      database: "AusUDID (Australian Unique Device Identification Database)",
      directMarking:
        "Required for reusable devices reprocessed between uses under separate, later TGA schedules (full direct-marking compliance by June 30, 2030).",
      keyDeadlines:
        "Class III & Class IIb: July 1, 2026 (in force) · Class IIa: July 1, 2027 · Class Is & IVD Class 4–3: July 1, 2028 · IVD Class 2 & Class 1 IVD instruments/software: July 1, 2029 (general Class I and Class Im exempt)."
    },
    languageAndEifuDetails: {
      summary:
        "All Essential Principle 13 label content, instructions for use, and patient implant materials must be provided in clear, legible English.",
      languageRules: [
        "English is mandatory for all labels, packaging, IFUs, Patient Information Leaflets, and Patient Implant Cards.",
        "Internationally recognized symbols (such as ISO 15223-1) are accepted under EP 13.1(3) provided their meaning is clear or explained in the accompanying documentation."
      ],
      eifuPolicy: [
        "TGA permits eIFUs for devices intended exclusively for professional users where supplying electronic instructions is appropriate for the user and setting.",
        "Paper copies must be supplied without extra charge upon request, and the label must indicate how to obtain the eIFU."
      ],
      regionalNotes: [
        "The ARTG entry number is not mandatory on the label, though Sponsor contact details are strictly audited by TGA.",
        "TGA accepts EU MDR and FDA UDI labels directly where they satisfy AusUDID data submission and EP 13 Sponsor requirements."
      ]
    },
    officialSources: [
      {
        label: "Federal Register of Legislation — TG (Medical Devices) Regulations 2002",
        url: "https://www.legislation.gov.au/F2002B00237/latest/text"
      },
      {
        label: "TGA — Unique Device Identification (UDI) Hub & AusUDID",
        url: "https://www.tga.gov.au/how-we-regulate/manufacturing/medical-devices/unique-device-identification-udi-hub"
      },
      {
        label: "TGA — Essential Principles Checklist & Labeling Guidance",
        url: "https://www.tga.gov.au/resources/resource/guidance/essential-principles-checklist"
      }
    ],
    relatedSlugs: [
      "mdsap",
      "singapore-hsa-gn-23-gn-36",
      "iso-15223-1",
      "gs1-general-specifications"
    ]
  },
  {
    slug: "japan-pmda-pmd-act",
    title: "Japan PMD Act & MHLW Ordinance 169",
    code: "PMD Act & MHLW Ordinance 169",
    jurisdiction: "Japan",
    countryCode: "JP",
    region: "Asia-Pacific",
    type: "country-regulation",
    authority: "Ministry of Health, Labour and Welfare (MHLW) / PMDA",
    authorityShort: "MHLW / PMDA",
    statusBadge: "In force",
    statusTone: "released",
    lastVerified: "2026",
    summary:
      "Japanese statutory package labeling, Marketing Authorization Holder (MAH) details, mandatory digital e-IFU via PMDA portal since 2021, and mandatory GS1 UDI barcodes registered in KikiDB.",
    udiStatusShort: "Mandatory (KikiDB)",
    udiDetailShort: "GS1 barcodes & KikiDB mandatory since Dec 2022",
    udiTone: "mandatory",
    languageShort: "Japanese",
    languageDetail: "Mandatory on statutory label & PMDA e-IFU",
    eifuShort: "Mandatory (Pro-use)",
    eifuDetail: "PMDA portal e-IFU required since Aug 2021",
    overview: [
      "Medical devices and IVDs in Japan are regulated under the Pharmaceuticals and Medical Devices Act (PMD Act) and its Enforcement Regulations, administered by MHLW and reviewed by the Pharmaceuticals and Medical Devices Agency (PMDA). Quality management and labeling release controls follow MHLW Ministerial Ordinance No. 169 (harmonized with ISO 13485:2016).",
      "Japan pioneered a mandatory electronic package insert (e-IFU) regime in August 2021: professional-use medical devices are no longer supplied with paper package inserts by default. Instead, the Marketing Authorization Holder (MAH) must publish structured XML/PDF package inserts on the PMDA portal and print a scannable GS1 barcode on the outer container linking directly to the current e-IFU.",
      "Mandatory GS1-based UDI barcoding on device containers and registration in Japan's medical device barcode database (KikiDB / MEDIS-DC) have been legally enforced since December 1, 2022."
    ],
    labelingRequirements: [
      {
        area: "Marketing Authorization Holder (MAH)",
        obligation:
          "Japanese name and address of the licensed local MAH (Seizo Hanbai Gyosha) must appear prominently on the statutory Japanese label (Hotei Hyoji).",
        reference: "PMD Act Art. 63"
      },
      {
        area: "Product name & approval/certification number",
        obligation:
          "Registered brand name (Hanbai-mei), Japanese generic name (Ippanteki Meisho), device classification (Class I–IV), and Shonin/Ninsho/Todokede approval number.",
        reference: "PMD Act Art. 63 & Enforcement Regs Art. 222"
      },
      {
        area: "Lot/serial number & expiry date",
        obligation:
          "Manufacturing number or manufacturing code (lot/serial), and expiration date for devices designated by MHLW or subject to shelf-life stability limits.",
        reference: "PMD Act Art. 63(1)(3)–(4)"
      },
      {
        area: "UDI barcode & e-IFU access",
        obligation:
          "Mandatory standardized barcode (predominantly GS1-128 or GS1 DataMatrix) printed on the immediate or outer sales container enabling healthcare staff to scan and retrieve the latest PMDA e-IFU.",
        reference: "PMD Act Art. 68-2-5 (barcoding) & Art. 63-2 / 68-2-3 (e-IFU)"
      },
      {
        area: "Single-use & controlled device designations",
        obligation:
          "Mandatory Japanese statements indicating 'Single-use prohibited from reuse' (Saishiyo Kinshi) where applicable, plus Specially Controlled / Controlled / General classification text.",
        reference: "PMD Act Enforcement Regs Art. 222–224"
      }
    ],
    udiDetails: {
      summary:
        "Japan mandates standardized UDI barcodes (predominantly GS1-128 or GS1 DataMatrix) on containers and packaging under amended PMD Act Article 68-2-5, paired with registration in MEDIS-DC / KikiDB and PMDA e-IFU submission under Articles 63-2 and 68-2-3.",
      issuingAgencies: "GS1 Japan (predominant; HIBCC & ICCBBA also accepted for UDI/KikiDB)",
      database: "MEDIS-DC Medical Device Database (KikiDB) & PMDA e-IFU Portal",
      directMarking:
        "Required for designated reusable surgical instruments and specified implantable/reprocessed devices per MHLW notifications.",
      keyDeadlines:
        "Mandatory PMDA e-IFU took effect August 1, 2021; mandatory statutory UDI barcoding and database registration took effect December 1, 2022."
    },
    languageAndEifuDetails: {
      summary:
        "Japanese is mandatory for all statutory outer labels and PMDA package inserts. Over-labeling in Japan is typically executed by a licensed local manufacturing site prior to market release.",
      languageRules: [
        "All required statutory label (Hotei Hyoji) elements and package inserts must be written in Japanese.",
        "Foreign-language text on global cartons is permitted alongside the Japanese statutory sticker, provided it does not contradict the approved Japanese Shonin/Ninsho dossier."
      ],
      eifuPolicy: [
        "For professional-use medical devices, publishing the e-IFU on the PMDA database and providing GS1 barcode access is mandatory—paper package inserts are omitted unless requested by the institution.",
        "Consumer and home-use devices (such as home blood pressure monitors and contact lenses) still require physical Japanese paper inserts inside the package."
      ],
      regionalNotes: [
        "Labeling inspection and final market release in Japan must be controlled under the MAH's QMS (MHLW Ordinance 169) and licensed packaging/labeling/storage facility registration."
      ]
    },
    officialSources: [
      {
        label: "PMDA — Medical Devices Regulatory Information (English)",
        url: "https://www.pmda.go.jp/english/review-services/regulatory-info/0002.html"
      },
      {
        label: "PMDA — Electronic Package Inserts (e-IFU) Portal",
        url: "https://www.pmda.go.jp/PmdaSearch/kikiSearch/"
      },
      {
        label: "MHLW — Pharmaceuticals and Medical Devices Act Overview",
        url: "https://www.mhlw.go.jp/english/"
      }
    ],
    relatedSlugs: [
      "mdsap",
      "gs1-general-specifications",
      "iso-13485",
      "south-korea-mfds-medical-device-act"
    ]
  },
  {
    slug: "china-nmpa-order-6-739",
    title: "China NMPA Order 739 & CFDA Order 6",
    code: "State Council Order 739 & CFDA Order 6",
    jurisdiction: "China",
    countryCode: "CN",
    region: "Asia-Pacific",
    type: "country-regulation",
    authority: "National Medical Products Administration (NMPA)",
    authorityShort: "NMPA",
    statusBadge: "UDID Phase-In 2027–2029",
    statusTone: "review",
    lastVerified: "2026",
    summary:
      "Mandatory Simplified Chinese labeling strictly aligned to approved Product Technical Requirements (PTR), China Agent details, and NMPA UDID expansion to Class II and Class I devices.",
    udiStatusShort: "Phased (Class III & Batch 3 live)",
    udiDetailShort: "Class III & Batch 3 Class II live; remaining Class II Jun 2027",
    udiTone: "phased",
    languageShort: "Simplified Chinese",
    languageDetail: "Mandatory on all labels & IFUs",
    eifuShort: "Restricted / Paper req.",
    eifuDetail: "Physical Simplified Chinese IFU required",
    overview: [
      "China regulates medical device registration, manufacturing, and labeling under State Council Order No. 739 (Regulations on the Supervision and Administration of Medical Devices) and CFDA Order No. 6 (Provisions on the Administration of Instructions for Use and Labels of Medical Devices), enforced by the National Medical Products Administration (NMPA).",
      "NMPA enforces strict literal alignment between commercial Simplified Chinese labels/IFUs and the approved Registration Certificate, Product Technical Requirements (PTR), and registered IFU dossier. Any deviation in model naming, intended use, or technical specifications can trigger customs holds or administrative penalties.",
      "China's national Unique Device Identification Database (NMPA UDID) is already mandatory for all Class III medical devices and Batch 3 select Class II categories (from June 1, 2024 under Announcement 2023 No. 22), with NMPA Announcements 2026 No. 15 and No. 21 finalizing production-date compliance for all remaining Class II devices and Class I IVDs on June 1, 2027, and remaining Class I devices on June 1, 2029."
    ],
    labelingRequirements: [
      {
        area: "Registration / filing certificate & PTR numbers",
        obligation:
          "NMPA Medical Device Registration Certificate number (Class II/III) or Filing Certificate number (Class I) and the approved Product Technical Requirement (PTR) number must appear on the Chinese label and IFU.",
        reference: "CFDA Order 6 Art. 10 & Art. 13"
      },
      {
        area: "Registrant & China Agent details",
        obligation:
          "Name, address, and contact information of the foreign Registrant/Manufacturer, manufacturing site address, and the designated China Legal Agent (after-sales service institution).",
        reference: "Order 739 Art. 39 / CFDA Order 6 Art. 10"
      },
      {
        area: "Product name, model & specifications",
        obligation:
          "Generic Chinese product name, exact model/specification codes matching the registration certificate, production date, expiry date or service life, and lot/serial number.",
        reference: "CFDA Order 6 Art. 13"
      },
      {
        area: "Mandatory Simplified Chinese IFU",
        obligation:
          "Detailed Chinese instructions for use covering product structure/composition, performance indicators, scope of application, contraindications, warnings, storage, and maintenance.",
        reference: "CFDA Order 6 Art. 10–12"
      },
      {
        area: "Symbol explanations",
        obligation:
          "All graphical symbols and abbreviations printed on the label must comply with applicable standards and be explained in Simplified Chinese inside the IFU; symbols cannot replace mandatory text unless explicitly permitted.",
        reference: "CFDA Order 6 Art. 6 & Art. 10"
      }
    ],
    udiDetails: {
      summary:
        "NMPA mandates UDI assignment, AIDC/HRI barcoding on sales units, and upload to the NMPA UDID platform prior to registration renewal or market release under phased national announcements.",
      issuingAgencies:
        "GS1 China, ZIIOT (MA code), AliHealth (NMPA-designated issuing agencies)",
      database: "NMPA UDID (China Medical Device UDI Database)",
      directMarking:
        "Required for specified reusable devices and certain high-value implantables per NMPA UDI implementation guidelines.",
      keyDeadlines:
        "Class III (2021–2022) & Batch 3 select Class II (June 1, 2024, Announcement 2023 No. 22): mandatory · Remaining Class II & Class I IVD: June 1, 2027 · Remaining Class I devices: June 1, 2029 (NMPA Announcement 2026 No. 21; exemptions per No. 15)."
    },
    languageAndEifuDetails: {
      summary:
        "Simplified Chinese is strictly mandatory on all medical device labels and instructions for use entering mainland China; customs inspection checks Chinese labeling before clearance.",
      languageRules: [
        "All label and IFU text must be in Simplified Chinese complying with national standard character rules.",
        "Foreign languages may appear additionally, but the Simplified Chinese text always prevails and must not be smaller or less prominent than foreign text.",
        "No promotional claims, unapproved indications, or absolute effectiveness statements are permitted (CFDA Order 6 Art. 14)."
      ],
      eifuPolicy: [
        "Physical Simplified Chinese paper IFUs remain mandatory inside the package for general commercial distribution.",
        "Digital IFU pilots exist for limited software or hospital-equipment categories, but electronic copies currently supplement rather than replace paper IFUs nationwide."
      ],
      regionalNotes: [
        "Imported devices must bear their Simplified Chinese label and include the Chinese IFU prior to customs clearance into mainland China.",
        "Hong Kong, Macau, and Taiwan operate separate regulatory regimes outside NMPA mainland rules."
      ]
    },
    officialSources: [
      {
        label: "NMPA — English Regulatory Portal (Medical Devices)",
        url: "https://english.nmpa.gov.cn/medicaldevices.html"
      },
      {
        label: "NMPA — China UDI Database (UDID) Portal",
        url: "https://udi.nmpa.gov.cn/"
      }
    ],
    relatedSlugs: [
      "japan-pmda-pmd-act",
      "south-korea-mfds-medical-device-act",
      "gs1-general-specifications",
      "iso-15223-1"
    ]
  },
  {
    slug: "brazil-anvisa-rdc-751-830",
    title: "Brazil ANVISA RDC 751/2022, RDC 830/2023 & RDC 591/2021",
    code: "RDC 751/2022, RDC 830/2023 & RDC 591/2021 (amd. 884/2024)",
    jurisdiction: "Brazil",
    countryCode: "BR",
    region: "Latin America",
    type: "country-regulation",
    authority: "Agência Nacional de Vigilância Sanitária (ANVISA)",
    authorityShort: "ANVISA",
    statusBadge: "In force",
    statusTone: "released",
    lastVerified: "2026",
    summary:
      "Portuguese medical device and IVD labeling rules under RDC 751/2022 and RDC 830/2023, Brazilian Registration Holder (BRH) labeling, pro-use eIFU, and SIUD UDI implementation.",
    udiStatusShort: "Phased (SIUD)",
    udiDetailShort: "RDC 591/2021 & RDC 884/2024 carriers; IN 426/2026 SIUD",
    udiTone: "phased",
    languageShort: "Portuguese",
    languageDetail: "Brazilian Portuguese mandatory",
    eifuShort: "Pro-use only",
    eifuDetail: "RDC 751/2022 Art. 50–52",
    overview: [
      "Brazil regulates general medical device classification, notification/registration, labeling, and instructions for use under ANVISA Resolution RDC 751/2022 (aligning closely with EU MDR risk classification), while in vitro diagnostic devices are governed by RDC 830/2023.",
      "Every imported medical device must be represented by an ANVISA-licensed Brazilian Registration Holder (BRH / Detentor da Notificação ou Registro). The Portuguese label must display the BRH's legal name, CNPJ tax ID, Technical Manager (Responsável Técnico) name and professional council registration, and the ANVISA registration/notification number.",
      "Under RDC 591/2021 (as amended by RDC 884/2024) and Normative Instruction IN 426/2026 governing ANVISA's SIUD (Sistema de Identificação Única de Dispositivos Médicos), UDI carrier compliance is phased across Classes IV through I, with SIUD portal submissions operating on a separate statutory schedule."
    ],
    labelingRequirements: [
      {
        area: "Brazilian Registration Holder (BRH) & Technical Manager",
        obligation:
          "Corporate name, address, and CNPJ of the BRH, name and registration number of the Technical Manager (Responsável Técnico), and ANVISA registration or notification number.",
        reference: "RDC 751/2022 Art. 47 / RDC 830/2023"
      },
      {
        area: "Manufacturer & device identification",
        obligation:
          "Legal manufacturer name and address, commercial name, model/catalogue code, lot or serial number, date of manufacture, and expiration date (or indeterminate shelf-life indication).",
        reference: "RDC 751/2022 Art. 47"
      },
      {
        area: "Sterility & single-use statements",
        obligation:
          "Explicit Portuguese indications of sterile status, sterilization method, and mandatory single-use prohibition ('Fabricante recomenda uso único' / 'Proibido reprocessar' where applicable).",
        reference: "RDC 751/2022 Art. 47"
      },
      {
        area: "Electrical certification (INMETRO)",
        obligation:
          "Medical electrical equipment within INMETRO scope must display the INMETRO conformity mark alongside ANVISA labeling requirements.",
        reference: "ANVISA RDC 549/2021 & INMETRO Ordinances"
      },
      {
        area: "Implant traceability labels",
        obligation:
          "High-risk implantable devices must include adhesive traceability stickers (etiquetas de rastreabilidade) for patient medical records, hospital records, and the patient card.",
        reference: "RDC 751/2022 & RDC 591/2021"
      }
    ],
    udiDetails: {
      summary:
        "ANVISA RDC 591/2021 (as amended by RDC 884/2024) mandates IMDRF-aligned UDI carriers (AIDC + HRI) on labels, while Normative Instruction IN 426/2026 governs phased data transmission to Brazil's SIUD database.",
      issuingAgencies: "GS1, HIBCC, ICCBBA (ANVISA-recognized issuing agencies)",
      database: "SIUD (Sistema de Identificação Única de Dispositivos Médicos)",
      directMarking:
        "Required for reusable devices subject to reprocessing, phased two years after the corresponding class's UDI label deadline under RDC 591/2021 (as amended by RDC 884/2024).",
      keyDeadlines:
        "UDI label carriers (RDC 591/2021 amd. RDC 884/2024): Class IV Jul 10, 2025 · Class III Jan 10, 2026 · Class II Jan 10, 2027 · Class I Jan 10, 2028. SIUD data submission (IN 426/2026): voluntary from Mar 1, 2026; mandatory Sept 1, 2029 (IV), Mar 1, 2030 (III), Mar 1, 2031 (II), and Mar 1, 2032 (I)."
    },
    languageAndEifuDetails: {
      summary:
        "Brazilian Portuguese is mandatory for all labels and instructions for use placed on the Brazilian market.",
      languageRules: [
        "All mandatory label information and instructions for use must be written in Brazilian Portuguese.",
        "Recognized symbols (such as ISO 15223-1) may be used on labels provided they are defined in the Portuguese IFU.",
        "BRH details must appear exclusively for the authorized registration holder; non-BRH distributor labels may not obscure statutory information."
      ],
      eifuPolicy: [
        "RDC 751/2022 permits non-printed (electronic) IFUs exclusively for devices intended for professional use, provided the label states how to obtain the eIFU, lists the exact URL and IFU revision, and guarantees a free paper copy on request.",
        "Devices intended for lay users or home use require printed Portuguese instructions inside the package."
      ],
      regionalNotes: [
        "Brazil participates in the Medical Device Single Audit Program (MDSAP), which ANVISA accepts in lieu of routine foreign BGMP inspections."
      ]
    },
    officialSources: [
      {
        label: "ANVISA — Medical Devices Regulatory Portal (Gov.br)",
        url: "https://www.gov.br/anvisa/pt-br/assuntos/produtosparasaude"
      },
      {
        label: "ANVISA — Resolution RDC 751/2022 (Official Text)",
        url: "https://antigo.anvisa.gov.br/documents/10181/6501889/RDC_751_2022_.pdf"
      },
      {
        label: "ANVISA — UDI & SIUD Information",
        url: "https://www.gov.br/anvisa/pt-br/assuntos/produtosparasaude/udi"
      }
    ],
    relatedSlugs: [
      "mdsap",
      "mexico-cofepris-nom-137",
      "iso-15223-1",
      "gs1-general-specifications"
    ]
  },
  {
    slug: "india-cdsco-mdr-2017",
    title: "India Medical Devices Rules, 2017 (Rule 44 & Rule 46)",
    code: "India MDR 2017 (G.S.R. 78(E))",
    jurisdiction: "India",
    countryCode: "IN",
    region: "Asia-Pacific",
    type: "country-regulation",
    authority: "Central Drugs Standard Control Organization (CDSCO)",
    authorityShort: "CDSCO",
    statusBadge: "Rule 46 UDI Deferred",
    statusTone: "review",
    lastVerified: "2026",
    summary:
      "Strict Rule 44 labeling requirements on MD-14/MD-15 import licenses, permitted post-landing bonded warehouse stickering, English-language mandate, and indefinitely deferred Rule 46 UDI.",
    udiStatusShort: "Indefinitely Deferred",
    udiDetailShort: "Rule 46 deferred via G.S.R. 918(E)",
    udiTone: "deferred",
    languageShort: "English",
    languageDetail: "Mandatory on shelf pack & outer carton",
    eifuShort: "Permitted (G.S.R. 30(E))",
    eifuDetail: "MDR 2017 amended by G.S.R. 30(E) (2019)",
    overview: [
      "Medical devices and in vitro diagnostics in India are governed by the Medical Devices Rules, 2017 (notified under the Drugs and Cosmetics Act, 1940) and enforced by the Central Drugs Standard Control Organization (CDSCO). All risk classes (Class A through Class D) now require licensing or registration through the SUGAM portal.",
      "Rule 44 specifies detailed mandatory label particulars that are strictly verified during MD-14/MD-15 import license evaluation and at Indian ports of entry. Under Rule 44 and CDSCO provisions, importers may apply India-specific statutory stickers (such as import license number, importer details, and Maximum Retail Price under Legal Metrology Rules) in a customs-bonded warehouse after landing, before release for retail sale.",
      "Although Rule 46 originally envisioned a mandatory Indian UDI framework from January 2022, the Ministry of Health and Family Welfare issued G.S.R. 918(E) deferring Rule 46 indefinitely until a future notification specifies implementation dates."
    ],
    labelingRequirements: [
      {
        area: "Device name & details",
        obligation:
          "Name of the medical device, details necessary for user identification, net quantity (weight, volume, or units), and intended use/purpose where not self-evident.",
        reference: "India MDR 2017 Rule 44(a), (b), (d)"
      },
      {
        area: "Manufacturer & Importer details",
        obligation:
          "Name and address of the legal manufacturer and manufacturing site; for imported devices, name and address of the Indian importer and the CDSCO Import License number (Form MD-15).",
        reference: "India MDR 2017 Rule 44(c), (n)"
      },
      {
        area: "Dates & batch/lot traceability",
        obligation:
          "Month and year of manufacture, month and year of expiry (for devices with limited shelf life), and batch/lot or serial number.",
        reference: "India MDR 2017 Rule 44(e), (g)"
      },
      {
        area: "Sterility, warnings & single-use",
        obligation:
          "Clear statement of sterile state, sterilization method, single-use status, special storage/handling conditions, and any precautions or warnings.",
        reference: "India MDR 2017 Rule 44(h)–(k)"
      },
      {
        area: "Legal Metrology (MRP) sticker",
        obligation:
          "Packaged devices sold at retail must also satisfy Legal Metrology (Packaged Commodities) Rules, including Maximum Retail Price (MRP inclusive of taxes) and local consumer care contact details.",
        reference: "Legal Metrology (Packaged Commodities) Rules"
      }
    ],
    udiDetails: {
      summary:
        "Rule 46 of India MDR 2017 (which required UDI bearing Device Identifier and Production Identifier) was deferred indefinitely by G.S.R. 918(E) and has no active mandatory enforcement date in 2026.",
      issuingAgencies: "Not yet formally designated under Rule 46 (GS1/HIBCC accepted on global packs)",
      database: "No operational Indian UDI database (licensing managed via CDSCO SUGAM)",
      directMarking: "Deferred alongside Rule 46.",
      keyDeadlines:
        "Rule 46 UDI remains deferred indefinitely; Rule 44 labeling and MD-15 import license numbers are actively enforced for all Class A–D devices."
    },
    languageAndEifuDetails: {
      summary:
        "English is the mandatory regulatory language for medical device labels, cartons, and instructions for use submitted to CDSCO and sold across India.",
      languageRules: [
        "All Rule 44 mandatory particulars must appear in English.",
        "Stickering of India-specific particulars (Importer name/address, MD-15 license number, and MRP) is permitted in a bonded warehouse or approved premises prior to market distribution, provided original manufacturer data is not obscured."
      ],
      eifuPolicy: [
        "G.S.R. 30(E) (January 15, 2019) amended Rules 3 and 59 and the Fourth and Seventh Schedules of India MDR 2017 to permit electronic instructions for use (e-IFU) for eligible devices subject to the amended schedule conditions; paper IFUs remain required where e-IFU conditions are not met."
      ],
      regionalNotes: [
        "Rule 7 establishes a standards hierarchy prioritizing Bureau of Indian Standards (BIS) first, followed by ISO/IEC standards where no BIS standard exists."
      ]
    },
    officialSources: [
      {
        label: "CDSCO — Medical Devices Portal & Rules 2017",
        url: "https://cdsco.gov.in/opencms/opencms/en/Medical-Device-Diagnostics/Medical-Device-Diagnostics/"
      },
      {
        label: "CDSCO — SUGAM Online Licensing System",
        url: "https://cdscomdonline.gov.in/"
      }
    ],
    relatedSlugs: [
      "singapore-hsa-gn-23-gn-36",
      "australia-tga-essential-principles",
      "iso-13485",
      "iso-15223-1"
    ]
  },
  {
    slug: "south-korea-mfds-medical-device-act",
    title: "South Korea Medical Device Act & MFDS Labeling/UDI Standards",
    code: "Medical Device Act (Art. 20–23 & Art. 31-3)",
    jurisdiction: "South Korea",
    countryCode: "KR",
    region: "Asia-Pacific",
    type: "country-regulation",
    authority: "Ministry of Food and Drug Safety (MFDS)",
    authorityShort: "MFDS",
    statusBadge: "In force",
    statusTone: "released",
    lastVerified: "2026",
    summary:
      "Mandatory Korean-language labeling with Korean License Holder details, full Class IV–I UDI barcoding and IMDIS registration, and restricted eIFU eligibility.",
    udiStatusShort: "Mandatory (IMDIS)",
    udiDetailShort: "Class IV–I UDI & IMDIS active",
    udiTone: "mandatory",
    languageShort: "Korean",
    languageDetail: "Hangul mandatory on label & IFU",
    eifuShort: "Restricted",
    eifuDetail: "Pro-use capital equipment & software only",
    overview: [
      "Medical devices and in vitro diagnostics in South Korea are regulated by the Ministry of Food and Drug Safety (MFDS) under the Medical Device Act, the In Vitro Diagnostic Medical Devices Act, and MFDS Enforcement Rules on labeling and package inserts.",
      "Foreign manufacturers must market devices through a licensed Korean License Holder (KLH / Importer). Every retail or shipping unit entering Korea must display a Korean statutory label identifying the KLH, MFDS product license/certification/notification number, model name, manufacturing date/lot, and mandatory Korean statement '의료기기' (Medical Device).",
      "South Korea operates one of the world's most comprehensive UDI regimes: UDI barcoding, IMDIS (Integrated Medical Device Information System) registration, and supply-history reporting are fully mandatory across all four device classes (Class IV, III, II, and I)."
    ],
    labelingRequirements: [
      {
        area: "Korean License Holder (KLH) & Manufacturer",
        obligation:
          "Name and address of the Korean importer/license holder (KLH) and the foreign legal manufacturer (country and company name).",
        reference: "Medical Device Act Art. 20"
      },
      {
        area: "MFDS license number & '의료기기' mark",
        obligation:
          "Exact MFDS product approval, certification, or notification number, product classification name, model name, and the explicit Korean phrase '의료기기' (or '체외진단의료기기' for IVDs).",
        reference: "Medical Device Act Art. 20 & Enforcement Rule Art. 42–43"
      },
      {
        area: "Manufacturing date, lot & expiry",
        obligation:
          "Date of manufacture (year/month), manufacturing number (lot/serial), weight/packaging unit, and expiration date where stability limits apply.",
        reference: "Medical Device Act Art. 20"
      },
      {
        area: "Single-use & storage precautions",
        obligation:
          "Mandatory Korean warning '일회용 / 재사용 금지' (Single-use / Do not reuse) for disposable devices, plus storage conditions and key precautions.",
        reference: "Medical Device Act Art. 20–21"
      },
      {
        area: "UDI barcode & IMDIS alignment",
        obligation:
          "GS1 or recognized UDI carrier (AIDC + HRI) on labels matching the UDI-DI registered in MFDS's Integrated Medical Device Information System (IMDIS).",
        reference: "Medical Device Act Art. 20(1)(8) & Art. 31-3"
      }
    ],
    udiDetails: {
      summary:
        "MFDS completed its phased UDI mandate across Class IV (2019), Class III (2020), Class II (2021), and Class I (2022), coupling label carriers with IMDIS database registration and monthly supply reporting.",
      issuingAgencies: "GS1 (predominant), HIBCC, ICCBBA (MFDS-recognized)",
      database: "IMDIS (MFDS Integrated Medical Device Information System)",
      directMarking:
        "Required on reusable medical devices intended to be used more than once and reprocessed before each use.",
      keyDeadlines:
        "All Class IV, III, II, and I UDI labeling, IMDIS registration, and supply-history reporting obligations are fully in force."
    },
    languageAndEifuDetails: {
      summary:
        "Korean (Hangul) is strictly required on all statutory medical device labels and instructions for use; foreign text may accompany Korean only when accurate and secondary.",
      languageRules: [
        "All mandatory label fields and instructions for use must be printed in Korean (Hangul).",
        "Global English/multilingual labels may be supplemented with a compliant Korean over-label applied by the KLH prior to domestic distribution.",
        "Foreign words or symbols may appear alongside Korean provided they do not obscure or contradict approved Korean wording."
      ],
      eifuPolicy: [
        "MFDS permits electronic IFUs (via website or embedded electronic display) only for specifically designated categories—primarily professional capital/fixed medical electrical equipment, medical device software (SaMD), and selected professional-use devices.",
        "General consumables, implants, and all home-use devices still require Korean paper IFUs."
      ],
      regionalNotes: [
        "MFDS also mandates KGMP (Korean Good Manufacturing Practice) certification aligned with ISO 13485 for Class II–IV devices."
      ]
    },
    officialSources: [
      {
        label: "MFDS — Medical Devices Regulatory Portal (English)",
        url: "https://www.mfds.go.kr/eng/index.do"
      },
      {
        label: "MFDS — Integrated Medical Device Information System (IMDIS)",
        url: "https://udiportal.mfds.go.kr/"
      }
    ],
    relatedSlugs: [
      "japan-pmda-pmd-act",
      "china-nmpa-order-6-739",
      "gs1-general-specifications",
      "iso-13485"
    ]
  },
  {
    slug: "singapore-hsa-gn-23-gn-36",
    title: "Singapore HSA Medical Devices Regulations, GN-23 & GN-36",
    code: "Health Products (MD) Regs, GN-23 & GN-36",
    jurisdiction: "Singapore",
    countryCode: "SG",
    region: "Asia-Pacific",
    type: "country-regulation",
    authority: "Health Sciences Authority (HSA)",
    authorityShort: "HSA",
    statusBadge: "Class C UDI Active",
    statusTone: "review",
    lastVerified: "2026",
    summary:
      "English-language labeling and professional eIFU conditions under HSA GN-23, and phased UDI implementation under GN-36 (Class D since November 2024, Class C since November 1, 2026; Class B November 1, 2028).",
    udiStatusShort: "Phased (Class D & C live)",
    udiDetailShort: "Class D & C active; Class B Nov 2028",
    udiTone: "phased",
    languageShort: "English",
    languageDetail: "Mandatory on all labels & IFUs",
    eifuShort: "Allowed (Pro-use)",
    eifuDetail: "HSA GN-23 labelling guidance",
    overview: [
      "Singapore regulates medical devices and IVDs under the Health Products Act and the Health Products (Medical Devices) Regulations 2010, administered by the Health Sciences Authority (HSA). Because Singapore follows ASEAN Medical Device Directive (AMDD) harmonization, its labeling requirements align closely with global IMDRF principles.",
      "HSA's Guidance on Medical Device Unique Device Identification (UDI) System (GN-36) establishes a risk-based rollout of UDI carriers and Singapore Medical Device Register (SMDR) UDI data submission: high-risk Class D devices became mandatory in November 2024, Class C devices on November 1, 2026, and Class B devices follow on November 1, 2028.",
      "HSA's labelling guidance (GN-23) outlines the conditions for providing electronic instructions for use (eIFU) for professional-use devices, giving manufacturers a practical digital pathway across Southeast Asia."
    ],
    labelingRequirements: [
      {
        area: "Device name & identifier",
        obligation:
          "Device name/brand name, model or catalogue identifier, batch/lot/serial number, and details necessary to identify the device and contents of the packaging.",
        reference: "Health Products (MD) Regs & HSA GN-23"
      },
      {
        area: "Manufacturer & local Registrant",
        obligation:
          "Name and address of the legal manufacturer; local Registrant/Importer details must be traceable and supplied on packaging or accompanying documentation when required.",
        reference: "HSA GN-23 Labeling Guidance"
      },
      {
        area: "Intended purpose & warnings",
        obligation:
          "Intended purpose, indications, warnings, precautions, contraindications, and storage/handling instructions appropriate for the intended user.",
        reference: "HSA GN-23"
      },
      {
        area: "Sterile state & expiry date",
        obligation:
          "Clear indication of sterile condition, sterilization method, single-use status, and unambiguous expiry date (or manufacturing date where shelf life is not limited).",
        reference: "HSA GN-23"
      },
      {
        area: "UDI carrier (AIDC + HRI)",
        obligation:
          "Machine-readable (AIDC) and human-readable (HRI) UDI carrier on device labels and higher packaging levels according to risk-class deadlines.",
        reference: "HSA GN-36"
      }
    ],
    udiDetails: {
      summary:
        "HSA GN-36 aligns directly with IMDRF UDI guidance, allowing manufacturers to reuse FDA or EU UDI-DIs and carriers while submitting UDI records to the Singapore Medical Device Register (SMDR).",
      issuingAgencies: "GS1, HIBCC, ICCBBA (HSA-designated issuing agencies)",
      database: "SMDR (Singapore Medical Device Register) & Class A Database",
      directMarking:
        "Required for reusable medical devices intended to be reprocessed between uses, following the corresponding class's UDI compliance date.",
      keyDeadlines:
        "Class D (high risk): Nov 1, 2024 (in force) · Class C: Nov 1, 2026 (in force) · Class B: Nov 1, 2028 · Class A: voluntary."
    },
    languageAndEifuDetails: {
      summary:
        "English is mandatory for all medical device labels and instructions for use supplied in Singapore, minimizing localization friction for global manufacturers.",
      languageRules: [
        "All mandatory labeling statements and instructions for use must be provided in English.",
        "Recognized international symbols (ISO 15223-1) are accepted and should be explained in the IFU where needed for lay or professional comprehension."
      ],
      eifuPolicy: [
        "Under HSA GN-23, eIFUs are permitted for medical devices intended for professional users (and fixed/installed equipment or software), subject to a documented risk assessment and clear label instructions for accessing the eIFU.",
        "Paper copies must be supplied upon request within a reasonable timeframe at no additional cost."
      ],
      regionalNotes: [
        "Singapore's HSA registration and labeling conventions serve as an important reference market across ASEAN member states."
      ]
    },
    officialSources: [
      {
        label: "HSA — Medical Devices Guidance Documents (GN-23, GN-36)",
        url: "https://www.hsa.gov.sg/medical-devices/guidance-documents"
      },
      {
        label: "HSA — Unique Device Identification (UDI) System",
        url: "https://www.hsa.gov.sg/medical-devices/udi"
      }
    ],
    relatedSlugs: [
      "australia-tga-essential-principles",
      "india-cdsco-mdr-2017",
      "iso-15223-1",
      "gs1-general-specifications"
    ]
  },
  {
    slug: "saudi-arabia-sfda-mds-req-1",
    title: "Saudi Arabia SFDA MDS-REQ 1 (MDMA Requirements)",
    code: "SFDA MDS-REQ 1 & MDS-REQ 7 (UDI)",
    jurisdiction: "Saudi Arabia",
    countryCode: "SA",
    region: "Middle East",
    type: "country-regulation",
    authority: "Saudi Food and Drug Authority (SFDA)",
    authorityShort: "SFDA",
    statusBadge: "In force",
    statusTone: "released",
    lastVerified: "2026",
    summary:
      "SFDA Medical Device Marketing Authorization (MDMA) labeling rules, mandatory UDI and Saudi-DI registration via GHAD, Arabic + English lay-use mandate, and risk-assessed eIFU.",
    udiStatusShort: "Mandatory (Saudi-DI)",
    udiDetailShort: "Mandatory UDI + GHAD Saudi-DI",
    udiTone: "mandatory",
    languageShort: "Arabic & English",
    languageDetail: "AR+EN for lay/home; EN accepted for pro-use",
    eifuShort: "Eligible (Pro-use)",
    eifuDetail: "Requires documented risk assessment",
    overview: [
      "Medical devices and IVDs placed on the market in the Kingdom of Saudi Arabia require Medical Device Marketing Authorization (MDMA) from the Saudi Food and Drug Authority (SFDA) under the Medical Devices Law and Requirements for Medical Devices Marketing Authorization (MDS-REQ 1).",
      "SFDA operates an active, mandatory Unique Device Identification system (Saudi-DI) integrated into its GHAD electronic portal. All risk classes require UDI carriers on labels and corresponding UDI-DI submissions in Saudi-DI prior to commercial importation.",
      "Language rules distinguish cleanly between lay/home-use devices (which require both Arabic and English labeling and IFUs) and strictly professional-use devices (where English is accepted)."
    ],
    labelingRequirements: [
      {
        area: "Manufacturer & Authorized Representative (AR)",
        obligation:
          "Name and address of the legal manufacturer; Authorized Representative (AR) details are linked in MDMA/GHAD and must be traceable for SFDA oversight.",
        reference: "SFDA MDS-REQ 1 Annex 1 (EP 23) / Annex 2"
      },
      {
        area: "Device identification & lot/serial",
        obligation:
          "Device trade name, model/catalogue number, batch/lot or serial number, manufacturing date, and expiration date where applicable.",
        reference: "SFDA MDS-REQ 1 Annex 1 (EP 23) / Annex 2"
      },
      {
        area: "Electrical & environmental compatibility",
        obligation:
          "Devices operating on mains power must indicate compatibility with Saudi electrical standards (230V / 60Hz) and environmental operating ranges (temperature/humidity).",
        reference: "SFDA MDS-REQ 1"
      },
      {
        area: "UDI carrier & Saudi-DI registration",
        obligation:
          "AIDC and HRI UDI carriers printed on device labels and higher packaging levels, with matching UDI-DI records registered in SFDA's Saudi-DI via GHAD.",
        reference: "SFDA MDS-REQ 7 (UDI Requirements)"
      },
      {
        area: "Sterility, warnings & intended use",
        obligation:
          "Clear intended purpose, warnings, precautions, contraindications, sterile state, sterilization method, and single-use designation.",
        reference: "SFDA MDS-REQ 1 Annex 1 (EP 23) / Annex 2"
      }
    ],
    udiDetails: {
      summary:
        "SFDA mandates UDI carriers and registration in the Saudi-DI database through the GHAD platform across all medical device classes.",
      issuingAgencies: "GS1, HIBCC, ICCBBA (SFDA-accredited issuing agencies)",
      database: "Saudi-DI (via SFDA GHAD Unified Electronic System)",
      directMarking:
        "Required for reusable medical devices intended to be reprocessed between uses in accordance with SFDA UDI guidance.",
      keyDeadlines:
        "Mandatory UDI labeling and Saudi-DI registration across Class D, C, B, and A devices are in effect and verified during MDMA review and shipment clearance."
    },
    languageAndEifuDetails: {
      summary:
        "SFDA enforces bilingual Arabic and English labeling for lay-user and home-use products while accepting English-only labeling for strictly healthcare-professional devices.",
      languageRules: [
        "Lay-use, home-care, and self-testing devices must provide labels and IFUs in both Arabic and English.",
        "Devices intended exclusively for trained healthcare professionals may be labeled in English, though Arabic may still be required for patient-facing components or implant cards.",
        "Recognized international symbols (ISO 15223-1) are accepted when clearly understood or explained in the IFU."
      ],
      eifuPolicy: [
        "SFDA permits eIFUs for eligible professional-use devices (including fixed equipment, software, and professional consumables) provided the manufacturer documents a risk assessment, indicates eIFU access on the label, and supplies free paper copies upon request."
      ],
      regionalNotes: [
        "SFDA requires MDMA authorization before shipment clearance through FASAH customs; label artwork submitted in GHAD must match physical shipments."
      ]
    },
    officialSources: [
      {
        label: "SFDA — Medical Devices Regulatory Portal (English)",
        url: "https://www.sfda.gov.sa/en/medicaldevices"
      },
      {
        label: "SFDA — GHAD Unified Electronic System",
        url: "https://ghad.sfda.gov.sa/"
      }
    ],
    relatedSlugs: [
      "european-union-mdr-ivdr",
      "iso-15223-1",
      "iso-20417",
      "gs1-general-specifications"
    ]
  },
  {
    slug: "mexico-cofepris-nom-137",
    title: "Mexico COFEPRIS NOM-137-SSA1-2025",
    code: "NOM-137-SSA1-2025",
    jurisdiction: "Mexico",
    countryCode: "MX",
    region: "Latin America",
    type: "country-regulation",
    authority: "Comisión Federal para la Protección contra Riesgos Sanitarios (COFEPRIS)",
    authorityShort: "COFEPRIS",
    statusBadge: "In force May 2027",
    statusTone: "review",
    lastVerified: "2026",
    summary:
      "Mexican Official Standard NOM-137-SSA1-2025 (published DOF May 19, 2026; in force May 14, 2027) will replace NOM-137-SSA1-2008, requiring Spanish labeling, COFEPRIS Sanitary Registration (Reg. San.) on labels, and no standalone Mexican UDI database.",
    udiStatusShort: "Not mandatory",
    udiDetailShort: "No standalone Mexican UDI system",
    udiTone: "deferred",
    languageShort: "Spanish",
    languageDetail: "Mandatory on all labels & IFUs",
    eifuShort: "Digital complements paper",
    eifuDetail: "QR/web info supplements physical labeling",
    overview: [
      "Medical device labeling in Mexico is governed by Mexican Official Standard NOM-137-SSA1-2008 until May 14, 2027, when NOM-137-SSA1-2025 (Labeling of Medical Devices, published in the Diario Oficial de la Federación on May 19, 2026) enters into force, with a 180-day inventory depletion period through November 10, 2027. Enforced by COFEPRIS, the standard sets mandatory content, Spanish-language presentation, and traceability rules for domestic and imported devices.",
      "Every regulated medical device must bear its COFEPRIS Sanitary Registration number (formatted with the 'Reg. No. ... SSA' notation) along with the name and address of the legal manufacturer and the Mexican Registration Holder / Importer/Distributor.",
      "Mexico does not operate a mandatory standalone national UDI database, though NOM-137-SSA1-2025 adds a normative appendix of recognized symbols (aligned with ISO 15223-1) and recognizes digital channels (QR codes, websites) that complement rather than replace mandatory physical labeling."
    ],
    labelingRequirements: [
      {
        area: "Sanitary Registration number (Reg. San.)",
        obligation:
          "COFEPRIS Sanitary Registration number ('Reg. No. XXXXCXX SSA') must be printed legibly on the primary or secondary package label.",
        reference: "NOM-137-SSA1-2008 / NOM-137-SSA1-2025"
      },
      {
        area: "Manufacturer, Importer & Distributor",
        obligation:
          "Legal name and address of the manufacturer (with 'Hecho en...' country of origin) plus name and address of the Mexican Registration Holder / authorized importer-distributor.",
        reference: "NOM-137-SSA1-2008 / NOM-137-SSA1-2025"
      },
      {
        area: "Product name, content & lot/expiry",
        obligation:
          "Distinctive and generic product names in Spanish, net content, lot or serial number, and expiration date (using clear year/month indicators) where applicable.",
        reference: "NOM-137-SSA1-2008 / NOM-137-SSA1-2025"
      },
      {
        area: "Mandatory Spanish warnings & storage",
        obligation:
          "Storage temperature/humidity legends, sterile state, single-use warnings ('Desechable' / 'No reutilizar'), and safety precautions in Spanish.",
        reference: "NOM-137-SSA1-2008 / NOM-137-SSA1-2025"
      },
      {
        area: "Instructions for use & symbol recognition",
        obligation:
          "Spanish instructions for use matching the registered dossier; recognized international symbols (ISO 15223-1) are permitted when unambiguous or explained.",
        reference: "NOM-137-SSA1-2008 / NOM-137-SSA1-2025"
      }
    ],
    udiDetails: {
      summary:
        "Mexico does not enforce a standalone mandatory UDI carrier or central Mexican UDI registry, though international UDI barcodes printed on imported packaging are accepted.",
      issuingAgencies: "No Mexican-mandated issuing agency (GS1/HIBCC accepted voluntarily)",
      database: "No national Mexican UDI database (Sanitary Registrations tracked by COFEPRIS)",
      directMarking: "Not mandated under NOM-137-SSA1-2008 or NOM-137-SSA1-2025.",
      keyDeadlines:
        "NOM-137-SSA1-2008 applies until May 14, 2027, when NOM-137-SSA1-2025 enters into force; existing labeled inventory may be depleted through November 10, 2027."
    },
    languageAndEifuDetails: {
      summary:
        "Spanish is mandatory across all medical device labels, secondary packaging, and instructions for use placed on the Mexican market.",
      languageRules: [
        "All required label elements and warnings must be expressed in clear, legible Spanish.",
        "Secondary packaging over-labeling (contra-etiqueta) in Spanish is permitted prior to commercialization in Mexico, provided it does not cover essential manufacturer batch, expiry, or sterile information.",
        "Foreign-language text may coexist on global packs as long as Spanish covers every mandatory NOM-137 element."
      ],
      eifuPolicy: [
        "From May 14, 2027, NOM-137-SSA1-2025 recognizes digital channels (QR codes, websites) for supplementary device information; these complement, but do not replace, mandatory physical Spanish labeling and instructions.",
        "Consumer and over-the-counter medical devices require physical Spanish instructions."
      ],
      regionalNotes: [
        "COFEPRIS evaluates exact label projects (proyectos de marbete) during registration and renewal; commercial artwork must match approved marbete wording."
      ]
    },
    officialSources: [
      {
        label: "COFEPRIS — Medical Devices Regulatory Portal (Gob.mx)",
        url: "https://www.gob.mx/cofepris"
      },
      {
        label: "DOF — Diario Oficial de la Federación (NOM-137 Publications)",
        url: "https://www.dof.gob.mx/"
      }
    ],
    relatedSlugs: [
      "brazil-anvisa-rdc-751-830",
      "united-states-fda-labeling",
      "iso-15223-1",
      "iso-20417"
    ]
  },
  {
    slug: "eaeu-eec-decisions-27-46-106",
    title: "EAEU Medical Device Rules (EEC Decisions 27, 46 & 106)",
    code: "EEC Decisions No. 27, 46 & 106",
    jurisdiction: "EAEU",
    countryCode: "EAEU",
    region: "Eurasia",
    type: "country-regulation",
    authority: "Eurasian Economic Commission (EEC) & Member State Authorities",
    authorityShort: "EEC",
    statusBadge: "Unified Route Jan 2028",
    statusTone: "review",
    lastVerified: "2026",
    summary:
      "Harmonized Eurasian Economic Union labeling (Decision 27), registration (Decision 46), QMS (Decision 106), EAC-MED circulation mark, and unified route mandatory from January 1, 2028.",
    udiStatusShort: "Not unified (National track)",
    udiDetailShort: "No unified EAEU UDI; Russia uses Chestny ZNAK",
    udiTone: "deferred",
    languageShort: "Russian + National",
    languageDetail: "Russian + marketing Member State language(s)",
    eifuShort: "Restricted (Pro-use)",
    eifuDetail: "Allowed for select pro devices / software",
    overview: [
      "The Eurasian Economic Union (EAEU)—comprising Russia, Belarus, Kazakhstan, Armenia, and Kyrgyzstan—operates a harmonized medical device regulatory system grounded in three core Eurasian Economic Commission (EEC) Council Decisions: Decision No. 27 (General Safety and Effectiveness Requirements, including labeling and IFUs), Decision No. 46 (Registration and Expertise Rules), and Decision No. 106 (QMS Requirements).",
      "Following treaty amendments extending the transition window, national registration routes (such as Russia's Government Decree 1684) remain open for new applications through December 31, 2027. Starting January 1, 2028, all new medical device registrations across the bloc must follow the unified EAEU procedure.",
      "Devices registered under the unified EAEU route bear the special EAEU market circulation mark (commonly referred to as EAC-MED / 'MED' mark per EEC Decision No. 26) and must include Russian plus the official language(s) of the Member States where the product is marketed."
    ],
    labelingRequirements: [
      {
        area: "EAEU circulation mark (EAC-MED)",
        obligation:
          "Devices registered via the unified EAEU route must display the special EAEU medical device circulation mark ('MED' emblem) on the label and accompanying documentation.",
        reference: "EEC Council Decision No. 26 & No. 27"
      },
      {
        area: "Manufacturer & Authorized Representative",
        obligation:
          "Name and address of the legal manufacturer, manufacturing site, and the Authorized Representative of the Manufacturer (ARM) located within the EAEU customs territory.",
        reference: "EEC Council Decision No. 27 § VIII"
      },
      {
        area: "Device identification & traceability",
        obligation:
          "Device name, model/version, lot/batch or serial number, date of manufacture, expiration date (or service life), and sterile/single-use designations.",
        reference: "EEC Council Decision No. 27 § VIII"
      },
      {
        area: "Instructions for use / Operational manual",
        obligation:
          "Comprehensive IFU (or operational manual for capital medical equipment) specifying intended use, technical characteristics, contraindications, side effects, and maintenance.",
        reference: "EEC Council Decision No. 27 § VIII"
      },
      {
        area: "QMS compliance & dossier consistency",
        obligation:
          "Labeling and operational documentation must align with the technical file audited under EEC Decision No. 106 (ISO 13485-aligned QMS inspections).",
        reference: "EEC Council Decision No. 46 & No. 106"
      }
    ],
    udiDetails: {
      summary:
        "There is no unified EAEU-wide UDI database as of 2026, though individual Member States (notably Russia's Chestny ZNAK track-and-trace DataMatrix marking for selected device categories) enforce national serialization rules.",
      issuingAgencies: "No unified EAEU UDI issuing agency (GS1 / CRPT national serialization)",
      database: "Unified EAEU Register of Medical Devices (registration data, not UDI)",
      directMarking: "No unified EAEU UDI direct marking requirement.",
      keyDeadlines:
        "National registration routes remain available until December 31, 2027; the unified EAEU registration route becomes mandatory for all new filings on January 1, 2028."
    },
    languageAndEifuDetails: {
      summary:
        "EEC Decision No. 27 mandates Russian on all EAEU labels and IFUs, plus the state language(s) of each specific EAEU Member State where the device is placed on the market.",
      languageRules: [
        "Russian is required across the entire EAEU unified market.",
        "When marketed in Kazakhstan, Belarus, Armenia, or Kyrgyzstan, labeling and IFUs must also include the respective national state language(s) where mandated by national law (for example, Kazakh alongside Russian in Kazakhstan).",
        "Recognized graphical symbols (ISO 15223-1 / GOST equivalents) are permitted when explained in the accompanying IFU."
      ],
      eifuPolicy: [
        "EEC Decision No. 27 allows electronic instructions for use for specified professional-use equipment and standalone medical device software, provided a paper copy is supplied upon user request without extra charge.",
        "Lay-use devices and standard consumables generally require printed instructions."
      ],
      regionalNotes: [
        "Existing national registrations issued before the unified cutoff retain validity according to each Member State's national transition provisions unless re-registered under EAEU rules."
      ]
    },
    officialSources: [
      {
        label: "Eurasian Economic Commission — Medical Devices Common Market",
        url: "https://eec.eaeunion.org/en/"
      },
      {
        label: "EAEU — Unified Register of Medical Devices Portal",
        url: "https://portal.eaeunion.org/"
      }
    ],
    relatedSlugs: [
      "european-union-mdr-ivdr",
      "iso-13485",
      "iso-15223-1",
      "iso-20417"
    ]
  },
  {
    slug: "iso-15223-1",
    title: "ISO 15223-1:2021 + Amd 1:2025",
    code: "ISO 15223-1:2021 / Amd 1:2025",
    jurisdiction: "International",
    countryCode: "INTL",
    region: "Global",
    type: "international-standard",
    authority: "International Organization for Standardization (ISO / TC 210)",
    authorityShort: "ISO",
    statusBadge: "Amd 1:2025 Current",
    statusTone: "released",
    lastVerified: "2026",
    summary:
      "Global consensus vocabulary of graphical symbols for medical device labels and accompanying information, updated by Amendment 1:2025 to generalize the authorized representative symbol ([XX] REP).",
    udiStatusShort: "UDI Symbol Concept",
    udiDetailShort: "Defines text-free UDI carrier indicator",
    udiTone: "standard",
    languageShort: "Language-independent",
    languageDetail: "Reduces multi-language label text",
    eifuShort: "Supports eIFU pointer",
    eifuDetail: "Covers electronic IFU indicator usage",
    overview: [
      "ISO 15223-1 specifies graphical symbols used to express regulatory, safety, handling, sterilization, and traceability concepts on medical device labels, packaging, and accompanying information. Using internationally recognized symbols helps manufacturers meet multi-country labeling obligations without exhausting physical label space.",
      "The fourth edition (ISO 15223-1:2021) introduced essential modern concepts including Medical Device (MD), Unique Device Identifier (UDI), Importer, Distributor, Translation, Repackaging, Single Sterile Barrier Systems, and Patient Information Website indicators.",
      "Amendment 1:2025 updates the Authorized Representative symbol from the EU-specific European Community design to a region-agnostic country-code format (represented conceptually as [XX] REP using ISO 3166-1 alpha-2 codes such as CH, GB, or EU). Because ISO holds copyright on the graphical symbol artwork, Uprevit summarizes symbol categories in plain English only and never reproduces copyrighted symbol drawings."
    ],
    labelingRequirements: [
      {
        area: "Authorized Representative update (Amd 1:2025)",
        obligation:
          "Replaces the EU-only authorized representative symbol with a jurisdiction-agnostic format pairing an ISO 3166-1 country/region code with the representative indicator for markets such as EU, Switzerland (CH), and Great Britain (GB).",
        reference: "ISO 15223-1:2021/Amd 1:2025"
      },
      {
        area: "Economic operators & supply chain roles",
        obligation:
          "Distinguishes Legal Manufacturer, Date of Manufacture, Country of Manufacture, Authorized Representative, Importer, Distributor, Translation, and Repackaging entities.",
        reference: "ISO 15223-1:2021 Clause 5.1"
      },
      {
        area: "Sterility & sterile barrier systems",
        obligation:
          "Covers sterile state, specific sterilization methods (EO, irradiation, steam/dry heat, aseptic processing), do-not-resterilize, and single/double sterile barrier packaging configurations.",
        reference: "ISO 15223-1:2021 Clause 5.2"
      },
      {
        area: "Storage, handling & environmental limits",
        obligation:
          "Communicates temperature upper/lower/range limits, humidity limits, atmospheric pressure limits, keep dry, keep away from sunlight, and fragile handling requirements.",
        reference: "ISO 15223-1:2021 Clause 5.3"
      },
      {
        area: "Safe use, warnings & eIFU pointers",
        obligation:
          "Covers Do Not Reuse (single use), Consult Instructions for Use (and electronic IFU URL pointer), Caution, and Contains Human Blood/Hazardous Substances (MR safety markings follow ASTM F2503).",
        reference: "ISO 15223-1:2021 Clause 5.4"
      },
      {
        area: "IVD, UDI & patient information",
        obligation:
          "Covers In Vitro Diagnostic Medical Device, Control/Positive/Negative Control, Contains Sufficient for <n> Tests, Unique Device Identifier (UDI), and Patient Name/Date/Website fields.",
        reference: "ISO 15223-1:2021 Clauses 5.5–5.7"
      }
    ],
    udiDetails: {
      summary:
        "ISO 15223-1 does not define barcode syntax itself; instead, it defines the standardized visual indicator that identifies where the UDI carrier appears on labels and packaging.",
      issuingAgencies: "Compatible with GS1, HIBCC, ICCBBA, and IFA carriers",
      database: "Not a regulatory database (referenced by FDA, EU MDR, TGA, HSA, Swissmedic)",
      directMarking:
        "Used on packaging and labels adjacent to UDI carriers; direct marking formats follow issuing agency specs.",
      keyDeadlines:
        "ISO 15223-1:2021 is widely recognized globally; Amendment 1:2025 published in 2025 and aligns with ISO 20417:2026."
    },
    languageAndEifuDetails: {
      summary:
        "Symbols defined in ISO 15223-1 are designed to communicate safety and regulatory facts independently of spoken language, though national laws dictate when a text glossary is still required.",
      languageRules: [
        "In the United States (21 CFR § 801.15(c)), recognized symbols may appear standalone on labels only if explained in a symbols glossary supplied with the labeling.",
        "Under EU MDR Annex I § 23.1(h), symbols conforming to harmonized standards may be used without additional text where safety is not compromised; otherwise, explain them in the IFU.",
        "Always check national rules in China (NMPA), Brazil (ANVISA), and South Korea (MFDS), which often require local-language explanations in the IFU."
      ],
      eifuPolicy: [
        "ISO 15223-1 includes the 'Consult electronic instructions for use' concept, allowing manufacturers to pair the symbol with a stable web address or QR/eIFU indicator on packaging."
      ],
      regionalNotes: [
        "Official graphical symbol files and normative usage notes must be licensed directly from ISO (iso.org) or your national standards body (ANSI, BSI, DIN, etc.)."
      ]
    },
    officialSources: [
      {
        label: "ISO — ISO 15223-1:2021 Catalog Page",
        url: "https://www.iso.org/standard/77326.html"
      },
      {
        label: "ISO — ISO 15223-1:2021/Amd 1:2025 Catalog Page",
        url: "https://www.iso.org/standard/86270.html"
      },
      {
        label: "FDA — Recognized Consensus Standards Database",
        url: "https://www.accessdata.fda.gov/scripts/cdrh/cfdocs/cfStandards/search.cfm"
      }
    ],
    relatedSlugs: [
      "iso-20417",
      "european-union-mdr-ivdr",
      "united-states-fda-labeling",
      "switzerland-swissmedic-meddo-ivdo"
    ]
  },
  {
    slug: "iso-20417",
    title: "ISO 20417:2026 (2nd Edition)",
    code: "ISO 20417:2026",
    jurisdiction: "International",
    countryCode: "INTL",
    region: "Global",
    type: "international-standard",
    authority: "International Organization for Standardization (ISO / TC 210)",
    authorityShort: "ISO",
    statusBadge: "2nd Ed. 2026",
    statusTone: "released",
    lastVerified: "2026",
    summary:
      "Horizontal baseline standard for all information supplied by medical device manufacturers (labels, markings, packaging, IFUs, and e-labeling), revised in 2026 with updated normative references and the new 'applicable policy' concept.",
    udiStatusShort: "Integrates UDI Rules",
    udiDetailShort: "Defines UDI placement & legibility guidance",
    udiTone: "standard",
    languageShort: "Global framework",
    languageDetail: "Defers language selection to national law",
    eifuShort: "Covers e-labeling",
    eifuDetail: "Digital IFU & software display requirements",
    overview: [
      "ISO 20417 establishes the horizontal, globally harmonized requirements for 'information supplied by the manufacturer'—encompassing physical device markings, primary and secondary packaging labels, instructions for use (IFUs), technical descriptions, and electronic labeling.",
      "The second edition, ISO 20417:2026 (published March 2026), supersedes ISO 20417:2021. It updates normative references, introduces the concept of an 'applicable policy', removes informative Annexes D, F, G, and H, and deletes item b) of Clause 4 and item d) 1) of Clause 6.1.2 (the country-code substitution for the authorized representative symbol). Clause references below follow the 2021 numbering; confirm against the licensed 2026 text.",
      "Because ISO 20417 serves as a horizontal foundation standard, regulatory agencies worldwide (including FDA, EU/CEN, TGA, and Health Canada) use it as a benchmark for demonstrating compliance with statutory labeling principles."
    ],
    labelingRequirements: [
      {
        area: "Legibility, durability & permanence",
        obligation:
          "Markings and labels must remain legible under normal viewing conditions and resist cleaning, disinfection, handling, and sterilization throughout the expected service life.",
        reference: "ISO 20417 Clause 6.1"
      },
      {
        area: "Accompanying information structure",
        obligation:
          "Defines what belongs directly on the device, on the primary/sterile barrier package, on outer packaging, and inside the IFU or technical description.",
        reference: "ISO 20417 Clauses 6.1–6.6"
      },
      {
        area: "Risk-management linkage (ISO 14971)",
        obligation:
          "Information for safety (warnings, precautions, contraindications, residual risks) must trace directly to risk-control decisions documented under ISO 14971.",
        reference: "ISO 20417 Clause 4 & 6.6"
      },
      {
        area: "Electronic & software labeling",
        obligation:
          "Sets baseline expectations for electronically supplied IFUs, embedded software 'About' screens, and digital accessibility when permitted by local jurisdiction.",
        reference: "ISO 20417 Clause 6.6 & Annexes"
      },
      {
        area: "Usability & lay-user comprehension",
        obligation:
          "Requires readability and format suitability matched to the education, training, and environment of the intended user (aligned with IEC 62366-1).",
        reference: "ISO 20417 Clause 5"
      }
    ],
    udiDetails: {
      summary:
        "ISO 20417 addresses UDI as part of the information supplied with the device without prescribing a single regulator's database.",
      issuingAgencies: "Agnostic (supports GS1, HIBCC, ICCBBA, IFA)",
      database: "Not a database; maps labeling structure to IMDRF/regional UDI frameworks",
      directMarking:
        "Addresses durability and placement considerations when direct marking is required on reusable devices.",
      keyDeadlines:
        "ISO 20417:2026 (2nd Edition) supersedes ISO 20417:2021; check regional recognition lists (FDA Recognized Consensus Standards, EU OJEU) for transition dates."
    },
    languageAndEifuDetails: {
      summary:
        "ISO 20417 establishes translation-verification and readability expectations while deferring specific mandatory languages to national authorities.",
      languageRules: [
        "Translations of safety-critical information must be verified for accuracy, clinical clarity, and consistency with the source master labeling.",
        "Date formats, decimal separators, and units of measure (SI units) should follow unambiguous international conventions (such as YYYY-MM-DD)."
      ],
      eifuPolicy: [
        "Provides structured requirements for electronic information supplied by the manufacturer, including version control, persistent access, and clear identification of how users retrieve digital files."
      ],
      regionalNotes: [
        "Some markets still cite ISO 20417:2021 during transition periods; maintain a gap assessment between the 2021 and 2026 editions during technical documentation updates."
      ]
    },
    officialSources: [
      {
        label: "ISO — ISO 20417:2026 (2nd Edition) Catalog Page",
        url: "https://www.iso.org/standard/88714.html"
      },
      {
        label: "ISO — ISO 20417 Standard Family (ISO/TC 210)",
        url: "https://www.iso.org/committee/54892.html"
      },
      {
        label: "ISO — ISO 20417:2021 (1st Edition, superseded) Catalog",
        url: "https://www.iso.org/standard/70940.html"
      }
    ],
    relatedSlugs: [
      "iso-15223-1",
      "iso-14971",
      "iec-62366-1",
      "european-union-mdr-ivdr"
    ]
  },
  {
    slug: "iso-13485",
    title: "ISO 13485:2016",
    code: "ISO 13485:2016",
    jurisdiction: "International",
    countryCode: "INTL",
    region: "Global",
    type: "international-standard",
    authority: "International Organization for Standardization (ISO / TC 210)",
    authorityShort: "ISO",
    statusBadge: "FDA QMSR Feb 2026",
    statusTone: "released",
    lastVerified: "2026",
    summary:
      "Global medical device Quality Management System standard—incorporated by reference into FDA QMSR (21 CFR Part 820) on February 2, 2026—governing Medical Device Files, document control, and labeling release.",
    udiStatusShort: "QMS Traceability",
    udiDetailShort: "Clause 7.5.8 & 7.5.9 UDI/traceability controls",
    udiTone: "standard",
    languageShort: "Global QMS",
    languageDetail: "Applies across all regulated markets",
    eifuShort: "Document-controlled",
    eifuDetail: "Controlled as Medical Device File records",
    overview: [
      "ISO 13485:2016 is the international Quality Management System (QMS) standard specifically written for organizations involved in the design, production, installation, servicing, and distribution of medical devices. It underpins conformity assessment in the European Union, UK, Switzerland, Japan, Australia, Brazil, Canada (via MDSAP), and dozens of additional markets.",
      "On February 2, 2026, the U.S. FDA Quality Management System Regulation (QMSR, 21 CFR Part 820) formally incorporated ISO 13485:2016 by reference, uniting U.S. QMS expectations with the global ISO 13485 framework while retaining targeted FDA labeling and record provisions.",
      "For labeling and packaging teams, ISO 13485 establishes end-to-end control over label specifications inside the Medical Device File, formal change review and approval, prevention of obsolete artwork use, storage segregation, and pre-release verification."
    ],
    labelingRequirements: [
      {
        area: "Medical Device File (MDF)",
        obligation:
          "Maintain a complete Medical Device File for each device type or family containing approved labeling specifications, artwork masters, packaging specs, and IFUs.",
        reference: "ISO 13485:2016 Clause 4.2.3"
      },
      {
        area: "Control of documents & artwork changes",
        obligation:
          "Review, approve, and version-control every labeling change prior to issue; ensure current revisions are available at points of use and obsolete artwork is prevented from unintended use.",
        reference: "ISO 13485:2016 Clause 4.2.4"
      },
      {
        area: "Control of records",
        obligation:
          "Retain legible, traceable labeling inspection, print-run, and release records for at least the lifetime of the device (and never less than two years from release).",
        reference: "ISO 13485:2016 Clause 4.2.5"
      },
      {
        area: "Control of production & labeling operations",
        obligation:
          "Implement defined, documented procedures for labeling and packaging operations so correct labels are applied to the right lots without mix-ups.",
        reference: "ISO 13485:2016 Clause 7.5.1(e)"
      },
      {
        area: "Identification & UDI traceability",
        obligation:
          "Maintain documented identification throughout product realization, including assigning Unique Device Identifiers where required by applicable regulatory requirements.",
        reference: "ISO 13485:2016 Clauses 7.5.8 & 7.5.9"
      },
      {
        area: "Preservation & monitoring of release",
        obligation:
          "Protect labels and packaged devices during storage and distribution (Clause 7.5.11) and verify labeling conformance before product release (Clause 8.2.6).",
        reference: "ISO 13485:2016 Clauses 7.5.11 & 8.2.6"
      }
    ],
    udiDetails: {
      summary:
        "Clause 7.5.8 explicitly links device identification to applicable regulatory UDI requirements, ensuring UDI assignment, barcode verification, and database submissions are managed under formal QMS procedures.",
      issuingAgencies: "Supports all regulator-accredited UDI issuing agencies",
      database: "Requires QMS procedures ensuring accurate submission to GUDID, EUDAMED, AusUDID, etc.",
      directMarking:
        "Controlled under production process validation (Clause 7.5.6) and identification procedures (Clause 7.5.8).",
      keyDeadlines:
        "ISO 13485:2016 remains active globally; FDA QMSR incorporating ISO 13485:2016 took effect February 2, 2026."
    },
    languageAndEifuDetails: {
      summary:
        "ISO 13485 treats translated labels and electronic IFUs as controlled documents subject to the same change-management, verification, and audit-trail rigor as master English specifications.",
      languageRules: [
        "Translation suppliers should be evaluated and controlled under purchasing controls (Clause 7.4) with documented verification of translated labeling accuracy.",
        "All country-specific labeling variants must be linked to the Medical Device File (Clause 4.2.3)."
      ],
      eifuPolicy: [
        "Electronic IFU portals and release workflows must be validated as QMS software applications (Clause 4.1.6) and document-controlled (Clause 4.2.4)."
      ],
      regionalNotes: [
        "Under FDA QMSR (21 CFR § 820.45), U.S.-market manufacturers must supplement ISO 13485:2016 with explicit pre-release labeling inspection and mix-up prevention records."
      ]
    },
    officialSources: [
      {
        label: "ISO — ISO 13485:2016 Catalog Page",
        url: "https://www.iso.org/standard/59752.html"
      },
      {
        label: "FDA — Quality Management System Regulation (QMSR) Final Rule",
        url: "https://www.fda.gov/medical-devices/quality-system-qs-regulationmedical-device-current-good-manufacturing-practices-cgmp/quality-management-system-regulation-qmsr"
      }
    ],
    relatedSlugs: [
      "united-states-fda-labeling",
      "mdsap",
      "iso-14971",
      "iso-20417"
    ]
  },
  {
    slug: "iso-14971",
    title: "ISO 14971:2019",
    code: "ISO 14971:2019",
    jurisdiction: "International",
    countryCode: "INTL",
    region: "Global",
    type: "international-standard",
    authority: "International Organization for Standardization (ISO / TC 210)",
    authorityShort: "ISO",
    statusBadge: "In force",
    statusTone: "released",
    lastVerified: "2026",
    summary:
      "International medical device risk management standard defining the risk-control hierarchy, information for safety, warnings, and residual risk disclosures in labeling and IFUs.",
    udiStatusShort: "Risk Traceability",
    udiDetailShort: "Links mislabeling & mix-up hazards to controls",
    udiTone: "standard",
    languageShort: "Global standard",
    languageDetail: "Recognized across all major jurisdictions",
    eifuShort: "Risk-assessed",
    eifuDetail: "Basis for eIFU risk evaluations",
    overview: [
      "ISO 14971:2019 defines the systematic process for identifying hazards, estimating and evaluating associated risks, controlling those risks, and monitoring control effectiveness throughout a medical device's lifecycle.",
      "For labeling teams, ISO 14971 is critical because it establishes the strict three-tier risk-control hierarchy (Clause 7.1): manufacturers must prioritize inherently safe design first, protective measures in the device or manufacturing process second, and 'information for safety' (warnings, cautions, contraindications, and training in labels/IFUs) third.",
      "Every safety warning, contraindication, and residual risk statement printed on a label or IFU must trace back to the Risk Management File, and post-market complaints involving labeling confusion must feed back into risk-control reviews."
    ],
    labelingRequirements: [
      {
        area: "Information for safety hierarchy",
        obligation:
          "Use warnings, label symbols, and IFU cautions as risk controls only after inherently safe design and protective measures have been evaluated; verify effectiveness of safety disclosures.",
        reference: "ISO 14971:2019 Clause 7.1"
      },
      {
        area: "Residual risk disclosure",
        obligation:
          "Disclose clinically significant overall and individual residual risks in the accompanying documentation (IFU) so users can make informed clinical decisions.",
        reference: "ISO 14971:2019 Clause 8"
      },
      {
        area: "Use-related & labeling hazards",
        obligation:
          "Analyze reasonably foreseeable misuse caused by unclear labels, look-alike packaging, illegible fonts, or confusing instructions alongside IEC 62366-1.",
        reference: "ISO 14971:2019 Clauses 5.2–5.4 & ISO/TR 24971:2020 Annex A"
      },
      {
        area: "Verification of labeling risk controls",
        obligation:
          "Verify both implementation (the warning actually appears in final artwork/IFU) and effectiveness (users perceive and understand it) before release.",
        reference: "ISO 14971:2019 Clause 7.2"
      },
      {
        area: "Post-market production & feedback loop",
        obligation:
          "Monitor field complaints, misread labels, and adverse events to update warnings, IFUs, and risk analyses across the product lifecycle.",
        reference: "ISO 14971:2019 Clause 10"
      }
    ],
    udiDetails: {
      summary:
        "ISO 14971 evaluates UDI and barcode scanning failures (such as print contrast degradation or label detachment) as potential traceability and field-safety hazards.",
      issuingAgencies: "Not applicable (risk management process standard)",
      database: "Not applicable (supports Risk Management File traceability)",
      directMarking:
        "Assesses risks of direct-marking durability, biocompatibility, or instrument weakening on reusable devices.",
      keyDeadlines:
        "ISO 14971:2019 (3rd Edition) and EN ISO 14971:2019+A11:2021 (for EU MDR/IVDR harmonization) are fully in force."
    },
    languageAndEifuDetails: {
      summary:
        "Language comprehension and electronic IFU accessibility are treated directly as risk-management factors whenever safety relies on user reading.",
      languageRules: [
        "Poor translations or ambiguous medical terminology introduce use-related hazards that must be mitigated through validated translation reviews."
      ],
      eifuPolicy: [
        "Regional eIFU regulations (including EU (EU) 2021/2226 & 2025/1234, HSA GN-23, and SFDA) explicitly require a documented ISO 14971-style risk assessment before replacing paper IFUs with electronic versions."
      ],
      regionalNotes: [
        "Companion guidance ISO/TR 24971:2020 provides practical examples of crafting effective information for safety and evaluating residual risk disclosures."
      ]
    },
    officialSources: [
      {
        label: "ISO — ISO 14971:2019 Catalog Page",
        url: "https://www.iso.org/standard/72704.html"
      },
      {
        label: "ISO — ISO/TR 24971:2020 Guidance Catalog Page",
        url: "https://www.iso.org/standard/74437.html"
      }
    ],
    relatedSlugs: [
      "iso-20417",
      "iec-62366-1",
      "iso-13485",
      "iso-11607"
    ]
  },
  {
    slug: "iso-11607",
    title: "ISO 11607-1 & -2 (2019 + A1:2023)",
    code: "ISO 11607-1:2019/A1:2023 & -2:2019/A1:2023",
    jurisdiction: "International",
    countryCode: "INTL",
    region: "Global",
    type: "international-standard",
    authority: "International Organization for Standardization (ISO / TC 198)",
    authorityShort: "ISO",
    statusBadge: "A1:2023 Current",
    statusTone: "released",
    lastVerified: "2026",
    summary:
      "Requirements for sterile barrier packaging materials, sterile barrier system identification, process validation, and label adhesion/legibility after terminal sterilization and aging.",
    udiStatusShort: "Barcode Durability",
    udiDetailShort: "Post-sterilization scan & legibility testing",
    udiTone: "standard",
    languageShort: "Global standard",
    languageDetail: "Applies to terminally sterilized devices",
    eifuShort: "Packaging-focused",
    eifuDetail: "Covers sterile barrier & aseptic labels",
    overview: [
      "The ISO 11607 two-part series is the global standard for packaging terminally sterilized medical devices. Part 1 (ISO 11607-1:2019 + A1:2023) specifies requirements for packaging materials, preformed sterile barrier systems, protective packaging, and labeling durability; Part 2 (ISO 11607-2:2019 + A1:2023) covers validation of forming, sealing, and assembly processes.",
      "Labeling is integral to sterile barrier integrity: adhesives, inks, and substrates must never compromise the microbial barrier, leach toxic residues, detach during ethylene oxide (EO), gamma, e-beam, or steam sterilization, or fade across real-time and accelerated shelf-life aging.",
      "ISO 11607-1 also requires usability evaluation for aseptic presentation (ensuring clinical staff can identify the sterile barrier and peel/open it cleanly) and clear visual identification of single or double sterile barrier systems."
    ],
    labelingRequirements: [
      {
        area: "Label legibility & adhesion post-sterilization",
        obligation:
          "Labels and printed inks must remain intact, firmly adhered, and legible after sterilization cycles, distribution simulation, and stability aging through the stated expiry date.",
        reference: "ISO 11607-1 Clause 5.1 & 6.1"
      },
      {
        area: "Chemical compatibility & microbial barrier",
        obligation:
          "Label substrates, coatings, and adhesives applied to sterile barrier systems must not react adversely with packaging films/Tyvek, impair seal strength, or breach microbial barrier integrity.",
        reference: "ISO 11607-1 Clause 5.1.8 & 5.1.9"
      },
      {
        area: "Sterile barrier identification",
        obligation:
          "Packaging must clearly distinguish the sterile barrier system (single or double, with protective packaging inside/outside) in alignment with ISO 15223-1 sterile barrier concepts.",
        reference: "ISO 11607-1 Clause 6.1 & 7"
      },
      {
        area: "Aseptic presentation usability",
        obligation:
          "Documented usability evaluation verifying users can locate opening cues, read critical label details, and present the sterile device aseptically without contamination.",
        reference: "ISO 11607-1 Clause 7"
      },
      {
        area: "Packaging process validation (IQ/OQ/PQ)",
        obligation:
          "Validate sealing, forming, and inline printing/labeling assembly operations under worst-case parameters so label placement never interferes with sterile seals.",
        reference: "ISO 11607-2 Clauses 5.2–5.5"
      }
    ],
    udiDetails: {
      summary:
        "While ISO 11607 does not define UDI data structures, sterile packaging validation must verify that UDI barcodes (AIDC) remain scannable to target ANSI/ISO print grades after sterilization, transit, and shelf-life aging.",
      issuingAgencies: "Applies to any printed GS1/HIBCC/ICCBBA carrier on sterile pouches or cartons",
      database: "Not a database (evidence lives in Packaging Validation Reports)",
      directMarking: "Not applicable (covers packaging systems rather than reusable device marking).",
      keyDeadlines:
        "ISO 11607-1:2019/A1:2023 and ISO 11607-2:2019/A1:2023 are the active editions recognized by FDA, EU MDR (EN ISO 11607), and global regulators."
    },
    languageAndEifuDetails: {
      summary:
        "Sterile barrier labels frequently carry limited physical real estate, making standardized sterile barrier symbols and verified opening cues essential.",
      languageRules: [
        "Peel/open directional cues and sterile barrier identifiers should rely on clear visual indicators supplemented by target-market languages where required."
      ],
      eifuPolicy: [
        "Paper IFUs placed inside outer shelf cartons (outside the sterile barrier) must not damage the sterile pouch during transit; eIFUs can reduce carton bulk where permitted."
      ],
      regionalNotes: [
        "EU MDR Annex I § 23.3 mandates explicit sterile barrier packaging identification, directly linking MDR compliance to ISO 11607-1 and ISO 15223-1."
      ]
    },
    officialSources: [
      {
        label: "ISO — ISO 11607-1:2019 Catalog Page",
        url: "https://www.iso.org/standard/70799.html"
      },
      {
        label: "ISO — ISO 11607-2:2019 Catalog Page",
        url: "https://www.iso.org/standard/70800.html"
      }
    ],
    relatedSlugs: [
      "iso-15223-1",
      "iso-14971",
      "iso-20417",
      "european-union-mdr-ivdr"
    ]
  },
  {
    slug: "iec-60601-1",
    title: "IEC 60601-1 (Edition 3.2)",
    code: "IEC 60601-1:2005+AMD1:2012+AMD2:2020",
    jurisdiction: "International",
    countryCode: "INTL",
    region: "Global",
    type: "international-standard",
    authority: "International Electrotechnical Commission (IEC / SC 62A)",
    authorityShort: "IEC",
    statusBadge: "Ed. 3.2 Active",
    statusTone: "released",
    lastVerified: "2026",
    summary:
      "Core safety standard for medical electrical equipment, setting strict durability tests, nameplate electrical ratings, applied-part markings, warnings, and accompanying document requirements (Clause 7).",
    udiStatusShort: "Equipment Nameplate",
    udiDetailShort: "Coordinates UDI with electrical rating plates",
    udiTone: "standard",
    languageShort: "Global electrical",
    languageDetail: "Applied worldwide for active devices",
    eifuShort: "Permitted w/ controls",
    eifuDetail: "Electronic accompanying docs allowed",
    overview: [
      "IEC 60601-1 (Edition 3.2: 2005 + Amendment 1:2012 + Amendment 2:2020) is the foundational international standard for basic safety and essential performance of medical electrical (ME) equipment and systems. It is accompanied by collateral standards including IEC 60601-1-2 (EMC), IEC 60601-1-6 (Usability), and IEC 60601-1-11 (Home Healthcare).",
      "Clause 7 of IEC 60601-1 imposes rigorous identification, marking, and accompanying-document obligations that test houses (NRTLs and CB Scheme laboratories) inspect directly on physical hardware labels, connectors, fuses, and user/technical manuals.",
      "Every exterior marking must pass standardized legibility distance checks and rub-durability testing (with water, methylated spirit, and isopropyl alcohol) to guarantee electrical warnings and rating plates remain readable after years of clinical cleaning."
    ],
    labelingRequirements: [
      {
        area: "Exterior nameplate & electrical ratings",
        obligation:
          "Manufacturer name/trademark, model/type reference, supply voltage, frequency (Hz), current/power input (VA/W/A), Class II insulation mark, IP ingress rating, and fuse ratings.",
        reference: "IEC 60601-1 Clause 7.2"
      },
      {
        area: "Applied parts & safety markings",
        obligation:
          "Clear identification of Type B, BF, or CF applied parts, defibrillation-proof protection, physiological effects, and mandatory action/warning indicators on chassis and connectors.",
        reference: "IEC 60601-1 Clauses 7.2 & 7.6"
      },
      {
        area: "Legibility & rub-durability testing",
        obligation:
          "Exterior markings must be clearly legible by an operator with normal/corrected vision at 1 m distance (or normal operating position) and survive 15-second solvent rub tests without smearing or lifting.",
        reference: "IEC 60601-1 Clauses 7.1.2 & 7.1.3"
      },
      {
        area: "Instructions for Use (Clause 7.9.2)",
        obligation:
          "Detailed clinical operating instructions, intended use, safety warnings, cleaning/disinfection procedures, EMC tables (per 60601-1-2), and explanation of all markings/symbols on the unit.",
        reference: "IEC 60601-1 Clause 7.9.2"
      },
      {
        area: "Technical Description (Clause 7.9.3)",
        obligation:
          "Service and installation information including electrical ratings, fuse replacement specs, environmental transport/storage ranges, circuit diagrams/parts lists, and preventative maintenance intervals.",
        reference: "IEC 60601-1 Clause 7.9.3"
      }
    ],
    udiDetails: {
      summary:
        "IEC 60601-1 does not establish UDI coding rules, but chassis rating plates must accommodate statutory UDI-DI/serial-number carriers alongside electrical ratings without degrading legibility.",
      issuingAgencies: "Compatible with GS1, HIBCC, ICCBBA carriers on chassis nameplates",
      database: "Not a database (verified during CB Scheme / NRTL safety testing)",
      directMarking:
        "Durable etched, laser-marked, or solvent-resistant rating plates satisfy both Clause 7.1.3 durability and UDI direct marking.",
      keyDeadlines:
        "IEC 60601-1 Edition 3.2 (with Amd 2:2020) is actively enforced by FDA, EU, Canada, Japan, and CB Scheme certification bodies."
    },
    languageAndEifuDetails: {
      summary:
        "Accompanying documents must be written in a language acceptable to the intended operator and regulatory jurisdiction, with clear separation between operator IFUs and service technical descriptions.",
      languageRules: [
        "All warning statements, on-screen alarms, and accompanying documents must match target-market language rules.",
        "For home healthcare equipment (IEC 60601-1-11), instructions and labels must be written in plain lay-user language tested for comprehension."
      ],
      eifuPolicy: [
        "IEC 60601-1 permits accompanying documents to be provided electronically (e.g., PDF or embedded display) when evaluated in risk management and permitted by local national regulations."
      ],
      regionalNotes: [
        "IVD laboratory analyzers generally follow IEC 61010-1 and IEC 61010-2-101 rather than IEC 60601-1."
      ]
    },
    officialSources: [
      {
        label: "IEC Webstore — IEC 60601-1 Consolidated Edition 3.2",
        url: "https://webstore.iec.ch/en/publication/67497"
      },
      {
        label: "FDA — Recognized Consensus Standards (IEC 60601-1)",
        url: "https://www.accessdata.fda.gov/scripts/cdrh/cfdocs/cfStandards/search.cfm"
      }
    ],
    relatedSlugs: [
      "iso-20417",
      "iec-62366-1",
      "iec-62304",
      "iso-14971"
    ]
  },
  {
    slug: "iec-62304",
    title: "IEC 62304 (2006 + A1:2015)",
    code: "IEC 62304:2006/AMD1:2015",
    jurisdiction: "International",
    countryCode: "INTL",
    region: "Global",
    type: "international-standard",
    authority: "International Electrotechnical Commission (IEC / SC 62A)",
    authorityShort: "IEC",
    statusBadge: "In force",
    statusTone: "released",
    lastVerified: "2026",
    summary:
      "Medical device software lifecycle standard governing SaMD and embedded SiMD configuration management, software release versioning, and synchronization with e-labeling and UDI-PI.",
    udiStatusShort: "Software UDI-PI",
    udiDetailShort: "Links software version to UDI-PI & About screen",
    udiTone: "standard",
    languageShort: "Global software",
    languageDetail: "Applies to SaMD & embedded SiMD",
    eifuShort: "Embedded e-labeling",
    eifuDetail: "In-app About & digital IFU alignment",
    overview: [
      "IEC 62304 (2006 + Amendment 1:2015) defines life cycle processes for the development, maintenance, risk management, configuration management, and problem resolution of medical device software—covering both Software as a Medical Device (SaMD) and Software in a Medical Device (SiMD).",
      "For labeling and regulatory affairs teams, IEC 62304 governs how software release versions are uniquely identified, controlled, and synchronized with external packaging, in-app 'About' screens, digital instructions for use, and UDI Production Identifiers (UDI-PI).",
      "Whenever a software update changes clinical functionality, safety characteristics, or operating-system compatibility, configuration management and maintenance rules require evaluating whether the UDI-DI, UDI-PI, labeling, and IFU revision must update in lockstep."
    ],
    labelingRequirements: [
      {
        area: "Unique software release identification",
        obligation:
          "Assign a unique, documented version identifier to every released software build (Clause 5.8.4 & Clause 8.1) and display it clearly in the user interface or accompanying labeling.",
        reference: "IEC 62304 Clauses 5.8.4 & 8.1"
      },
      {
        area: "Configuration management & labeling sync",
        obligation:
          "Place user documentation, e-labeling, and embedded UI strings under formal configuration control so released software always ships with matching instructions.",
        reference: "IEC 62304 Clause 8.1–8.2"
      },
      {
        area: "Software maintenance & anomaly disclosure",
        obligation:
          "Evaluate residual software anomalies before release and communicate known limitations, cybersecurity updates, or workarounds in release notes or accompanying labeling.",
        reference: "IEC 62304 Clauses 5.8.2–5.8.3 & 6.2"
      },
      {
        area: "IT environment & SOUP compatibility",
        obligation:
          "Specify required hardware, operating systems, browser versions, network prerequisites, and cybersecurity conditions in accompanying documentation (complemented by IEC 81001-5-1).",
        reference: "IEC 62304 Clause 5.2 & 5.8"
      },
      {
        area: "Problem resolution & field safety notices",
        obligation:
          "Inform users and regulators promptly when software defects impact safety, linking problem reports to updated labeling or software patches.",
        reference: "IEC 62304 Clause 9"
      }
    ],
    udiDetails: {
      summary:
        "For standalone SaMD, regulators (FDA, EU MDR, TGA, HSA) require the UDI to be displayed electronically (e.g., on an 'About' or startup screen) with the software version serving as the UDI-PI; major changes trigger a new UDI-DI.",
      issuingAgencies: "GS1, HIBCC, ICCBBA (for SaMD UDI-DI + version UDI-PI)",
      database: "GUDID, EUDAMED, AusUDID, SMDR, IMDIS (electronic UDI display rules)",
      directMarking:
        "Replaced for SaMD by easily accessible plain-text electronic UDI display inside the software interface.",
      keyDeadlines:
        "IEC 62304:2006+A1:2015 is globally recognized; IEC 82304-1 (standalone health software) and IEC 81001-5-1 (cybersecurity) apply alongside it."
    },
    languageAndEifuDetails: {
      summary:
        "Software user interfaces, error messages, and embedded eIFUs are legally treated as medical device labeling and must match target-market language rules.",
      languageRules: [
        "UI text, clinical prompts, alarm messages, and in-app help screens must be localized and verified in the required language(s) of each marketed jurisdiction.",
        "Ensure localized software strings are version-locked to the corresponding translated IFU."
      ],
      eifuPolicy: [
        "Electronic IFUs accessed directly from within SaMD interfaces are widely accepted globally, provided the displayed IFU matches the exact installed software version and offline/paper backup rules are respected."
      ],
      regionalNotes: [
        "In Australia (EP 13B) and EU MDR (Annex VI Part C § 6.5), software version display and UDI-DI triggers for software updates are explicitly audited."
      ]
    },
    officialSources: [
      {
        label: "IEC Webstore — IEC 62304 Consolidated Edition 1.1",
        url: "https://webstore.iec.ch/en/publication/22794"
      },
      {
        label: "IMDRF — Software as a Medical Device (SaMD) Working Group",
        url: "https://www.imdrf.org/working-groups/software-medical-device-samd"
      }
    ],
    relatedSlugs: [
      "iec-62366-1",
      "iso-14971",
      "iso-20417",
      "iec-60601-1"
    ]
  },
  {
    slug: "iec-62366-1",
    title: "IEC 62366-1 (2015 + A1:2020)",
    code: "IEC 62366-1:2015/AMD1:2020",
    jurisdiction: "International",
    countryCode: "INTL",
    region: "Global",
    type: "international-standard",
    authority: "International Electrotechnical Commission (IEC / SC 62A)",
    authorityShort: "IEC",
    statusBadge: "In force",
    statusTone: "released",
    lastVerified: "2026",
    summary:
      "Usability engineering (human factors) standard explicitly treating labels, outer packaging, symbols, and instructions for use as integral parts of the medical device user interface.",
    udiStatusShort: "Interface Legibility",
    udiDetailShort: "Evaluates user comprehension of labels & IDs",
    udiTone: "standard",
    languageShort: "User-centric",
    languageDetail: "Matches language & reading level to users",
    eifuShort: "Evaluated in HFE",
    eifuDetail: "Tests eIFU findability & navigation",
    overview: [
      "IEC 62366-1 (2015 + Amendment 1:2020) specifies a structured usability engineering (human factors) process to analyze, design, verify, and validate the user interface of a medical device in order to minimize use-related risks.",
      "Critically, IEC 62366-1 defines 'accompanying documentation'—including device labels, outer packaging, quick reference guides, symbols, and instructions for use—as an integral part of the user interface. A device cannot pass summative human factors validation if representative users misread dosages, overlook warnings, or fail to execute critical steps from the IFU.",
      "IEC 62366-1 works tightly with ISO 14971 (risk management) and FDA's Human Factors Engineering guidance, requiring formative and summative usability testing with representative healthcare or lay users."
    ],
    labelingRequirements: [
      {
        area: "Labels & IFU as user interface",
        obligation:
          "Include packaging graphics, labels, symbols, quick-start cards, and IFUs inside the User Interface Specification and Use-Related Risk Analysis.",
        reference: "IEC 62366-1 Clauses 3.26, 5.3–5.4 & 5.6"
      },
      {
        area: "Intended user & use environment profile",
        obligation:
          "Tailor label typography, contrast, layout, and IFU reading level to real-world user characteristics (such as older lay users, gloved clinicians, or low-light emergency rooms).",
        reference: "IEC 62366-1 Clause 5.1"
      },
      {
        area: "Hazard-related use scenarios",
        obligation:
          "Identify critical tasks where label misinterpretation (such as wrong catheter size, expired sterile pouch, or incorrect reagent volume) could result in patient harm.",
        reference: "IEC 62366-1 Clauses 5.3–5.4"
      },
      {
        area: "Formative & summative usability evaluation",
        obligation:
          "Test draft and production-equivalent labels, packaging, and IFUs with representative users to demonstrate safe, effective use without critical use errors.",
        reference: "IEC 62366-1 Clauses 5.7–5.9"
      },
      {
        area: "Packaging & symbol comprehension",
        obligation:
          "Verify that non-standard symbols, warning icons, and peel/open packaging instructions are accurately understood by intended users without confusion.",
        reference: "IEC 62366-1 Clause 5.9 & IEC/TR 62366-2"
      }
    ],
    udiDetails: {
      summary:
        "Human factors evaluations verify that UDI barcodes and human-readable lot/expiry identifiers are visually distinct, easily located, and not confused with catalogue or serial numbers during clinical workflows.",
      issuingAgencies: "Not applicable (human factors engineering standard)",
      database: "Not applicable (documented in Usability Engineering File)",
      directMarking:
        "Evaluates readability and contrast of direct-marked identifiers on reusable instruments.",
      keyDeadlines:
        "IEC 62366-1:2015+A1:2020 is globally recognized by FDA, EU MDR/IVDR, TGA, Health Canada, and PMDA."
    },
    languageAndEifuDetails: {
      summary:
        "Usability testing must evaluate labeling in the language and format matching actual clinical or home use, including any digital IFU retrieval steps.",
      languageRules: [
        "Readability, plain-language structure, and unambiguous clinical terminology are essential for lay-user and home-care IFUs.",
        "Avoid overcrowded multilingual labels that shrink critical size, expiry, or sterile warnings below readable contrast thresholds."
      ],
      eifuPolicy: [
        "When an eIFU is used, summative human factors evaluations should confirm users can locate the access URL/QR code on the label and navigate to critical warnings without delay."
      ],
      regionalNotes: [
        "FDA's 'Applying Human Factors and Usability Engineering to Medical Devices' guidance closely parallels IEC 62366-1 and places special emphasis on validating final production labeling."
      ]
    },
    officialSources: [
      {
        label: "IEC Webstore — IEC 62366-1 Consolidated Edition 1.1",
        url: "https://webstore.iec.ch/en/publication/67308"
      },
      {
        label: "FDA — Applying Human Factors and Usability Engineering Guidance",
        url: "https://www.fda.gov/regulatory-information/search-fda-guidance-documents/applying-human-factors-and-usability-engineering-medical-devices"
      }
    ],
    relatedSlugs: [
      "iso-14971",
      "iso-20417",
      "iec-62304",
      "iso-11607"
    ]
  },
  {
    slug: "gs1-general-specifications",
    title: "GS1 General Specifications (Healthcare UDI)",
    code: "GS1 General Specifications",
    jurisdiction: "International",
    countryCode: "INTL",
    region: "Global",
    type: "international-standard",
    authority: "GS1 (Accredited Global UDI Issuing Agency)",
    authorityShort: "GS1",
    statusBadge: "In force",
    statusTone: "released",
    lastVerified: "2026",
    summary:
      "Global barcode and UDI technical standard defining GTIN-14 as UDI-DI, Application Identifiers for UDI-PI, GS1 DataMatrix / GS1-128 symbologies, and HRI formatting.",
    udiStatusShort: "Primary UDI Standard",
    udiDetailShort: "Accredited across FDA, EU, TGA, PMDA, NMPA, SFDA",
    udiTone: "standard",
    languageShort: "Machine & HRI",
    languageDetail: "Numeric AI structure across all markets",
    eifuShort: "Supports GS1 Digital Link",
    eifuDetail: "Enables barcode-to-eIFU scanning (e.g., Japan)",
    overview: [
      "The GS1 General Specifications define the world's most widely adopted Unique Device Identification (UDI) syntax and barcode standards. GS1 is an accredited or designated UDI issuing agency across nearly every regulated medical device market—including the United States (FDA), European Union (MDR/IVDR), Australia (TGA), Japan (MHLW/PMDA), China (NMPA), South Korea (MFDS), Brazil (ANVISA), Singapore (HSA), and Saudi Arabia (SFDA).",
      "Under GS1 Healthcare rules, a device's Global Trade Item Number (GTIN, encoded as 14 digits under Application Identifier (01)) serves as the UDI-DI, while dynamic production attributes—such as expiration date (17), batch/lot number (10), serial number (21), and manufacturing date (11)—serve as the UDI-PI.",
      "The specifications also establish strict rules for barcode symbology selection (such as GS1 DataMatrix and GS1-128), ISO/IEC print quality grading, Human Readable Interpretation (HRI) placement, and GS1 Global Model Number (GMN) allocation for EU Basic UDI-DI."
    ],
    labelingRequirements: [
      {
        area: "UDI-DI via GTIN — AI (01)",
        obligation:
          "Assign a unique Global Trade Item Number (14-digit GTIN) for each device model and each packaging hierarchy level (unit of use, inner box, shelf carton, case).",
        reference: "GS1 General Specifications § 2.1 & § 4.13"
      },
      {
        area: "UDI-PI via Application Identifiers",
        obligation:
          "Encode dynamic production data using standardized AIs: (11) Production Date YYMMDD, (17) Expiration Date YYMMDD, (10) Batch/Lot Number, and (21) Serial Number.",
        reference: "GS1 General Specifications § 3.2"
      },
      {
        area: "Barcode symbologies (AIDC)",
        obligation:
          "Use GS1 DataMatrix (2D, required for small packages and direct part marking, encoded with leading FNC1) or GS1-128 (linear 1D) meeting minimum X-dimension and quiet-zone rules.",
        reference: "GS1 General Specifications § 5.4 & § 5.7"
      },
      {
        area: "Human Readable Interpretation (HRI)",
        obligation:
          "Print parenthesized AIs—such as (01)00840000000019(17)280630(10)LOT2026—legibly adjacent to the barcode; parentheses appear in HRI text only, never encoded inside the barcode string.",
        reference: "GS1 General Specifications § 4.14"
      },
      {
        area: "EU Basic UDI-DI (GMN)",
        obligation:
          "Use the GS1 Global Model Number (GMN, AI 8013) to generate compliant Basic UDI-DI identifiers for EU MDR/IVDR certificates and EUDAMED grouping (not printed on retail labels).",
        reference: "GS1 General Specifications § 2.1.13"
      },
      {
        area: "Print quality verification",
        obligation:
          "Verify printed 1D/2D symbols against ISO/IEC 15415 (2D) or ISO/IEC 15416 (1D) grading standards (typically Grade 1.5 / C or higher) at label release.",
        reference: "GS1 General Specifications § 5.12"
      }
    ],
    udiDetails: {
      summary:
        "GS1 provides a single harmonized UDI carrier architecture that satisfies multi-market regulatory databases simultaneously when GTIN allocation rules and database-specific attributes are managed consistently.",
      issuingAgencies: "GS1 Global Office & 110+ local GS1 Member Organizations",
      database: "Verified by GUDID, EUDAMED, AusUDID, KikiDB, NMPA UDID, IMDIS, SIUD, Saudi-DI, SMDR",
      directMarking:
        "GS1 DataMatrix (ECC 200) is the standard carrier for Direct Part Marking (DPM) on reusable surgical instruments, verified to ISO/IEC 29158.",
      keyDeadlines:
        "Updated annually by GS1; verify GTIN Allocation Rules for Healthcare whenever device specifications, sterility, or package quantities change."
    },
    languageAndEifuDetails: {
      summary:
        "GS1's numeric Application Identifiers and HRI format are language-independent, enabling a single barcode block to serve global multi-market packaging.",
      languageRules: [
        "Note the distinction between barcode AI date format (YYMMDD inside AI (17)/(11)) and standalone label date format required by FDA/ISO (YYYY-MM-DD outside the HRI string).",
        "When space is constrained, GS1 defines non-HRI text and stacked HRI formatting rules so clinicians can still read lot and expiry dates manually."
      ],
      eifuPolicy: [
        "In Japan, GS1-128 / GS1 DataMatrix barcodes on outer packaging directly power PMDA's mandatory smartphone-to-eIFU lookup workflow.",
        "GS1 Digital Link URI syntax enables a single 2D code to resolve to both UDI data and web-hosted eIFUs where permitted by regulators."
      ],
      regionalNotes: [
        "Never reuse a healthcare GTIN for a different device—GS1 Healthcare GTIN Allocation Rules prohibit GTIN reuse permanently."
      ]
    },
    officialSources: [
      {
        label: "GS1 — GS1 General Specifications",
        url: "https://www.gs1.org/standards/barcodes-epcrfid-id-keys/gs1-general-specifications"
      },
      {
        label: "GS1 — Healthcare UDI Implementation Portal",
        url: "https://www.gs1.org/industries/healthcare/udi"
      }
    ],
    relatedSlugs: [
      "united-states-fda-labeling",
      "european-union-mdr-ivdr",
      "japan-pmda-pmd-act",
      "australia-tga-essential-principles"
    ]
  },
  {
    slug: "mdsap",
    title: "MDSAP (Medical Device Single Audit Program)",
    code: "MDSAP Audit Model (ISO 13485 + 5 Jurisdictions)",
    jurisdiction: "International",
    countryCode: "INTL",
    region: "Global",
    type: "international-standard",
    authority: "MDSAP Regulatory Authority Council (FDA, Health Canada, TGA, ANVISA, MHLW/PMDA)",
    authorityShort: "MDSAP",
    statusBadge: "In force",
    statusTone: "released",
    lastVerified: "2026",
    summary:
      "Single ISO 13485-based QMS audit accepted by the United States, Canada, Australia, Brazil, and Japan—verifying country-specific labeling, UDI, and marketing authorization controls in one audit.",
    udiStatusShort: "Multi-Market Audited",
    udiDetailShort: "Audits US, AU, BR & JP UDI QMS controls",
    udiTone: "standard",
    languageShort: "5-Market Scope",
    languageDetail: "Verifies EN, FR, PT & JP market rules",
    eifuShort: "Audited per Market",
    eifuDetail: "Checks local eIFU compliance per country",
    overview: [
      "The Medical Device Single Audit Program (MDSAP) allows a single recognized Auditing Organization to conduct one comprehensive Quality Management System audit covering ISO 13485:2016 plus the specific regulatory requirements of five participating authorities: the U.S. FDA, Health Canada, Australia's TGA, Brazil's ANVISA, and Japan's MHLW/PMDA.",
      "Participation in MDSAP is mandatory for manufacturers seeking or maintaining Health Canada Class II–IV Medical Device Licences, and MDSAP audit reports are accepted by FDA (in lieu of routine surveillance inspections), TGA, ANVISA, and MHLW/PMDA—with the European Union, UK MHRA, and WHO participating as Official Observers and additional regulators participating as Affiliate Members.",
      "For labeling teams, the MDSAP Audit Approach explicitly tests whether the manufacturer's QMS tracks jurisdiction-specific labeling, language, UDI, registration numbers, and pre-release inspection controls across every participating market where the device is sold."
    ],
    labelingRequirements: [
      {
        area: "United States (FDA QMSR / Part 801 / 830)",
        obligation:
          "Audits QMSR labeling and packaging inspection/separation controls (21 CFR § 820.45), UDI carrier accuracy, GUDID submissions, and YYYY-MM-DD date formatting.",
        reference: "MDSAP Audit Model — US Specifics"
      },
      {
        area: "Canada (SOR/98-282 Sec. 21–23)",
        obligation:
          "Audits valid Class II–IV licences, bilingual English/French public-use labeling, manufacturer details, and eIFU compliance for non-general-public devices.",
        reference: "MDSAP Audit Model — Canada Specifics"
      },
      {
        area: "Australia (TGA EP 13 & Reg. 10.2)",
        obligation:
          "Audits ARTG inclusion, Australian Sponsor details supplied with devices, Essential Principle 13 content, Patient Implant Cards, and AusUDID readiness.",
        reference: "MDSAP Audit Model — Australia Specifics"
      },
      {
        area: "Brazil (ANVISA RDC 751/830 & 591)",
        obligation:
          "Audits Brazilian Registration Holder (BRH) labeling, Portuguese instructions for use, Technical Manager particulars, and SIUD/UDI compliance.",
        reference: "MDSAP Audit Model — Brazil Specifics"
      },
      {
        area: "Japan (PMD Act & MHLW Ord. 169)",
        obligation:
          "Audits MAH statutory Japanese labeling coordination, PMDA e-IFU publication accuracy, GS1 UDI barcoding, and Ordinance 169 QMS document controls.",
        reference: "MDSAP Audit Model — Japan Specifics"
      }
    ],
    udiDetails: {
      summary:
        "MDSAP auditors sample live Device Master/Medical Device Files and finished inventory to verify that UDI assignment, barcode print verification, and regulator database uploads align with each target country's active mandate.",
      issuingAgencies: "Audits compliance with GS1, HIBCC, ICCBBA per participating jurisdiction",
      database: "Verifies QMS submission processes for GUDID, AusUDID, SIUD, and KikiDB",
      directMarking:
        "Audits direct-marking validation and traceability procedures where required by participating regulators.",
      keyDeadlines:
        "MDSAP Audit Model updates continuously to reflect participating-country milestones, including FDA QMSR (Feb 2026) and TGA AusUDID (Jul 2026)."
    },
    languageAndEifuDetails: {
      summary:
        "MDSAP audits confirm that country-specific language rules and eIFU eligibility limits are embedded in design transfer, labeling release, and change-control SOPs.",
      languageRules: [
        "Auditors verify that shipping controls prevent English-only labels from entering markets requiring French (Canada public), Portuguese (Brazil), or Japanese (Japan) statutory labels.",
        "Translation verification records must be traceable inside the Medical Device File for every participating market."
      ],
      eifuPolicy: [
        "Because eIFU rules vary sharply across the five MDSAP countries (mandatory pro-use in Japan vs. pro-use permitted in US/Canada/Australia/Brazil), QMS change controls must map paper vs. eIFU rules per SKU and market."
      ],
      regionalNotes: [
        "MDSAP uses a standardized 1-to-5 nonconformity grading scale; systemic labeling mix-ups or unapproved marketing-authorization labeling changes can trigger escalated grades and 5-day regulatory notifications."
      ]
    },
    officialSources: [
      {
        label: "FDA — Medical Device Single Audit Program (MDSAP) Hub",
        url: "https://www.fda.gov/medical-devices/cdrh-international-programs/medical-device-single-audit-program-mdsap"
      },
      {
        label: "MDSAP — Audit Model & Companion Document (FDA)",
        url: "https://www.fda.gov/medical-devices/medical-device-single-audit-program-mdsap/mdsap-audit-procedures-and-forms"
      }
    ],
    relatedSlugs: [
      "iso-13485",
      "united-states-fda-labeling",
      "canada-health-canada-mdr",
      "australia-tga-essential-principles"
    ]
  }
];

export function getStandardBySlug(slug: string): StandardEntry | undefined {
  return STANDARDS_DATA.find((item) => item.slug === slug);
}

export function getAdjacentStandards(slug: string): {
  previous: StandardEntry | null;
  next: StandardEntry | null;
} {
  const index = STANDARDS_DATA.findIndex((item) => item.slug === slug);
  if (index === -1) return { previous: null, next: null };

  return {
    previous: index > 0 ? STANDARDS_DATA[index - 1] : null,
    next: index < STANDARDS_DATA.length - 1 ? STANDARDS_DATA[index + 1] : null,
  };
}

export function getRelatedStandards(entry: StandardEntry): StandardEntry[] {
  return entry.relatedSlugs
    .map((slug) => getStandardBySlug(slug))
    .filter((item): item is StandardEntry => Boolean(item));
}
