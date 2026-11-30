import type { JourneyState } from "../types/journey";

export interface SampleJourneyPreset {
  id: string;
  label: string;
  subtitle: string;
  languageTag: string;
  highlight: string;
  state: Omit<JourneyState, "hasSelectedLanguage" | "lastSavedAt">;
}

export const SAMPLE_JOURNEYS: SampleJourneyPreset[] = [
  {
    id: "karthik-madurai-it",
    label: "Karthik · Final-Year B.Sc CS",
    subtitle: "Madurai · Tanglish · Wants IT job without owning a personal laptop",
    languageTag: "Tanglish",
    highlight: "Demonstrates Continuity Engine rerouting from laptop coding to college-lab + mobile learning",
    state: {
      language: "tanglish",
      activeSampleId: "karthik-madurai-it",
      readyForRoadmap: true,
      profile: {
        name: "Karthik",
        educationLevel: "Final-Year Undergraduate",
        degreeOrField: "B.Sc Computer Science",
        careerInterest: "Entry-level IT / Junior Web & QA Support Role",
        difficulties: [
          "Unsure which IT skills employers expect from freshers",
          "No personal laptop at home (uses smartphone + college lab)",
          "Low confidence speaking English in interviews",
        ],
        locationOrContext: "Madurai, Tamil Nadu (Tier-2 city)",
        weeklyHours: "10–12 hours per week around semester classes",
        detectedLanguage: "Tamil + English (Tanglish)",
      },
      messages: [
        {
          id: "k-m1",
          role: "assistant",
          text: "Hi! Welcome to LIFEWISE AI. Tell me what you need help with. Ungalukku enna career help venum nu free-aa sollunga.",
          spokenText: "Hi! Welcome to LIFEWISE AI. Tell me what you need help with.",
          timestamp: "10:00 AM",
        },
        {
          id: "k-m2",
          role: "user",
          text: "Naan final year B.Sc CS student in Madurai. Enakku IT job venum, aana enna skills padikkanum nu theriyala.",
          timestamp: "10:01 AM",
          inputMode: "voice",
          confidence: 0.91,
        },
        {
          id: "k-m3",
          role: "assistant",
          text: "Super Karthik! Final year-la ippo start panrathu correct time. Oru chinna kelvi: ungalukku daily practice panna personal laptop irukka, illa smartphone + college lab thaan use panreengala?",
          spokenText:
            "Super Karthik! Starting in final year is the right time. Quick question: do you have a personal laptop for daily practice, or do you mainly use a smartphone and your college lab?",
          timestamp: "10:01 AM",
          suggestedQuickReplies: [
            "Laptop illa, smartphone & college lab thaan",
            "Personal laptop irukku",
            "Coding romba hard-aa irukku",
          ],
        },
        {
          id: "k-m4",
          role: "user",
          text: "Laptop illa, smartphone and college lab daily 1 hour use panna mudiyum. English interview-um konjam bayamaa irukku.",
          timestamp: "10:02 AM",
          inputMode: "voice",
          confidence: 0.88,
        },
        {
          id: "k-m5",
          role: "assistant",
          text: "Purinjiduchu! Laptop illaama kooda clear-aa prepare aagalam. Ungalukku phone + college lab-kku suit aagura 8-week IT Job & QA Foundation Roadmap ready pannirukken. Roadmap tab-la check panni approve pannunga!",
          spokenText:
            "I understand completely. Even without a personal laptop, you can prepare effectively. I have built an 8-week IT and QA Foundation Roadmap tailored for your smartphone and college lab schedule.",
          timestamp: "10:03 AM",
        },
      ],
      roadmap: {
        id: "rm-karthik",
        title: "8-Week IT & QA Entry-Level Foundation Roadmap",
        targetRole: "Junior Web Support / QA Testing Trainee",
        summary:
          "Tailored for a final-year B.Sc CS student balancing college classes, using smartphone micro-lessons at home and 1-hour college lab sessions for hands-on practice.",
        estimatedDuration: "8 Weeks (10 hrs/week)",
        nextRecommendedAction:
          "Complete Week 2 SQL practice queries during tomorrow's 1-hour college lab slot.",
        createdAt: "Sample Journey",
        updatedAt: "Sample Journey",
        approvedByUser: true,
        phases: [
          {
            id: "k-p1",
            phaseNumber: 1,
            title: "Core Web & Logic Foundation",
            duration: "Weeks 1–3",
            goal: "Build clear fundamentals in HTML, CSS, and SQL without needing paid courses.",
            steps: [
              {
                id: "k-s1",
                title: "Learn HTML & CSS page structure using mobile lessons + notebook sketches",
                description:
                  "Watch short concept lessons on your phone at home, sketch one webpage layout on paper, and code it during college lab hour.",
                timeline: "Week 1",
                effortHours: "8 hrs",
                skills: ["HTML5", "CSS Basics", "Layout Thinking"],
                sampleResources: [
                  {
                    title: "Responsive Web Basics (Sample Curriculum)",
                    provider: "Free open coding portals (e.g., MDN / freeCodeCamp)",
                    costType: "Free Sample Resource",
                    format: "Interactive + text notes",
                  },
                ],
                verificationTip: "Save one clean profile webpage in a folder or GitHub account.",
                status: "completed",
                completedAt: "Completed in sample journey",
              },
              {
                id: "k-s2",
                title: "Practice 25 essential SQL queries for fresher interviews",
                description:
                  "Focus on SELECT, WHERE, GROUP BY, and basic JOINs using browser-based SQL sandboxes during lab sessions.",
                timeline: "Week 2",
                effortHours: "8 hrs",
                skills: ["SQL", "Relational Databases"],
                sampleResources: [
                  {
                    title: "SQL Practice Sandbox (Sample Resource)",
                    provider: "Open browser SQL tutors",
                    costType: "Free Sample Resource",
                    format: "Browser-based queries",
                  },
                ],
                verificationTip: "Write 5 queries from memory on paper without hints.",
                status: "in_progress",
              },
              {
                id: "k-s3",
                title: "Mobile-friendly Python logic drills & College Lab mini-script (Adapted Route)",
                description:
                  "Instead of heavy local IDE setup on a personal laptop, practice 15-minute logic quizzes on phone and run 2 small scripts weekly in the college lab.",
                timeline: "Week 3",
                effortHours: "6 hrs",
                skills: ["Python Logic", "Problem Solving"],
                sampleResources: [
                  {
                    title: "Browser Python Practice (Sample Resource)",
                    provider: "Open online Python playgrounds",
                    costType: "Free Sample Resource",
                    format: "Mobile-friendly browser runner",
                  },
                ],
                verificationTip: "Explain loops and functions aloud in simple English.",
                status: "pending",
                adaptedFromTitle: "Install VS Code & build local full-stack project on personal laptop",
                adaptationNote: "Adapted by Continuity Engine for no-laptop constraint",
              },
            ],
          },
          {
            id: "k-p2",
            phaseNumber: 2,
            title: "Manual QA Testing & Mini Portfolio",
            duration: "Weeks 4–6",
            goal: "Add high-demand entry-level QA & troubleshooting skills alongside web basics.",
            steps: [
              {
                id: "k-s4",
                title: "Write 15 structured test cases & bug reports for a sample website",
                description:
                  "Learn how software testers document expected vs actual results using Google Sheets on phone or lab PC.",
                timeline: "Week 4",
                effortHours: "7 hrs",
                skills: ["Manual QA", "Bug Reporting", "Google Sheets"],
                sampleResources: [
                  {
                    title: "QA Test Case Template Guide (Sample Resource)",
                    provider: "Open QA community templates",
                    costType: "Free Sample Resource",
                    format: "Spreadsheet template",
                  },
                ],
                verificationTip: "Prepare one neat PDF of 10 test cases to show in interviews.",
                status: "pending",
              },
              {
                id: "k-s5",
                title: "Publish 1 simple portfolio project on GitHub",
                description:
                  "Upload your student expense tracker or college timetable webpage with a clear README.",
                timeline: "Weeks 5–6",
                effortHours: "10 hrs",
                skills: ["GitHub", "Documentation", "Project Showcase"],
                sampleResources: [
                  {
                    title: "GitHub Beginner Publishing Guide (Sample Resource)",
                    provider: "Official GitHub Docs",
                    costType: "Free Sample Resource",
                    format: "Step-by-step web guide",
                  },
                ],
                verificationTip: "Open your live link on your phone and share it with a friend.",
                status: "pending",
              },
            ],
          },
          {
            id: "k-p3",
            phaseNumber: 3,
            title: "Spoken Confidence & Applications",
            duration: "Weeks 7–8",
            goal: "Overcome interview nervousness and prepare honest, crisp applications.",
            steps: [
              {
                id: "k-s6",
                title: "10-minute daily Tanglish-to-English interview voice practice",
                description:
                  "Practice 5 common fresher questions by first thinking in Tamil, then speaking simple 3-sentence English answers into your phone recorder.",
                timeline: "Week 7",
                effortHours: "5 hrs",
                skills: ["Spoken English", "Interview Confidence"],
                sampleResources: [
                  {
                    title: "Fresher STAR Answer Prompts (Sample Guide)",
                    provider: "LIFEWISE AI Prep Checklist",
                    costType: "Free Sample Resource",
                    format: "Self-recorded audio drills",
                  },
                ],
                verificationTip: "Record a calm 60-second self-introduction without reading from a script.",
                status: "pending",
              },
              {
                id: "k-s7",
                title: "Apply strategically to campus drives & verified QA/IT intern categories",
                description:
                  "Use your 1-page resume and GitHub/test-case proof to apply thoughtfully rather than sending blank resumes.",
                timeline: "Week 8",
                effortHours: "6 hrs",
                skills: ["Resume Tailoring", "Application Tracking"],
                sampleResources: [
                  {
                    title: "Fresher Resume Structure (Sample Resource)",
                    provider: "Campus placement best practices",
                    costType: "Free Sample Resource",
                    format: "1-page document guide",
                  },
                ],
                verificationTip: "Track every application role, date, and follow-up in a single sheet.",
                status: "pending",
              },
            ],
          },
        ],
        opportunityCategories: [
          {
            id: "k-opp-1",
            category: "Manual QA & Software Testing Internships",
            typicalRoles: ["QA Trainee", "Junior Software Tester", "Application Support Intern"],
            entrySkills: ["Test case writing", "Basic SQL", "Clear bug documentation"],
            whereToLook: "College placement cell, Chennai/Coimbatore/Bengaluru IT service company fresher portals",
            sampleGuidanceNote: "Sample category — verify active openings directly on official company career sites.",
          },
          {
            id: "k-opp-2",
            category: "Junior Web & Technical Support Roles",
            typicalRoles: ["HTML/CSS Intern", "IT Service Desk Analyst", "Associate Technical Support"],
            entrySkills: ["HTML/CSS", "Troubleshooting basics", "Polite communication"],
            whereToLook: "Verified internship platforms and official company fresher pages",
            sampleGuidanceNote: "Sample category — never pay placement fees; check official employer portals only.",
          },
        ],
        preparationChecklist: [
          {
            id: "k-chk-1",
            group: "Resume & Profile",
            task: "Draft 1-page fresher resume highlighting B.Sc CS project and SQL/QA skills",
            tip: "Keep education, skills, and 2 mini-projects clearly visible in the top half.",
            completed: true,
          },
          {
            id: "k-chk-2",
            group: "Skills & Projects",
            task: "Upload HTML layout and 10 sample QA test cases to GitHub/Drive",
            tip: "Use clean filenames so recruiters can view your work in 10 seconds.",
            completed: false,
          },
          {
            id: "k-chk-3",
            group: "Interview & Aptitude",
            task: "Record 60-second English self-introduction twice and refine clarity",
            tip: "Speak slowly and clearly — clear simple English beats fast memorized English.",
            completed: false,
          },
          {
            id: "k-chk-4",
            group: "Interview & Aptitude",
            task: "Practice 20 basic SQL & logical reasoning questions",
            tip: "Review mistakes in a notebook after each practice set.",
            completed: false,
          },
        ],
      },
      adaptations: [
        {
          id: "k-adp-1",
          timestamp: "Sample Continuity Event",
          originalStepTitle: "Install VS Code & build local full-stack project on personal laptop",
          difficultyReported: "I don't own a personal laptop; I only have my smartphone and 1 hour/day in college lab.",
          rootCauseCategory: "Device Access",
          alternativeStrategy:
            "Switched to zero-setup browser coding in the college lab paired with smartphone theory drills and paper layout sketching at home.",
          replacementTitles: [
            "Mobile-friendly Python logic drills & College Lab mini-script (Adapted Route)",
          ],
        },
      ],
      reminders: [
        {
          id: "k-rem-1",
          title: "College Lab SQL Practice (5 queries)",
          scheduleLabel: "Mon, Wed, Fri",
          timeOfDay: "04:00 PM",
          stepId: "k-s2",
          enabled: true,
        },
        {
          id: "k-rem-2",
          title: "10-min Spoken English Self-Intro Drill",
          scheduleLabel: "Daily",
          timeOfDay: "08:30 PM",
          stepId: "k-s6",
          enabled: true,
        },
      ],
    },
  },
  {
    id: "priya-lucknow-finance",
    label: "Priya · B.Com Fresh Graduate",
    subtitle: "Lucknow · Hinglish · Exploring Accounts, Excel & MIS careers",
    languageTag: "Hinglish",
    highlight: "Shows non-coding transition from commerce degree to practical Excel/Operations employment",
    state: {
      language: "hinglish",
      activeSampleId: "priya-lucknow-finance",
      readyForRoadmap: true,
      profile: {
        name: "Priya",
        educationLevel: "Recent Graduate",
        degreeOrField: "B.Com (Accounting & Commerce)",
        careerInterest: "Junior Accounts, Billing & MIS Operations Executive",
        difficulties: [
          "Confused between government exam prep and private jobs",
          "Cannot afford expensive coaching institutes",
          "Needs practical Excel and interview confidence",
        ],
        locationOrContext: "Lucknow, Uttar Pradesh",
        weeklyHours: "14 hours per week",
        detectedLanguage: "Hindi + English (Hinglish)",
      },
      messages: [
        {
          id: "p-m1",
          role: "assistant",
          text: "Hi! Welcome to LIFEWISE AI. Tell me what you need help with. Aapko kis career ya job help ki zaroorat hai, bina jhijhak batayein.",
          spokenText: "Hi! Welcome to LIFEWISE AI. Tell me what you need help with.",
          timestamp: "11:15 AM",
        },
        {
          id: "p-m2",
          role: "user",
          text: "Maine B.Com complete kiya hai Lucknow se. Private job ke liye practical skills samajh nahi aa rahe aur expensive course afford nahi kar sakti.",
          timestamp: "11:16 AM",
          inputMode: "voice",
          confidence: 0.93,
        },
        {
          id: "p-m3",
          role: "assistant",
          text: "Bilkul chinta mat kijiye Priya! B.Com ke baad Excel, Tally aur MIS reporting skills free mein seekh kar strong fresher roles mil sakte hain. Maine aapke liye 6-week practical roadmap taiyaar kiya hai.",
          spokenText:
            "Don't worry Priya! After B.Com, learning Excel, Tally, and MIS reporting for free opens strong entry-level paths. I have prepared a 6-week practical roadmap for you.",
          timestamp: "11:17 AM",
        },
      ],
      roadmap: {
        id: "rm-priya",
        title: "6-Week Practical Commerce, Excel & MIS Job Readiness Plan",
        targetRole: "Junior Accounts / MIS Operations Executive",
        summary:
          "Zero-cost practical skill plan turning B.Com theory into portfolio-ready spreadsheets, GST invoice understanding, and confident interviews.",
        estimatedDuration: "6 Weeks (14 hrs/week)",
        nextRecommendedAction:
          "Practice VLOOKUP and Pivot Tables using a sample monthly retail sales dataset.",
        createdAt: "Sample Journey",
        updatedAt: "Sample Journey",
        approvedByUser: true,
        phases: [
          {
            id: "p-p1",
            phaseNumber: 1,
            title: "Spreadsheet & Accounting Practice",
            duration: "Weeks 1–2",
            goal: "Master workplace Excel formulas and clean bookkeeping workflows.",
            steps: [
              {
                id: "p-s1",
                title: "Master 10 workplace Excel/Google Sheets formulas",
                description:
                  "Practice SUMIF, COUNTIF, VLOOKUP/XLOOKUP, and data cleaning on a sample store sales sheet.",
                timeline: "Week 1",
                effortHours: "10 hrs",
                skills: ["Excel", "Google Sheets", "Data Cleaning"],
                sampleResources: [
                  {
                    title: "Beginner Excel Formulas Practice (Sample Track)",
                    provider: "Free Hindi/English spreadsheet tutorials",
                    costType: "Free Sample Resource",
                    format: "Hands-on workbook practice",
                  },
                ],
                verificationTip: "Build one clean monthly expense & profit summary sheet.",
                status: "completed",
                completedAt: "Completed in sample journey",
              },
              {
                id: "p-s2",
                title: "Build a Pivot Table Sales & GST Summary Dashboard",
                description:
                  "Create a 1-sheet business summary showing category totals, GST calculations, and pending invoices.",
                timeline: "Week 2",
                effortHours: "10 hrs",
                skills: ["Pivot Tables", "GST Basics", "MIS Reporting"],
                sampleResources: [
                  {
                    title: "GST & Invoice Basics Overview (Sample Resource)",
                    provider: "Open Indian commerce education portals",
                    costType: "Free Sample Resource",
                    format: "Concept notes + sample sheet",
                  },
                ],
                verificationTip: "Export your summary sheet as a clean PDF sample.",
                status: "in_progress",
              },
            ],
          },
          {
            id: "p-p2",
            phaseNumber: 2,
            title: "Tally Workflow & Workplace Readiness",
            duration: "Weeks 3–4",
            goal: "Connect accounting concepts with real small-business and back-office tasks.",
            steps: [
              {
                id: "p-s3",
                title: "Practice voucher entries & bank reconciliation workflows",
                description:
                  "Walk through purchase, sales, payment, and receipt vouchers using educational mode or guided case exercises.",
                timeline: "Weeks 3–4",
                effortHours: "14 hrs",
                skills: ["Voucher Entry", "Bank Reconciliation", "Bookkeeping"],
                sampleResources: [
                  {
                    title: "Accounting Voucher Case Studies (Sample Resource)",
                    provider: "Open vocational accounting guides",
                    costType: "Free Sample Resource",
                    format: "Guided case exercises",
                  },
                ],
                verificationTip: "Reconcile a 15-row sample bank statement cleanly.",
                status: "pending",
              },
            ],
          },
          {
            id: "p-p3",
            phaseNumber: 3,
            title: "Resume, Local Outreach & Interviews",
            duration: "Weeks 5–6",
            goal: "Apply with tangible spreadsheet samples to CA firms, SMEs, and operations roles.",
            steps: [
              {
                id: "p-s4",
                title: "Prepare bilingual interview answers for accounting & Excel rounds",
                description:
                  "Practice explaining Golden Rules of Accounting, TDS/GST basics, and your sample MIS sheet clearly.",
                timeline: "Weeks 5–6",
                effortHours: "10 hrs",
                skills: ["Interview Prep", "Professional Communication"],
                sampleResources: [
                  {
                    title: "Commerce Fresher Interview Guide (Sample Resource)",
                    provider: "LIFEWISE AI Prep Checklist",
                    costType: "Free Sample Resource",
                    format: "Practice Q&A prompts",
                  },
                ],
                verificationTip: "Complete two 10-minute mock Q&A sessions with a friend or via voice.",
                status: "pending",
              },
            ],
          },
        ],
        opportunityCategories: [
          {
            id: "p-opp-1",
            category: "Junior Accounts & CA Firm Traineeships",
            typicalRoles: ["Accounts Assistant", "Billing & GST Executive", "Audit Support Trainee"],
            entrySkills: ["Bookkeeping", "Excel Pivot Tables", "Voucher accuracy"],
            whereToLook: "Local CA offices, MSME business portals, and official company job boards",
            sampleGuidanceNote: "Sample category — confirm genuine openings directly with employers.",
          },
          {
            id: "p-opp-2",
            category: "MIS & Back-Office Operations",
            typicalRoles: ["MIS Executive", "Data Operations Associate", "Banking Support Trainee"],
            entrySkills: ["Excel/Sheets", "Reporting accuracy", "Email etiquette"],
            whereToLook: "Regional logistics, retail, healthcare, and financial service career pages",
            sampleGuidanceNote: "Sample category — verify actual dates and eligibility on official portals.",
          },
        ],
        preparationChecklist: [
          {
            id: "p-chk-1",
            group: "Resume & Profile",
            task: "Create a crisp 1-page B.Com fresher resume featuring your Excel MIS sample",
            tip: "List concrete tools (Pivot Tables, VLOOKUP, Ledger Reconciliation) instead of vague phrases.",
            completed: true,
          },
          {
            id: "p-chk-2",
            group: "Skills & Projects",
            task: "Save 2 sample Excel reports (Sales MIS + Expense Tracker) in PDF & XLSX format",
            tip: "Bring a clean printout or Drive link to interviews.",
            completed: false,
          },
          {
            id: "p-chk-3",
            group: "Interview & Aptitude",
            task: "Revise core accounting concepts and practice a calm 1-minute introduction",
            tip: "Honesty and clarity matter much more than fancy vocabulary.",
            completed: false,
          },
        ],
      },
      adaptations: [],
      reminders: [
        {
          id: "p-rem-1",
          title: "30-min Excel Pivot Table practice",
          scheduleLabel: "Tue, Thu, Sat",
          timeOfDay: "06:00 PM",
          stepId: "p-s2",
          enabled: true,
        },
      ],
    },
  },
  {
    id: "arjun-coimbatore-mech",
    label: "Arjun · B.E. Mechanical Graduate",
    subtitle: "Coimbatore · English · 8 months post-graduation, bridging to Analytics/Operations",
    languageTag: "English",
    highlight: "Demonstrates overcoming career-gap anxiety with a clear 10-week transition path",
    state: {
      language: "en",
      activeSampleId: "arjun-coimbatore-mech",
      readyForRoadmap: true,
      profile: {
        name: "Arjun",
        educationLevel: "Graduate (Job Seeking)",
        degreeOrField: "B.E. Mechanical Engineering",
        careerInterest: "Quality Operations / Junior Data & Supply Chain Analyst",
        difficulties: [
          "8-month career gap after college causing self-doubt",
          "Unsure whether to stay in core manufacturing or pivot to data analytics",
          "Applying randomly without callbacks",
        ],
        locationOrContext: "Coimbatore, Tamil Nadu",
        weeklyHours: "18 hours per week",
        detectedLanguage: "English",
      },
      messages: [
        {
          id: "a-m1",
          role: "assistant",
          text: "Hi! Welcome to LIFEWISE AI. Tell me what you need help with.",
          spokenText: "Hi! Welcome to LIFEWISE AI. Tell me what you need help with.",
          timestamp: "09:30 AM",
        },
        {
          id: "a-m2",
          role: "user",
          text: "I finished B.E. Mechanical 8 months ago in Coimbatore. I am not getting interview calls and I'm confused between core engineering and data analytics.",
          timestamp: "09:31 AM",
          inputMode: "voice",
          confidence: 0.95,
        },
        {
          id: "a-m3",
          role: "assistant",
          text: "Thank you for sharing openly, Arjun. An 8-month gap is very common and completely recoverable with proof-of-work. Combining your mechanical background with Excel, SQL, and Quality/Operations Analytics opens both manufacturing and tech-operations doors.",
          spokenText:
            "Thank you for sharing openly, Arjun. An 8-month gap is recoverable with strong proof of work. Combining mechanical engineering with Excel, SQL, and operations analytics opens both core and tech doors.",
          timestamp: "09:32 AM",
        },
      ],
      roadmap: {
        id: "rm-arjun",
        title: "10-Week Operations & Quality Data Analyst Bridge Roadmap",
        targetRole: "Junior Operations / Quality Data Analyst",
        summary:
          "Bridges a Mechanical Engineering degree into high-demand manufacturing analytics, supply chain operations, and entry-level BI roles.",
        estimatedDuration: "10 Weeks (18 hrs/week)",
        nextRecommendedAction:
          "Analyze a sample factory defect-rate CSV dataset using Excel and SQL.",
        createdAt: "Sample Journey",
        updatedAt: "Sample Journey",
        approvedByUser: true,
        phases: [
          {
            id: "a-p1",
            phaseNumber: 1,
            title: "Analytical Core (Excel + SQL)",
            duration: "Weeks 1–4",
            goal: "Replace generic applications with demonstrable data skills.",
            steps: [
              {
                id: "a-s1",
                title: "Clean & summarize an industrial defect-tracking dataset in Excel",
                description:
                  "Compute defect rates, shift-wise bottlenecks, and Pareto charts using your mechanical domain intuition.",
                timeline: "Weeks 1–2",
                effortHours: "16 hrs",
                skills: ["Excel Analytics", "Quality Metrics", "Pareto Analysis"],
                sampleResources: [
                  {
                    title: "Open Operations Datasets & Spreadsheet Guides (Sample)",
                    provider: "Public open datasets & tutorials",
                    costType: "Free Sample Resource",
                    format: "CSV dataset + spreadsheet exercises",
                  },
                ],
                verificationTip: "Write 3 bullet insights a plant manager could act on.",
                status: "completed",
                completedAt: "Completed in sample journey",
              },
              {
                id: "a-s2",
                title: "Learn SQL aggregations & joins for supply-chain reporting",
                description:
                  "Practice querying inventory, supplier delivery delays, and order fulfillment metrics.",
                timeline: "Weeks 3–4",
                effortHours: "18 hrs",
                skills: ["SQL", "Joins & Aggregations", "Supply Chain Metrics"],
                sampleResources: [
                  {
                    title: "Interactive SQL Fundamentals (Sample Resource)",
                    provider: "Open SQL practice platforms",
                    costType: "Free Sample Resource",
                    format: "Interactive query drills",
                  },
                ],
                verificationTip: "Solve 20 intermediate SQL reporting questions independently.",
                status: "in_progress",
              },
            ],
          },
          {
            id: "a-p2",
            phaseNumber: 2,
            title: "Portfolio Case Study & Gap Narrative",
            duration: "Weeks 5–7",
            goal: "Create one strong domain case study and reframe your 8-month gap confidently.",
            steps: [
              {
                id: "a-s3",
                title: "Publish a 1-page Manufacturing & Supply Chain Dashboard Case Study",
                description:
                  "Combine your Excel/Power BI or Looker Studio charts with a clear problem-solution writeup.",
                timeline: "Weeks 5–7",
                effortHours: "20 hrs",
                skills: ["Data Visualization", "Case Study Writing"],
                sampleResources: [
                  {
                    title: "Free Dashboarding Starter Guide (Sample Resource)",
                    provider: "Official free BI community docs",
                    costType: "Free Sample Resource",
                    format: "Project walkthrough",
                  },
                ],
                verificationTip: "Practice presenting your dashboard insights in under 3 minutes.",
                status: "pending",
              },
            ],
          },
          {
            id: "a-p3",
            phaseNumber: 3,
            title: "Focused Outreach & Apprenticeships",
            duration: "Weeks 8–10",
            goal: "Target manufacturing hubs, logistics companies, and NATS graduate apprenticeships.",
            steps: [
              {
                id: "a-s4",
                title: "Apply with project-backed resume to Operations & GAT roles",
                description:
                  "Replace mass applying with 5 well-researched applications per week tailored to each role's skills.",
                timeline: "Weeks 8–10",
                effortHours: "15 hrs",
                skills: ["Targeted Applications", "Gap Explanation"],
                sampleResources: [
                  {
                    title: "Graduate Apprentice & Operations Checklist (Sample)",
                    provider: "Official apprenticeship & employer portals",
                    costType: "Free Sample Resource",
                    format: "Application checklist",
                  },
                ],
                verificationTip: "Prepare a calm 2-sentence explanation of skills built during the gap.",
                status: "pending",
              },
            ],
          },
        ],
        opportunityCategories: [
          {
            id: "a-opp-1",
            category: "Manufacturing Quality & Production Analytics",
            typicalRoles: ["Quality Analyst Trainee", "Production Planning Assistant", "Graduate Apprentice Trainee"],
            entrySkills: ["Excel Pareto/Charts", "SQL basics", "Mechanical domain knowledge"],
            whereToLook: "Coimbatore/Chennai industrial corridors, official NATS portal, OEM career sites",
            sampleGuidanceNote: "Sample category — verify official eligibility and dates on respective portals.",
          },
        ],
        preparationChecklist: [
          {
            id: "a-chk-1",
            group: "Resume & Profile",
            task: "Reframe 1-page resume around Operations Analytics & Mechanical domain projects",
            tip: "Put your recent self-built data case study right below education.",
            completed: true,
          },
          {
            id: "a-chk-2",
            group: "Interview & Aptitude",
            task: "Practice a confident, honest 30-second answer explaining your post-graduation upskilling",
            tip: "Frame the gap around concrete skills and projects completed rather than apologizing.",
            completed: false,
          },
        ],
      },
      adaptations: [],
      reminders: [
        {
          id: "a-rem-1",
          title: "SQL Supply-Chain Query Drill (45 mins)",
          scheduleLabel: "Mon – Fri",
          timeOfDay: "10:00 AM",
          stepId: "a-s2",
          enabled: true,
        },
      ],
    },
  },
];
