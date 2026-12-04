import type {
  CareerTrack,
  OpportunityItem,
  StudentProfileState,
  StudentStage,
} from "../types/career";

export const STAGE_METADATA: Record<
  StudentStage,
  {
    label: string;
    shortLabel: string;
    coreQuestion: string;
    guidanceSummary: string;
  }
> = {
  class10: {
    label: "Class 10 Graduate",
    shortLabel: "Class 10",
    coreQuestion: "Which stream should I choose next, and what does it lead to?",
    guidanceSummary:
      "Compare MPC, BiPC, MEC, and Polytechnic paths alongside beginner-friendly STEM projects and junior fellowships.",
  },
  intermediate: {
    label: "Intermediate / Class 12",
    shortLabel: "Class 12",
    coreQuestion: "Which degree, branch, and entrance track fits my strengths?",
    guidanceSummary:
      "Balance board & entrance prep with foundational programming, logic building, and national student ideathons.",
  },
  undergrad: {
    label: "College / B.Tech (Years 1–3)",
    shortLabel: "Undergrad",
    coreQuestion: "Which skills, GitHub projects, and hackathons get me internship-ready?",
    guidanceSummary:
      "Turn scattered tutorials into a focused skill-to-project pipeline, ship hackathon prototypes, and apply early.",
  },
  finalyear: {
    label: "Final Year / Job Ready",
    shortLabel: "Final Year",
    coreQuestion: "How do I sharpen my portfolio, resume, and interviews to get selected?",
    guidanceSummary:
      "Polish production case studies, tailor resume impact bullets, practice structured mock interviews, and track applications.",
  },
};

