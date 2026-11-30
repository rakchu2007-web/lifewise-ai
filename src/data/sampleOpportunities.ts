import type { ChecklistItem, OpportunityCategory } from "../types/journey";

export interface SampleLearningResource {
  id: string;
  title: string;
  track: "IT & Software" | "Data & Excel" | "Commerce & Finance" | "Core & Operations" | "Communication & Readiness";
  provider: string;
  cost: "Free Sample Resource" | "Free Audit / Low-Cost Sample";
  format: string;
  deviceFriendly: string;
  summary: string;
  languages: string;
}

export const SAMPLE_LEARNING_RESOURCES: SampleLearningResource[] = [
  {
    id: "res-1",
    title: "HTML, CSS & Responsive Web Foundations",
    track: "IT & Software",
    provider: "Sample Track (e.g., freeCodeCamp / MDN Open Docs)",
    cost: "Free Sample Resource",
    format: "Self-paced interactive exercises",
    deviceFriendly: "Laptop or college lab; theory readable on smartphone",
    summary: "Build 3 small static pages to demonstrate foundational web skills for junior frontend or support roles.",
    languages: "English + community subtitles in Tamil/Hindi",
  },
  {
    id: "res-2",
    title: "Python & Problem-Solving Basics (NPTEL / SWAYAM Style)",
    track: "IT & Software",
    provider: "Sample Academic Open Courseware Category",
    cost: "Free Sample Resource",
    format: "Video lectures + weekly practice sheets",
    deviceFriendly: "Smartphone video + Replit/college lab coding",
    summary: "Structured university-level programming fundamentals suitable for Indian degree students transitioning to tech.",
    languages: "English with regional transcripts where offered",
  },
  {
    id: "res-3",
    title: "SQL, Spreadsheets & Practical Business Reporting",
    track: "Data & Excel",
    provider: "Sample Open Analytics Curriculum",
    cost: "Free Sample Resource",
    format: "Hands-on formulas, Pivot Tables & SQL queries",
    deviceFriendly: "Google Sheets mobile app + desktop practice",
    summary: "Core toolkit for MIS executive, operations analyst, and entry-level data roles across Indian cities.",
    languages: "English, Hindi, and Tamil tutorials widely available",
  },
  {
    id: "res-4",
    title: "Accounting Essentials, GST Basics & Tally Workflow",
    track: "Commerce & Finance",
    provider: "Sample Vocational Finance Track",
    cost: "Free Audit / Low-Cost Sample",
    format: "Case studies + ledger practice exercises",
    deviceFriendly: "Best on shared PC or college commerce lab",
    summary: "Practical bookkeeping and spreadsheet skills aligned with junior accounts executive roles for B.Com graduates.",
    languages: "English, Hindi, Tamil",
  },
  {
    id: "res-5",
    title: "CAD Fundamentals & Quality Control Documentation",
    track: "Core & Operations",
    provider: "Sample Core Engineering Skill Track",
    cost: "Free Sample Resource",
    format: "2D/3D drafting basics + shop-floor quality templates",
    deviceFriendly: "College CAD lab + smartphone blueprint videos",
    summary: "Helps mechanical and diploma graduates bridge classroom theory with manufacturing or QA intern expectations.",
    languages: "English, Tamil, Hindi",
  },
  {
    id: "res-6",
    title: "Everyday Spoken English & Interview Clarity Drills",
    track: "Communication & Readiness",
    provider: "Sample Peer & Self-Practice Framework",
    cost: "Free Sample Resource",
    format: "10-minute daily voice recording + STAR answer templates",
    deviceFriendly: "100% Smartphone friendly",
    summary: "Step-by-step method to speak confidently about projects and education without memorizing robotic scripts.",
    languages: "Designed for Tamil, Hindi, and regional-medium learners",
  },
];