export const CAREER_TRACKS: CareerTrack[] = [
  {
    id: "ai-robotics",
    title: "AI & Applied Systems Engineering",
    streamAfter10th: "MPC (Mathematics, Physics, Chemistry) or Diploma in CS/ECE",
    degreeOptions: [
      "B.Tech in Computer Science / AI & ML",
      "B.Tech in Robotics & Automation",
      "B.Sc. in Data Science & Computing",
    ],
    summary:
      "Design intelligent software systems, developer tools, and real-world AI applications grounded in strong mathematics and engineering fundamentals.",
    emergingRoles: [
      "Applied AI Engineer",
      "ML Systems Developer",
      "Robotics Software Engineer",
    ],
    alternativePathways: [
      "Polytechnic Diploma (CS/ECE) -> Lateral Entry B.Tech",
      "B.Sc. Computer Science + Open-Source Fellowship (GSoC)",
    ],
    milestones: [
      {
        id: "ai-m1",
        phase: "Foundation",
        stageRelevance: ["class10", "intermediate"],
        title: "Lock Stream & Quantitative Foundation",
        description:
          "Choose MPC or CS-aligned foundation and master algebra, coordinate geometry, and logical problem solving.",
        estimatedWeeks: 6,
        alternativePath: "If avoiding intense JEE prep, pair state board MPC with hands-on Python mini-labs.",
      },
      {
        id: "ai-m2",
        phase: "Foundation",
        stageRelevance: ["class10", "intermediate", "undergrad"],
        title: "Python & Git Version Control Fluency",
        description:
          "Write clean Python functions, understand data structures (lists, dicts, trees), and publish commits on GitHub.",
        estimatedWeeks: 4,
      },
      {
        id: "ai-m3",
        phase: "Skill Building",
        stageRelevance: ["intermediate", "undergrad", "finalyear"],
        title: "Full-Stack API & Prompt Engineering Integration",
        description:
          "Build REST APIs with TypeScript/Node or Python FastAPI and integrate structured LLM outputs reliably.",
        estimatedWeeks: 5,
      },
      {
        id: "ai-m4",
        phase: "Proof of Work",
        stageRelevance: ["class10", "intermediate", "undergrad", "finalyear"],
        title: "Ship 1 End-to-End Flagship Prototype",
        description:
          "Take a real student or campus problem, ship a live working app with README documentation, and demo it.",
        estimatedWeeks: 4,
      },
      {
        id: "ai-m5",
        phase: "Launch",
        stageRelevance: ["undergrad", "finalyear"],
        title: "Compete in a National Hackathon & Apply to 5 Internships",
        description:
          "Submit a working prototype to Hack2skill / Smart India Hackathon and tailor project bullets for roles.",
        estimatedWeeks: 3,
      },
    ],
    skills: [
      {
        id: "sk-logic",
        name: "Algorithmic Thinking & Problem Solving",
        category: "Foundation",
        resourceTitle: "CS50x Problem Solving & Logic Modules",
        resourcePlatform: "Harvard OpenCourseWare",
        dailyPracticeTask: "Solve 2 structured logic or array puzzles without looking at hints.",
      },
      {
        id: "sk-python",
        name: "Python Programming & Data Structures",
        category: "Technical",
        resourceTitle: "Automate the Boring Stuff + Exercism Python Track",
        resourcePlatform: "Exercism",
        dailyPracticeTask: "Write and test one small 30-line script solving a daily task.",
      },
      {
        id: "sk-web",
        name: "TypeScript, React & REST APIs",
        category: "Applied",
        resourceTitle: "Full Stack Open Core Modules",
        resourcePlatform: "University of Helsinki",
        dailyPracticeTask: "Build one accessible component or typed API endpoint with validation.",
      },
      {
        id: "sk-genai",
        name: "Structured LLM Workflows & Evaluation",
        category: "Applied",
        resourceTitle: "Google AI Studio & Prompt Engineering Guide",
        resourcePlatform: "Google AI Developers",
        dailyPracticeTask: "Test a JSON schema prompt against 5 edge-case inputs.",
      },
      {
        id: "sk-git",
        name: "GitHub Portfolio & Technical Writing",
        category: "Professional",
        resourceTitle: "GitHub Skills: Communicating Using Markdown",
        resourcePlatform: "GitHub Skills",
        dailyPracticeTask: "Document architecture decisions and setup steps in your project README.",
      },
    ],
    interviewQuestions: {
      class10: [
        "Why do you want to choose MPC/Computer Science after Class 10, and what problem in daily life excites you to solve with technology?",
        "Walk me through a school project or science experiment where something broke—how did you debug it?",
      ],
      intermediate: [
        "Explain how you would organize a simple library book tracker using lists vs dictionaries, and why.",
        "How do you balance entrance exam preparation with hands-on curiosity projects?",
      ],
      undergrad: [
        "Walk me through your flagship GitHub project: what technical bottleneck did you hit and how did you measure improvement?",
        "When integrating an LLM into a web app, why should API calls and schema validation live on the backend?",
      ],
      finalyear: [
        "Design a low-latency career recommendation API that handles 1,000 concurrent student requests safely without leaking secrets.",
        "Tell me about a time your team disagreed on architecture during a hackathon or project—how did you reach clarity?",
      ],
    },
  },
  {
    id: "fullstack-product",
    title: "Full-Stack Product Engineering",
    streamAfter10th: "MPC or MEC (with Computer Applications)",
    degreeOptions: [
      "B.Tech in Computer Science / Information Technology",
      "BCA + MCA / Specialized Product Fellowship",
    ],
    summary:
      "Build fast, accessible web products end-to-end—combining clean frontend interfaces, reliable backend APIs, databases, and automated testing.",
    emergingRoles: [
      "Product Engineer",
      "Full-Stack TypeScript Developer",
      "Frontend Systems Architect",
    ],
    alternativePathways: [
      "BCA + Open-Source Portfolio -> Product Startups",
      "B.Tech ECE/EEE -> Minor in Software Engineering",
    ],
    milestones: [
      {
        id: "fs-m1",
        phase: "Foundation",
        stageRelevance: ["class10", "intermediate"],
        title: "Web Foundations: HTML, Accessibility & JavaScript",
        description:
          "Master semantic HTML landmarks, responsive CSS layouts, and clean JavaScript fundamentals.",
        estimatedWeeks: 5,
      },
      {
        id: "fs-m2",
        phase: "Skill Building",
        stageRelevance: ["intermediate", "undergrad"],
        title: "React, TypeScript & Component Testing",
        description:
          "Build modular UI components with strict types and verify interactive workflows using Vitest & Testing Library.",
        estimatedWeeks: 6,
      },
      {
        id: "fs-m3",
        phase: "Proof of Work",
        stageRelevance: ["undergrad", "finalyear"],
        title: "Ship Full-Stack App with Validation & Auth",
        description:
          "Combine Express/PostgreSQL or serverless APIs with input validation, error handling, and deployment.",
        estimatedWeeks: 5,
      },
      {
        id: "fs-m4",
        phase: "Launch",
        stageRelevance: ["undergrad", "finalyear"],
        title: "Open-Source PRs & Product Internship Sprint",
        description:
          "Contribute 2 bug-fix PRs to public repositories and apply with live deployed app links.",
        estimatedWeeks: 4,
      },
    ],
    skills: [
      {
        id: "sk-html-a11y",
        name: "Semantic HTML & WCAG Accessibility",
        category: "Foundation",
        resourceTitle: "web.dev Learn Accessibility",
        resourcePlatform: "web.dev",
        dailyPracticeTask: "Audit one page with keyboard-only Tab navigation and fix focus states.",
      },
      {
        id: "sk-ts-react",
        name: "TypeScript & React State Architecture",
        category: "Technical",
        resourceTitle: "React Official Docs + TypeScript Handbook",
        resourcePlatform: "react.dev",
        dailyPracticeTask: "Refactor a stateful UI piece into a pure, testable helper function.",
      },
      {
        id: "sk-testing",
        name: "Automated Unit & Integration Testing",
        category: "Applied",
        resourceTitle: "Testing Library & Vitest Fundamentals",
        resourcePlatform: "Vitest Docs",
        dailyPracticeTask: "Write 2 assertions covering edge cases and error states.",
      },
      {
        id: "sk-backend",
        name: "Express APIs, Zod Validation & Security",
        category: "Applied",
        resourceTitle: "OWASP API Security Top 10 Basics",
        resourcePlatform: "OWASP",
        dailyPracticeTask: "Add strict schema validation and clean HTTP status handling to an endpoint.",
      },
    ],
    interviewQuestions: {
      class10: [
        "If you could redesign your school's timetable or noticeboard as a website, what 3 problems would you fix first?",
      ],
      intermediate: [
        "What is the difference between client-side UI validation and server-side input validation?",
      ],
      undergrad: [
        "How do you structure a React app so business logic can be unit-tested independently from UI rendering?",
      ],
      finalyear: [
        "Walk me through how you prevent XSS, oversized payloads, and flaky async states in a production web app.",
      ],
    },
  },
  {
    id: "biotech-health",
    title: "Biotechnology & Computational Health",
    streamAfter10th: "BiPC (Biology, Physics, Chemistry) or PCMB",
    degreeOptions: [
      "B.Tech in Biotechnology / Bioinformatics",
      "B.Sc. in Biotechnology / Life Sciences",
      "MBBS / B.Pharm + Health Informatics",
    ],
    summary:
      "Bridge biology, genetics, and data analysis to solve diagnostics, sustainable agriculture, and healthcare accessibility challenges.",
    emergingRoles: [
      "Bioinformatics Analyst",
      "Clinical Data Associate",
      "Bioprocess & Diagnostics Engineer",
    ],
    alternativePathways: [
      "BiPC -> B.Sc. Life Sciences -> M.Sc. Bioinformatics",
      "PCMB -> B.Tech Biotechnology (keeps both engineering and life sciences open)",
    ],
    milestones: [
      {
        id: "bio-m1",
        phase: "Foundation",
        stageRelevance: ["class10", "intermediate"],
        title: "Choose BiPC/PCMB & Strengthen Cell Biology + Statistics",
        description:
          "Build strong conceptual clarity in genetics, organic chemistry, and introductory probability.",
        estimatedWeeks: 6,
      },
      {
        id: "bio-m2",
        phase: "Skill Building",
        stageRelevance: ["intermediate", "undergrad"],
        title: "Python for Biological Datasets (Pandas & Biopython)",
        description:
          "Learn to parse FASTA sequences and clean clinical spreadsheet datasets safely.",
        estimatedWeeks: 5,
      },
      {
        id: "bio-m3",
        phase: "Proof of Work",
        stageRelevance: ["undergrad", "finalyear"],
        title: "Publish a Reproducible Health Data Notebook",
        description:
          "Analyze an open public health dataset and document findings clearly for non-technical readers.",
        estimatedWeeks: 4,
      },
    ],
    skills: [
      {
        id: "sk-biostats",
        name: "Biostatistics & Experimental Design",
        category: "Foundation",
        resourceTitle: "Khan Academy Statistics & Probability",
        resourcePlatform: "Khan Academy",
        dailyPracticeTask: "Interpret one chart's p-value, sample size, and confounding factors.",
      },
      {
        id: "sk-pybio",
        name: "Python Data Analysis (Pandas & Biopython)",
        category: "Technical",
        resourceTitle: "Rosalind Bioinformatics Problems",
        resourcePlatform: "Rosalind",
        dailyPracticeTask: "Solve 1 DNA/protein string parsing problem in Python.",
      },
      {
        id: "sk-labdoc",
        name: "Scientific Writing & Literature Review",
        category: "Professional",
        resourceTitle: "PubMed Central Reading Guide",
        resourcePlatform: "NCBI",
        dailyPracticeTask: "Summarize a research abstract into 3 plain-language bullet points.",
      },
    ],
    interviewQuestions: {
      class10: [
        "What excites you more about biology: understanding living systems in a lab or using computers to analyze health patterns?",
      ],
      intermediate: [
        "Why is sample size and control-group design important when testing a new health intervention?",
      ],
      undergrad: [
        "Describe how you cleaned a messy biological or clinical dataset and verified your conclusions.",
      ],
      finalyear: [
        "How would you explain a predictive health model's false-positive risk to a clinician?",
      ],
    },
  },
  {
    id: "fintech-analytics",
    title: "Product Analytics & FinTech Systems",
    streamAfter10th: "MEC (Mathematics, Economics, Commerce) or MPC",
    degreeOptions: [
      "B.Tech / B.Sc. in Economics & Data Science",
      "B.Com (Hons) / BBA FinTech + Applied SQL & Python",
    ],
    summary:
      "Turn economic intuition, SQL, and statistical modeling into real business decisions across digital payments, EdTech, and consumer platforms.",
    emergingRoles: [
      "Product Data Analyst",
      "FinTech Risk Analyst",
      "Business Intelligence Engineer",
    ],
    alternativePathways: [
      "MEC -> BBA/B.Com + Google Data Analytics + SQL Portfolio",
      "MPC -> B.Tech + Minor in Economics & Finance",
    ],
    milestones: [
      {
        id: "fin-m1",
        phase: "Foundation",
        stageRelevance: ["class10", "intermediate"],
        title: "Lock MEC/MPC & Master Quantitative Reasoning",
        description:
          "Build fluency in percentages, ratios, microeconomics, and spreadsheet modeling.",
        estimatedWeeks: 5,
      },
      {
        id: "fin-m2",
        phase: "Skill Building",
        stageRelevance: ["intermediate", "undergrad"],
        title: "SQL Queries & Exploratory Data Analysis",
        description:
          "Write joins, window functions, and cohort retention queries on realistic transaction datasets.",
        estimatedWeeks: 5,
      },
      {
        id: "fin-m3",
        phase: "Proof of Work",
        stageRelevance: ["undergrad", "finalyear"],
        title: "Publish a UPI / Campus FinTech Case Study",
        description:
          "Present actionable product recommendations backed by clean SQL metrics and charts.",
        estimatedWeeks: 4,
      },
    ],
    skills: [
      {
        id: "sk-sql",
        name: "SQL & Relational Data Modeling",
        category: "Technical",
        resourceTitle: "SQLBolt Interactive Lessons",
        resourcePlatform: "SQLBolt",
        dailyPracticeTask: "Write 2 aggregation and JOIN queries on sample order data.",
      },
      {
        id: "sk-sheets",
        name: "Financial Modeling & Spreadsheets",
        category: "Foundation",
        resourceTitle: "Corporate Finance Institute Excel Basics",
        resourcePlatform: "CFI Open",
        dailyPracticeTask: "Build a clean sensitivity table comparing 3 pricing scenarios.",
      },
      {
        id: "sk-story",
        name: "Executive Metric Storytelling",
        category: "Professional",
        resourceTitle: "Storytelling with Data Summaries",
        resourcePlatform: "SWD Community",
        dailyPracticeTask: "Write a 2-sentence headline takeaway for a dataset.",
      },
    ],
    interviewQuestions: {
      class10: [
        "If your school canteen wanted to reduce food waste and increase revenue, what numbers would you track each week?",
      ],
      intermediate: [
        "Explain the difference between average and median when analyzing student scholarship incomes.",
      ],
      undergrad: [
        "How would you use SQL to find out why users drop off during onboarding in a student app?",
      ],
      finalyear: [
        "Walk through an A/B test where conversion increased by 8% but customer retention dropped—what do you recommend?",
      ],
    },
  },
];

export const OPPORTUNITIES: OpportunityItem[] = [
  {
    id: "opp-inspire",
    title: "INSPIRE Awards — MANAK Idea Innovation Challenge",
    organizer: "Dept. of Science & Technology, Govt. of India",
    category: "Scholarship",
    eligibleStages: ["class10"],
    deadlineDate: "2026-12-28",
    daysLeft: 24,
    mode: "Hybrid",
    eligibilityNote: "Class 6–10 students submitting original science/technology ideas via school",
    actionTip: "Write a crisp 1-page problem + working prototype sketch before approaching your science teacher.",
    url: "https://www.inspireawards-dst.gov.in/",
  },
  {
    id: "opp-young-tinker",
    title: "ATL Marathon & Young Innovators Buildathon",
    organizer: "Atal Innovation Mission (NITI Aayog)",
    category: "Hackathon",
    eligibleStages: ["class10", "intermediate"],
    deadlineDate: "2026-12-19",
    daysLeft: 15,
    mode: "Online",
    eligibilityNote: "School & Junior College teams (Classes 8–12) building community prototypes",
    actionTip: "Pick a local problem (water, transit, study accessibility) and record a 2-minute prototype demo.",
    url: "https://aim.gov.in/",
  },
  {
    id: "opp-reliance-ug",
    title: "Reliance Foundation Undergraduate Scholarship",
    organizer: "Reliance Foundation",
    category: "Scholarship",
    eligibleStages: ["intermediate", "undergrad"],
    deadlineDate: "2027-01-10",
    daysLeft: 37,
    mode: "Online",
    eligibilityNote: "1st-year undergraduate students across all streams in India",
    actionTip: "Prepare Class 12 marksheet, aptitude test practice, and two short goal essays.",
    url: "https://www.scholarships.reliancefoundation.org/",
  },
  {
    id: "opp-promptwars",
    title: "PromptWars x InTheLoop — AI Career OS Challenge",
    organizer: "Hack2skill & ACE Engineering College",
    category: "Hackathon",
    eligibleStages: ["undergrad", "finalyear"],
    deadlineDate: "2026-12-04",
    daysLeft: 1,
    mode: "In Person",
    eligibilityNote: "Engineering students building working AI prototypes with public GitHub repos",
    actionTip: "Ensure incognito-accessible deployment, clean tests, and a clear live student demo.",
    url: "https://hack2skill.com/",
  },
  {
    id: "opp-sih",
    title: "Smart India Hackathon (Internal College Round)",
    organizer: "Ministry of Education Innovation Cell",
    category: "Hackathon",
    eligibleStages: ["undergrad", "finalyear"],
    deadlineDate: "2027-01-20",
    daysLeft: 47,
    mode: "Hybrid",
    eligibilityNote: "6-member undergraduate student teams solving ministerial problem statements",
    actionTip: "Form a balanced team (Frontend, Backend/AI, Presenter) and build a clickable MVP early.",
    url: "https://www.sih.gov.in/",
  },
  {
    id: "opp-gsoc",
    title: "Google Summer of Code — Community Bonding Prep",
    organizer: "Google Open Source",
    category: "Competition",
    eligibleStages: ["undergrad", "finalyear"],
    deadlineDate: "2027-03-15",
    daysLeft: 101,
    mode: "Online",
    eligibilityNote: "University students & new open-source contributors worldwide",
    actionTip: "Pick 2 mentoring organizations now and land 2 small documentation or test PRs.",
    url: "https://summerofcode.withgoogle.com/",
  },
  {
    id: "opp-summer-intern",
    title: "Product & Applied AI Summer Internship Cohort",
    organizer: "Hyderabad Early-Stage Tech Collective",
    category: "Internship",
    eligibleStages: ["undergrad", "finalyear"],
    deadlineDate: "2027-01-05",
    daysLeft: 32,
    mode: "Hybrid",
    eligibilityNote: "2nd–4th year engineering students with at least 1 deployed GitHub project",
    actionTip: "Lead your application with a live project URL and 2 quantified impact bullets.",
    url: "https://internshala.com/",
  },
];