export const DEFAULT_OPPORTUNITY_CATEGORIES: OpportunityCategory[] = [
  {
    id: "opp-it-entry",
    category: "Entry-Level Software, QA & IT Support",
    typicalRoles: [
      "Junior Web Developer Intern",
      "Manual QA / Software Testing Trainee",
      "IT Service Desk / Technical Support Associate",
    ],
    entrySkills: ["HTML/CSS/JS or Python basics", "SQL fundamentals", "Bug reporting & clear written communication"],
    whereToLook: "Official company career pages, college placement cells, verified internship portals, and National Apprenticeship portals",
    sampleGuidanceNote: "Sample category for exploration — always confirm actual openings and eligibility directly on official employer websites.",
  },
  {
    id: "opp-data-ops",
    category: "Data Reporting, MIS & Business Operations",
    typicalRoles: [
      "MIS Executive Trainee",
      "Junior Data / Operations Analyst",
      "Catalog & Marketplace Operations Associate",
    ],
    entrySkills: ["Excel / Google Sheets (VLOOKUP, Pivot Tables)", "Basic SQL", "Attention to detail & reporting"],
    whereToLook: "E-commerce, logistics, fintech, and regional SME career boards",
    sampleGuidanceNote: "Sample category for exploration — verify specific skill tests and dates on official portals.",
  },
  {
    id: "opp-finance-admin",
    category: "Accounts, Banking & Back-Office Support",
    typicalRoles: [
      "Junior Accounts Executive",
      "GST & Billing Assistant",
      "Banking Operations / KYC Associate",
    ],
    entrySkills: ["Accounting fundamentals", "Tally / Excel familiarity", "Customer & document accuracy"],
    whereToLook: "CA firms, regional MSMEs, official bank recruitment notifications, and campus drives",
    sampleGuidanceNote: "Sample category for exploration — never rely on unofficial exam alerts; verify directly with official institutions.",
  },
  {
    id: "opp-core-apprentice",
    category: "Core Engineering & Industrial Apprenticeship",
    typicalRoles: [
      "Graduate Apprentice Trainee (GAT)",
      "Junior Quality Inspection Engineer",
      "CAD Drafting / Production Support Intern",
    ],
    entrySkills: ["Technical drawing / CAD basics", "Quality documentation", "Safety & process discipline"],
    whereToLook: "Official apprenticeship portals (NATS), manufacturing hubs, and campus industry partnerships",
    sampleGuidanceNote: "Sample category for exploration — confirm official registration windows and eligibility criteria on government/company portals.",
  },
];

export const DEFAULT_PREPARATION_CHECKLIST: ChecklistItem[] = [
  {
    id: "chk-1",
    group: "Resume & Profile",
    task: "Build a clean 1-page ATS-friendly resume with education, 2 small projects, and clear contact details",
    tip: "Avoid heavy graphics or multi-column templates; keep action verbs simple and honest.",
    completed: false,
  },
  {
    id: "chk-2",
    group: "Resume & Profile",
    task: "Create or update a professional LinkedIn and GitHub/Portfolio link showing your real work",
    tip: "Even 2 well-documented mini projects or sample Excel sheets stand out strongly for freshers.",
    completed: false,
  },
  {
    id: "chk-3",
    group: "Skills & Projects",
    task: "Complete one small end-to-end mini project you can explain in 2 minutes",
    tip: "Be ready to explain what problem it solves, what broke while building it, and how you fixed it.",
    completed: false,
  },
  {
    id: "chk-4",
    group: "Skills & Projects",
    task: "Practice 15 minutes of basic aptitude and logical reasoning 4 days a week",
    tip: "Focus on percentages, ratios, basic SQL/logic puzzles, and reading comprehension.",
    completed: false,
  },
  {
    id: "chk-5",
    group: "Interview & Aptitude",
    task: "Record and review a 60-second 'Tell me about yourself' answer on your phone",
    tip: "Structure it as: Education -> Skills/Project you built -> Role you are eager to contribute to.",
    completed: false,
  },
  {
    id: "chk-6",
    group: "Interview & Aptitude",
    task: "Keep digital copies of marksheets, ID proof, and project links neatly in one folder",
    tip: "Having documents ready reduces last-minute panic when genuine interview calls arrive.",
    completed: false,
  },
];