export const DEMO_PERSONAS: StudentProfileState[] = [
  {
    id: "persona-aarav-class10",
    name: "Aarav Sharma",
    city: "Hyderabad",
    stage: "class10",
    weeklyHours: 8,
    targetTrackId: "ai-robotics",
    interests: ["Building small robots", "Logic puzzles", "Explaining science concepts"],
    bioGoal:
      "Just finished Class 10 boards. Confused between MPC Engineering, Polytechnic, or Commerce, and want a clear path from basics to real projects.",
    completedMilestoneIds: ["ai-m1"],
    acquiredSkillIds: ["sk-logic"],
    projects: [
      {
        id: "proj-aarav-1",
        title: "Smart Classroom Attendance & Energy Reminder",
        problemStatement:
          "Lights and fans stay on in empty classrooms after the last bell; build a low-cost sensor/logic simulator to track idle rooms.",
        techStack: ["Python", "Logic Flowchart", "Markdown Documentation"],
        status: "building",
        completedSteps: 1,
        totalSteps: 4,
        milestones: [
          { step: "Define problem & room states", deliverable: "1-page logic diagram", hours: 2 },
          { step: "Write Python simulation script", deliverable: "CLI room timer script", hours: 3 },
          { step: "Test 5 classroom schedules", deliverable: "Test log table", hours: 2 },
          { step: "Publish beginner GitHub repo", deliverable: "README with screenshots", hours: 2 },
        ],
        readmeSections: ["Problem Statement", "How Logic Works", "Sample Output", "What I Learned"],
      },
    ],
    applications: {
      "opp-young-tinker": "preparing",
      "opp-inspire": "saved",
    },
    resumeHighlights: [
      "Class 10 Distinction in Mathematics & Science (94%)",
      "School Science Club Lead: organized peer robotics showcase for 60 students",
    ],
    mockInterviewsCompleted: 1,
    weeklyPlan: {
      weeklyTheme: "Class 10 Clarity: Stream Decision + First Python Script",
      rationale:
        "You have 8 hours this week. Lock your Class 11 stream reasoning, write your first working Python loop, and outline an ATL Buildathon idea before the 15-day deadline.",
      tasks: [
        {
          dayRange: "Mon – Tue",
          block: "Learn",
          title: "Compare MPC vs Polytechnic vs MEC Career Outcomes",
          outcome: "Write down 3 questions for your seniors/teachers and confirm subject choice.",
          estimatedMinutes: 90,
          done: true,
        },
        {
          dayRange: "Wed – Thu",
          block: "Learn",
          title: "Complete Python Variables, Loops & Functions Basics",
          outcome: "Run 3 working mini-scripts without syntax errors.",
          estimatedMinutes: 120,
          done: false,
        },
        {
          dayRange: "Fri",
          block: "Build",
          title: "Build Step 2 of Smart Classroom Energy Simulator",
          outcome: "Simulate empty-room alerts across 5 class periods.",
          estimatedMinutes: 120,
          done: false,
        },
        {
          dayRange: "Sat",
          block: "Opportunity",
          title: "Draft 250-word ATL Marathon Idea Abstract",
          outcome: "Ready to review with your school science coordinator.",
          estimatedMinutes: 90,
          done: false,
        },
        {
          dayRange: "Sun",
          block: "Identity",
          title: "Practice 1 Discovery Interview Prompt",
          outcome: "Articulate clearly why you enjoy solving practical engineering problems.",
          estimatedMinutes: 45,
          done: false,
        },
      ],
      agentCheckInQuestion:
        "Did comparing MPC vs Diploma clarify your comfort with Physics and Mathematics?",
      generatedAt: "2026-12-04",
    },
  },
  {
    id: "persona-ananya-undergrad",
    name: "Ananya Reddy",
    city: "Hyderabad (ACE Engineering College)",
    stage: "undergrad",
    weeklyHours: 14,
    targetTrackId: "ai-robotics",
    interests: ["Full-stack web apps", "Applied AI agents", "Hackathons"],
    bioGoal:
      "2nd-year B.Tech CSE student tired of passive video tutorials. Goal: ship 2 verified GitHub projects, win a hackathon, and earn a summer product internship.",
    completedMilestoneIds: ["ai-m1", "ai-m2"],
    acquiredSkillIds: ["sk-logic", "sk-python", "sk-git"],
    projects: [
      {
        id: "proj-ananya-1",
        title: "Campus Bus & Lab Wait-Time Tracker",
        problemStatement:
          "Students waste 25 minutes daily waiting without knowing live bus departures or lab seat availability.",
        techStack: ["TypeScript", "React", "Express", "Vitest"],
        status: "building",
        completedSteps: 2,
        totalSteps: 4,
        githubUrl: "https://github.com/example/campus-tracker",
        milestones: [
          { step: "Design data model & API routes", deliverable: "Typed Express endpoints", hours: 3 },
          { step: "Build accessible schedule dashboard", deliverable: "Responsive React view", hours: 4 },
          { step: "Add Vitest unit & API tests", deliverable: "100% route validation tests", hours: 3 },
          { step: "Deploy & document architecture", deliverable: "Live URL + README", hours: 3 },
        ],
        readmeSections: [
          "Problem & Campus Context",
          "System Architecture",
          "Running Locally & Tests",
          "Future Roadmap",
        ],
      },
    ],
    applications: {
      "opp-promptwars": "applied",
      "opp-sih": "preparing",
      "opp-summer-intern": "saved",
    },
    resumeHighlights: [
      "Built Campus Bus & Lab Tracker reducing student wait uncertainty using TypeScript & React",
      "Active competitive programmer & ACE Engineering College Hackathon participant",
    ],
    mockInterviewsCompleted: 2,
    weeklyPlan: {
      weeklyTheme: "Bridge Skill Gaps to Internship-Ready Proof of Work",
      rationale:
        "You already know Python and Git. Focusing your 14 hours on TypeScript REST APIs, automated tests, and finishing your deployed project unlocks internship applications.",
      tasks: [
        {
          dayRange: "Mon – Tue",
          block: "Learn",
          title: "Practice Zod Schema Validation & Typed Express Endpoints",
          outcome: "Handle invalid inputs with clean 400 error responses.",
          estimatedMinutes: 180,
          done: true,
        },
        {
          dayRange: "Wed – Thu",
          block: "Build",
          title: "Add Vitest Route Tests to Campus Tracker",
          outcome: "Verify 5 API edge cases passing in CI.",
          estimatedMinutes: 210,
          done: false,
        },
        {
          dayRange: "Fri",
          block: "Opportunity",
          title: "Finalize SIH Problem Statement Shortlist",
          outcome: "Select top 2 statements matching your stack with your 6-person team.",
          estimatedMinutes: 120,
          done: false,
        },
        {
          dayRange: "Sat",
          block: "Identity",
          title: "Rewrite 2 Resume Bullets with Measurable Outcomes",
          outcome: "Replace generic coursework lines with shipped project impact.",
          estimatedMinutes: 90,
          done: false,
        },
        {
          dayRange: "Sun",
          block: "Identity",
          title: "Run 1 AI Mock Technical Interview",
          outcome: "Explain backend Gemini security architecture clearly in 90 seconds.",
          estimatedMinutes: 60,
          done: false,
        },
      ],
      agentCheckInQuestion:
        "Which part of your Campus Tracker needs the most polish before sharing with internship recruiters?",
      generatedAt: "2026-12-04",
    },
  },
];
