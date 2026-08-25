import { useState, useEffect, useRef } from "react";

const C = {
  darkest:"#0E1720", dark:"#1A2626", darkMid:"#2C3E3D",
  slate3:"#A5B0BF", ivory:"#F7F4EE", cream:"#EDE6D8", creamDk:"#D6CCB8",
  ink:"#1C1C1C", muted:"#5A5248", faint:"#8B7E6A",
  red:"#C74634", redLt:"#FDEAE6", gold:"#B8935A", goldLt:"#D4B683", goldBg:"#F5EDDC",
  green:"#2E6B4A", greenLt:"#D6EEE1", white:"#FFFFFF",
};
const ADMIN_PIN = "SPRINT";

// ── Step 1 dropdown options ──────────────────────────────────────────────────
const BUSINESS_AREAS = [
  "Finance & Accounting","Supply Chain & Procurement","Human Resources",
  "Sales & Revenue","Customer Service & Support","Operations & Manufacturing",
  "Information Technology","Legal & Compliance","Marketing",
  "Research & Development","Other",
];
const FREQUENCY_OPTS = [
  "Multiple times per hour","Hourly","Multiple times per day",
  "Daily","Weekly","Monthly","Ad hoc / irregular",
];
const IMPACT_OPTS = [
  "Cost reduction","Time savings","Error reduction","Risk mitigation",
  "Revenue growth","Compliance","Customer experience","Employee experience","Decision quality",
];

// ── Step definitions (steps 2-8 unchanged) ──────────────────────────────────
const STEPS = [
  {
    id:1, name:"Problem Definition",
    subtitle:"Tightly scoped — one sentence — no ambiguity",
    hasForm: true,
    principle:"The quality of your Sprint output is determined almost entirely by the quality of what happens before the Sprint begins.",
    description:"Fill in each section below. The more specific you are about the problem, the better your Sprint outcome will be. Pay special attention to the Problem Statement — this is the hardest part and usually needs two or three iterations.",
    criteria:[
      "Company name and a clear use case title are provided",
      "Business area is identified",
      "Problem statement is specific — names a process, role, or outcome (not 'improve operations')",
      "The affected role and frequency are clear",
      "At least one measurable business impact type is selected",
    ],
    tips:[
      "If your problem statement has the word 'and' — it's two problems. Pick one.",
      "If a developer asks 'how would AI help with that?' and you can't answer — it's too vague.",
      "The use case title becomes the name of this Sprint effort. Make it descriptive.",
      "Impact type is not the solution — it's what the business gains if the problem is solved.",
    ],
    videoTitle:"Defining AI Use Cases: From Vague to Valuable",
    videoSearch:"oracle AI use case definition problem statement sprint",
  },
  {
    id:2, name:"Target Persona",
    subtitle:"One person · One role · The SME IS the persona",
    minLength:100,
    principle:"The SME who attends the Sprint IS the persona. Build for the person in the room, not an abstraction.",
    description:"Define a single, specific user. Not a department, not a job family — one representative individual with a role, responsibilities, and daily pain that connects directly to your problem statement.",
    criteria:[
      "One specific role and title (not 'finance team' or 'managers')",
      "Describes their daily workflow — what they actually do, step by step",
      "Connects their pain directly to the problem from Step 1",
      "Technical proficiency level noted (non-technical, power user, developer)",
      "Is someone who will actually use the prototype — not just benefit from it",
    ],
    template:"[Job Title] on the [Team Name] team.\n\nThey spend most of their day [primary responsibility]. A significant portion of their time goes to [specific painful task], which currently requires [manual steps or tools]. This creates [specific problem or delay].\n\nTechnical proficiency: [Non-technical / Comfortable with standard tools / Power user]\n\nConnection to the problem: [How this persona directly experiences the issue from Step 1]",
    goodExample:"Senior Accounts Payable Analyst on the Finance Operations team.\n\nThey spend most of their day reviewing invoices submitted through the ERP system. A significant portion — roughly 2-3 hours daily — goes to manually cross-referencing invoice numbers, vendor names, and amounts to spot potential duplicates before sending to the approval queue.\n\nTechnical proficiency: Comfortable with Excel and SAP, but not a developer.\n\nConnection to the problem: They are the person who currently catches duplicates manually and would be the primary user of an AI that flags them automatically.",
    badExample:"Finance team members who deal with invoices and approvals.",
    tips:[
      "Picture a specific person you've met at this customer. Write for them.",
      "The persona should be someone who would sit in the Sprint room.",
      "Avoid describing the executive sponsor as the persona — they sponsor, they don't use.",
      "If your prototype wouldn't change a single thing about this person's day, you have the wrong persona.",
    ],
    videoTitle:"User Research for AI: How to Define Your Target Persona",
    videoSearch:"oracle design thinking user persona AI sprint",
    placeholder:"Describe your target persona.\n\nInclude:\n• Their exact job title and team\n• What their typical workday looks like — specific tasks, not general responsibilities\n• The specific pain they experience related to your problem statement\n• Their level of technical comfort\n• Why they would be the primary user of the prototype",
    aiPrompt:`You are a senior facilitator for the Oracle AI Innovation Sprint Ideation Journey.

Evaluate this TARGET PERSONA definition. Approve it only if ALL of the following are true:
1. A SPECIFIC job title and role is named — not a team, department, or vague group
2. Their daily workflow is described with enough specificity for a developer to design for
3. There is a clear connection between their daily pain and the problem from Step 1
4. Technical proficiency is noted or implied
5. They are someone who would actually USE the prototype

Target Persona submitted:
{INPUT}

Respond ONLY with valid JSON, no markdown:
{"approved":false,"quality":"needs_work","summary":"","issues":[],"suggestions":[]}`
  },
  {
    id:3, name:"User Journey Map",
    subtitle:"AS-IS first · Pain points visible · AI intervention marked",
    minLength:120,
    principle:"Map the AS-IS world honestly before designing the TO-BE. You cannot shortcut a process you don't fully understand.",
    description:"Walk through the persona's current workflow step by step. Document what they do, where it slows down, and where AI could change the outcome.",
    criteria:[
      "Documents the AS-IS workflow — actual steps today, not the ideal future",
      "Identifies 2–3 specific pain points with context",
      "Notes what data or systems are touched at each step",
      "Marks where in the workflow AI intervention would make the biggest difference",
      "Includes a brief description of the TO-BE state",
    ],
    template:"AS-IS WORKFLOW (Current state):\nStep 1: [Persona does X] — Tool/system: [system]\nStep 2: [Persona does Y] — Pain point: [what goes wrong or takes too long]\nStep 3: [Persona does Z] — Data involved: [type of data]\n...\n\nKEY PAIN POINTS:\n• [Pain 1]: [What happens, how often, what it costs]\n• [Pain 2]: [What happens, how often, what it costs]\n\nWHERE AI INTERVENES: [Between Step X and Step Y — the AI would do Z automatically]\n\nTO-BE STATE: With AI, [describe the improved workflow in 2-3 sentences]",
    goodExample:"AS-IS:\nStep 1: AP Analyst receives invoice via email or ERP portal — system: SAP\nStep 2: Analyst manually checks invoice number, vendor, and amount against last 90 days of payment history — Pain: requires Excel VLOOKUP export, 10–15 min per invoice\nStep 3: If suspicious, escalates to AP Manager — Data: invoice PDF, payment history CSV\nStep 4: Manager reviews — averages 24-hour delay per escalation\n\nPAIN POINTS:\n• Duplicate detection is fully manual: 40–50 invoices per day, catches ~5% duplicates\n• High-confidence duplicates still require human escalation\n\nWHERE AI INTERVENES: Between Step 1 and Step 2 — AI scans invoices against payment history and flags likely duplicates with a confidence score before analyst opens them\n\nTO-BE: Analyst opens queue with invoices ranked by AI duplicate risk. High-confidence duplicates held for one-click confirmation rather than manual lookup. Review time: under 60 seconds for flagged items.",
    badExample:"Currently the team looks at invoices and checks if they're duplicates. It's slow and they miss some. With AI it would be faster.",
    tips:[
      "Walk through actual steps — don't summarize. 'Review invoice' is not a step.",
      "Pain points must be specific: '45 minutes' beats 'a long time'.",
      "Mark exactly where the AI enters the workflow.",
      "The TO-BE state should be narrated from the persona's perspective.",
    ],
    videoTitle:"Process Mapping for AI: From AS-IS to TO-BE",
    videoSearch:"oracle process mapping AI automation workflow design sprint",
    placeholder:"Map the current (AS-IS) workflow step by step.\n\nFor each step note:\n• What the persona does\n• What tool or system they use\n• Where the pain or friction occurs\n\nThen describe:\n• The 2–3 most painful moments in the journey\n• Where AI would intervene to change the outcome\n• What the TO-BE state looks like in practice",
    aiPrompt:`You are a senior facilitator for the Oracle AI Innovation Sprint Ideation Journey.

Evaluate this USER JOURNEY MAP. Approve only if ALL are true:
1. Describes CURRENT STATE workflow in specific steps — not the desired future state
2. At least 2 specific PAIN POINTS are identified with enough context to act on
3. Data or systems the persona touches are mentioned
4. A clear AI INTERVENTION POINT is identified
5. Brief TO-BE state description is included

User Journey Map submitted:
{INPUT}

Respond ONLY with valid JSON, no markdown:
{"approved":false,"quality":"needs_work","summary":"","issues":[],"suggestions":[]}`
  },
  {
    id:4, name:"Demo Scenarios",
    subtitle:"GIVEN · WHEN · THEN · WOW — write the story before you build it",
    minLength:100,
    principle:"If you cannot write the scenario before the Sprint, you cannot build it during the Sprint.",
    description:"Write the story of what the prototype will demonstrate. The WOW moment is the one that makes an executive sit up and vote yes — identify it before a single line of code is written.",
    criteria:[
      "All four elements present: GIVEN, WHEN, THEN, WOW",
      "GIVEN establishes realistic starting context",
      "WHEN describes a specific, observable trigger or action",
      "THEN describes what the AI specifically produces — not just 'AI processes it'",
      "WOW is the moment that makes an executive decide this is worth pursuing",
    ],
    template:"GIVEN: [The starting context — who, where, what situation they're in]\nWHEN: [The specific trigger or action that activates the AI]\nTHEN: [What the AI produces, surfaces, or does — be specific about the output]\nWOW: [The moment that demonstrates clear AI value to a non-technical executive — narrate it as a scene]\n\n(Add S2, S3 for additional scenarios if needed)",
    goodExample:"GIVEN: The AP Analyst has 47 invoices in her morning queue, including 3 from vendors she's flagged as suspicious before.\n\nWHEN: She opens the AI-assisted invoice review dashboard.\n\nTHEN: The AI has already ranked all 47 invoices by duplicate risk score. The top 3 are highlighted in red with a one-line explanation: 'Invoice #INV-2024-8821 matches Invoice #INV-2024-7203 (same vendor, same amount, submitted 3 days apart). Confidence: 94%.'\n\nWOW: The CFO watching the demo leans forward when the AI explains WHY it flagged an invoice — in plain English, with the evidence — before the analyst has touched anything. The analyst clicks 'Hold for review' in one click. The CFO says: 'How long would that have taken manually?' The analyst says: 'About 12 minutes per invoice.' The room goes quiet.",
    badExample:"GIVEN: User is in the system. WHEN: They press a button. THEN: AI processes the invoice. WOW: It works automatically.",
    tips:[
      "Write the WOW moment as if you're describing a scene in a movie. Who is watching? What do they say?",
      "The WOW is NOT 'it's fast.' The WOW is the specific unexpected capability AI brings.",
      "Write 2–3 scenarios if you have multiple use cases.",
      "If your THEN says 'AI analyzes it' — rewrite it. What specifically does it output?",
    ],
    videoTitle:"Writing Great Demo Scenarios: The GIVEN/WHEN/THEN/WOW Method",
    videoSearch:"oracle AI demo scenario writing sprint showcase",
    placeholder:"Write your scenario arc:\n\nGIVEN: [Starting context — who, where, what situation]\nWHEN: [The specific trigger]\nTHEN: [What the AI specifically produces or does]\nWOW: [The moment that makes an executive vote yes — narrate it]\n\nIf you have multiple use cases, write a scenario for each.",
    aiPrompt:`You are a senior facilitator for the Oracle AI Innovation Sprint Ideation Journey.

Evaluate these DEMO SCENARIOS. Approve only if ALL are true:
1. All four elements present: GIVEN, WHEN, THEN, WOW
2. GIVEN establishes specific realistic context
3. WHEN is a specific observable trigger
4. THEN describes a specific AI output — not just "AI processes it"
5. WOW describes a concrete moment of executive-visible value
6. Achievable as a prototype in 24–48 hours

Demo Scenarios submitted:
{INPUT}

Respond ONLY with valid JSON, no markdown:
{"approved":false,"quality":"needs_work","summary":"","issues":[],"suggestions":[]}`
  },
  {
    id:5, name:"Prototype Scope",
    subtitle:"IN SCOPE · OUT OF SCOPE · Technology is open",
    minLength:100,
    principle:"Scope creep kills Sprints. Define what you will NOT build as carefully as what you will build.",
    description:"List exactly what the prototype will demonstrate and what it won't. Technology choice stays open — Oracle alignment happens at the Code Innovate handoff.",
    criteria:[
      "IN SCOPE: specific features listed (not capabilities or goals)",
      "OUT OF SCOPE: specific things explicitly excluded",
      "Realistic for 24–48 hours of build time",
      "No Oracle product specified — technology is open during the Sprint",
      "Directly tied to the THEN/WOW from Step 4",
    ],
    template:"IN SCOPE (what will be demonstrated):\n• [Specific feature 1 — what the user sees/does]\n• [Specific feature 2 — what the AI produces]\n• [Specific feature 3 — the WOW output]\n\nOUT OF SCOPE (what will NOT be in the Sprint prototype):\n• [Specific capability excluded]\n• [Integration or system excluded]\n• [Edge case excluded]\n\nFIDELITY NOTE: The prototype will use [synthetic/representative] data. [UI polish level, authentication, etc.]",
    goodExample:"IN SCOPE:\n• Invoice queue UI ranking invoices by AI duplicate risk score\n• AI explanation panel: plain-English reason for each flag with confidence %\n• One-click 'Hold for review' and 'Clear' actions\n• Demo mode with 15 pre-loaded synthetic invoices including 3 obvious duplicates and 2 edge cases\n\nOUT OF SCOPE:\n• Real SAP integration (simulated data source)\n• Authentication / login flows\n• Invoice payment processing or approval workflows\n• Mobile UI\n• Non-invoice documents\n\nFIDELITY NOTE: Functional but not production-polished. Synthetic data. AI uses a prompt-based classifier for the demo — production implementation is Code Innovate's decision.",
    badExample:"We will build an AI invoice system. It should handle duplicates and maybe other things. We'll see what's realistic on Day 1.",
    tips:[
      "If you can't describe IN SCOPE in 5 bullets or fewer — scope it down.",
      "OUT OF SCOPE is not things you'd 'like to do someday' — it's things to pre-commit to declining.",
      "Technology is deliberately left open. Specifying Oracle products here is premature.",
      "The prototype needs to demonstrate the WOW moment, not a complete product.",
    ],
    videoTitle:"Scoping AI Prototypes: What to Build in 48 Hours",
    videoSearch:"oracle AI prototype scope sprint hackathon 48 hours agile",
    placeholder:"IN SCOPE — list specific features that WILL be built:\n\nOUT OF SCOPE — list specific things that will NOT be built:\n\nFIDELITY NOTE — any notes on what 'done' looks like for this prototype:",
    aiPrompt:`You are a senior facilitator for the Oracle AI Innovation Sprint Ideation Journey.

Evaluate this PROTOTYPE SCOPE. Approve only if ALL are true:
1. IN SCOPE lists SPECIFIC features — not vague capabilities
2. OUT OF SCOPE explicitly names excluded things
3. Realistic for 24–48 hour build
4. No specific Oracle products mandated
5. Scope maps to the THEN/WOW from Demo Scenarios

Prototype Scope submitted:
{INPUT}

Respond ONLY with valid JSON, no markdown:
{"approved":false,"quality":"needs_work","summary":"","issues":[],"suggestions":[]}`
  },
  {
    id:6, name:"Success Criteria",
    subtitle:"Business outcome · Technical proof · Executive confidence",
    minLength:80,
    principle:"If you cannot define success before the Sprint, the room will not be able to vote after it.",
    description:"Define exactly what needs to be true at the end of Day 2. Success has three dimensions: business outcome, technical feasibility, and executive confidence.",
    criteria:[
      "Business Outcome: a measurable change in time, cost, quality, or risk",
      "Technical Feasibility: what must work in the prototype for the demo to hold up",
      "Executive Confidence: what the exec audience would need to see to vote yes",
      "Criteria are specific and observable — not 'works well' or 'looks good'",
      "Connected to the original problem statement from Step 1",
    ],
    template:"BUSINESS OUTCOME:\nIf the prototype demonstrates this use case at scale, we would expect:\n• [Metric]: from [current baseline] to [target state]\n• [Time saved]: [specific estimate]\n\nTECHNICAL FEASIBILITY:\nThe prototype is successful if:\n• [AI does X accurately enough to be credible — specific threshold]\n• [The demo flows without errors through the WOW moment]\n\nEXECUTIVE CONFIDENCE:\nThe exec audience would vote yes if:\n• [They see X]\n• [They hear Y from the presenter]\n• [The demo shows Z without requiring explanation]",
    goodExample:"BUSINESS OUTCOME:\n• Reduce manual invoice review time: from 45 min/day to under 5 min/day\n• Decrease duplicate payment incidents: 90% reduction target\n• Save AP team ~180 hours/year in manual cross-referencing\n\nTECHNICAL FEASIBILITY:\n• AI correctly flags at least 4 of 5 planted duplicate invoices\n• Confidence scores shown (not just binary flags)\n• Plain-English explanation matches actual matched fields\n• No crashes during WOW demo sequence\n\nEXECUTIVE CONFIDENCE:\n• CFO sees AI explain WHY it flagged an invoice before analyst touches it\n• Analyst demonstrates one-click handling\n• CFO can picture this running in their actual invoice queue",
    badExample:"The prototype should work correctly and the executives should like it.",
    tips:[
      "Business outcomes must have numbers — even rough ones. 'Faster' is not a criterion.",
      "Technical feasibility criteria are the QA checklist for the WOW demo.",
      "Executive confidence criteria help you plan the Shark Tank presentation.",
      "If success is subjective, it will be argued about in the vote. Make it observable.",
    ],
    videoTitle:"Defining Success Metrics for AI Prototypes",
    videoSearch:"oracle AI business value metrics KPI prototype sprint success",
    placeholder:"BUSINESS OUTCOME — what measurable improvement does this prototype point toward?\n\nTECHNICAL FEASIBILITY — what must work in the prototype for the demo to be credible?\n\nEXECUTIVE CONFIDENCE — what would the exec audience need to see to vote yes?",
    aiPrompt:`You are a senior facilitator for the Oracle AI Innovation Sprint Ideation Journey.

Evaluate these SUCCESS CRITERIA. Approve only if ALL are true:
1. BUSINESS OUTCOME includes at least one measurable metric
2. TECHNICAL FEASIBILITY defines what must work in the prototype — specific, testable
3. EXECUTIVE CONFIDENCE describes what an exec needs to see or experience to vote yes
4. All criteria are observable — not subjective
5. Criteria connect to the problem statement from Step 1

Success Criteria submitted:
{INPUT}

Respond ONLY with valid JSON, no markdown:
{"approved":false,"quality":"needs_work","summary":"","issues":[],"suggestions":[]}`
  },
  {
    id:7, name:"Synthetic Data",
    subtitle:"Representative · Specific · No production data · Business rules preserved",
    minLength:80,
    principle:"Production data does not belong in a Sprint. Synthetic data that is realistic enough to tell the story is exactly what you need.",
    description:"Define the data the prototype needs to run and be convincing. The goal is to make the WOW moment credible without using real customer data.",
    criteria:[
      "Specific data types named (not just 'sample data' or 'test records')",
      "Volume noted — enough records to be credible in a demo",
      "Key characteristics described (formats, ranges, industry terms)",
      "Sensitive fields identified and marked for fabrication",
      "Business rules the data must follow are documented",
    ],
    template:"DATA TYPES NEEDED:\n• [Type 1]: [Description, format, volume]\n• [Type 2]: [Description, format, volume]\n\nKEY CHARACTERISTICS:\n• [Industry-specific term or format requirement]\n• [Date range or time period needed]\n• [Amount ranges or numeric constraints]\n\nSENSITIVE FIELDS (must be fabricated):\n• [Field 1] — [fabrication approach]\n\nBUSINESS RULES:\n• [Rule 1]: [specific constraint]\n\nDEMO PLANTS:\n• [Specific records needed to show the WOW moment]",
    goodExample:"DATA TYPES:\n• Invoice records: metadata (invoice #, vendor name, vendor ID, amount, date). Volume: 50 records.\n• Payment history: Last 90 days processed. Volume: 200 records.\n• Vendor master: 30 approved vendors.\n\nCHARACTERISTICS:\n• Invoice numbers: INV-YYYY-NNNN format\n• Amounts: $500–$75,000\n• Vendors: realistic B2B names (e.g. 'Meridian Logistics LLC')\n• Dates: within fiscal Q3 2024\n\nSENSITIVE FIELDS:\n• Vendor bank accounts — fabricate with realistic IBAN format\n• Submitter names — fictional names\n\nBUSINESS RULES:\n• Duplicate = same vendor + same amount + within 7 days\n• Near-duplicate = same vendor + amount within 5% + within 14 days\n\nDEMO PLANTS:\n• 3 exact duplicates, 2 near-duplicates, 1 false positive (AI should NOT flag)",
    badExample:"We need some invoice data to demo the system. The data should be realistic.",
    tips:[
      "Specify volume. '50 records' is more useful than 'some records.'",
      "Demo plants are the most important part — what records need to exist to show the WOW?",
      "Business rules tell the data generator what constraints to follow.",
      "Think through what the exec will ask: 'Is this real data?' Your answer: 'No, but it follows the same rules.'",
    ],
    videoTitle:"Designing Synthetic Data for AI Demos",
    videoSearch:"oracle synthetic data generation AI demo realistic data sprint",
    placeholder:"DATA TYPES NEEDED (with volume):\n\nKEY CHARACTERISTICS (formats, ranges, industry terms):\n\nSENSITIVE FIELDS to fabricate:\n\nBUSINESS RULES the data must follow:\n\nDEMO PLANTS (specific records needed to show the WOW moment):",
    aiPrompt:`You are a senior facilitator for the Oracle AI Innovation Sprint Ideation Journey.

Evaluate these SYNTHETIC DATA requirements. Approve only if ALL are true:
1. SPECIFIC data types are named — not just "sample data"
2. Volume is estimated
3. Key characteristics are described
4. Sensitive fields are identified
5. Business rules or constraints are documented
6. Demo plants are mentioned or implied

Synthetic Data requirements submitted:
{INPUT}

Respond ONLY with valid JSON, no markdown:
{"approved":false,"quality":"needs_work","summary":"","issues":[],"suggestions":[]}`
  },
  {
    id:8, name:"Team Makeup",
    subtitle:"Right roles · Right room · Right calendar commitment",
    minLength:80,
    principle:"The Sprint team is structured around the use case, not the org chart. If the wrong people are in the room, the right prototype cannot be built.",
    description:"Confirm who needs to be in the Sprint, what role they play, and that key calendar commitments are locked.",
    criteria:[
      "Customer required roles confirmed: Business Owner, Subject Matter Expert",
      "Oracle required roles confirmed: Delivery Lead, Technical Lead",
      "Exec sponsor calendared for Day 2 Shark Tank readout",
      "Optional roles noted: UX Designer, University Ambassador, Partner, Oracle AI Specialist",
      "Availability for full 24–48 hrs confirmed for all required participants",
    ],
    template:"CUSTOMER TEAM (Required):\n• Business Owner: [Name/Title] — responsible for use case ownership and Day 2 presentation\n• Subject Matter Expert (SME): [Name/Title] — connection to the AS-IS process\n• Executive Sponsor: [Name/Title] — attending Day 2 Shark Tank? [Yes/No/TBD]\n\nORACLE TEAM (Required):\n• Delivery Lead: [Name/Title]\n• Technical Lead: [Name/Title]\n• UX Designer: [Required/Optional/TBD]\n\nEXTENDED TEAM (Optional):\n• University Ambassador: [Requested/Not needed]\n• Partner: [Name/firm if applicable]\n• Oracle AI Specialist: [Requested/Not needed]\n\nCALENDAR:\n• Day 1 (full day): [Date]\n• Day 2 (full day + exec readout 2pm): [Date]\n• Exec sponsor Day 2 readout: [Confirmed/Needs confirmation]",
    goodExample:"CUSTOMER TEAM:\n• Business Owner: Director of Finance Operations — owns the invoice process, presents business impact on Day 2\n• SME: Senior AP Analyst — the persona from Step 2, available full 48 hours\n• Executive Sponsor: CFO — confirmed attending Day 2 Shark Tank at 2pm\n\nORACLE TEAM:\n• Delivery Lead: [Oracle Account Team Lead]\n• Technical Lead: [Oracle AI Engineer]\n• UX Designer: Requested — key for wireframing on Day 1\n\nEXTENDED:\n• University Ambassador: Requested from CAME Outcomes team\n• Oracle AI Specialist: On request for technology mapping\n\nCALENDAR:\n• Sprint targeting Q1 2025\n• Day 1 + Day 2 full-day: Business Owner + SME + Oracle team confirmed\n• CFO: Day 2 readout confirmed at 2pm",
    badExample:"We'll figure out the team closer to the Sprint date. Probably a few people from finance and some Oracle folks.",
    tips:[
      "No exec sponsor = no Sprint. The Shark Tank requires a decision-maker.",
      "The SME is the most critical customer participant. Without them, prototype screens will be wrong.",
      "University Ambassadors (CAME Outcomes) bring AI-native skills — request early.",
      "The UX Designer role is undervalued. Wireframes before code saves more time than anything else.",
    ],
    videoTitle:"Building the Right Sprint Team: Roles and Responsibilities",
    videoSearch:"oracle innovation sprint team roles design sprint facilitation",
    placeholder:"CUSTOMER TEAM (Business Owner, SME, Executive Sponsor):\n\nORACLE TEAM (Delivery Lead, Technical Lead, UX Designer):\n\nEXTENDED TEAM (University Ambassador, Partner, Oracle AI Specialist):\n\nCALENDAR CONFIRMATION (Day 1, Day 2, Exec Shark Tank):",
    aiPrompt:`You are a senior facilitator for the Oracle AI Innovation Sprint Ideation Journey.

Evaluate this TEAM MAKEUP. Approve only if ALL are true:
1. Customer REQUIRED roles addressed: Business Owner and Subject Matter Expert
2. Oracle REQUIRED roles addressed: Delivery Lead and Technical Lead
3. Executive Sponsor attendance for Day 2 is addressed
4. Optional roles acknowledged
5. Full-day availability for required participants mentioned or implied

Team Makeup submitted:
{INPUT}

Respond ONLY with valid JSON, no markdown:
{"approved":false,"quality":"needs_work","summary":"","issues":[],"suggestions":[]}`
  },
];

// ── Step 1 helpers ────────────────────────────────────────────────────────────
function buildStep1Prompt(d) {
  return `You are a senior facilitator for the Oracle AI Innovation Sprint Ideation Journey.

Evaluate this PROBLEM DEFINITION for a Sprint use case:

COMPANY: ${d.companyName}
USE CASE TITLE: ${d.useCaseTitle}
BUSINESS AREA: ${d.businessArea}
PROBLEM STATEMENT: ${d.problemStatement}
WHO IS AFFECTED: ${d.affectedRole}
HOW OFTEN: ${d.frequency}
CURRENT WORKAROUND: ${d.currentWorkaround||'Not specified'}
BUSINESS IMPACT TYPES: ${d.businessImpact.join(', ')||'None selected'}
ESTIMATED IMPACT: ${d.estimatedImpact||'Not specified'}

Evaluate against these criteria:
1. SPECIFIC: Is the problem statement specific enough to build a prototype around? (Names a particular process — not "improve operations")
2. AI-APPROPRIATE: Does this require AI reasoning, generation, or pattern recognition — or could a simple rule/workflow handle it?
3. SCOPED: Can a meaningful prototype be built in 24–48 hours?
4. IMPACT: Is there a clear business impact implied or stated?
5. USE CASE TITLE: Is the title descriptive and specific enough?

Be constructive but critical. Vague problem statements must not pass.
If the problem statement needs improvement, suggest a specific "How Might We" (HMW) rewrite.

Respond ONLY with valid JSON, no markdown:
{"approved":false,"quality":"needs_work","summary":"","issues":[],"suggestions":[]}`;
}

function assembleStep1(d) {
  return [
    `Company: ${d.companyName}`,
    `Use Case: ${d.useCaseTitle}`,
    `Business Area: ${d.businessArea}`,
    ``,
    `Problem: ${d.problemStatement}`,
    `Affected: ${d.affectedRole}`,
    `Frequency: ${d.frequency}`,
    d.currentWorkaround ? `Workaround: ${d.currentWorkaround}` : null,
    `Business impact: ${d.businessImpact.join(', ')}`,
    d.estimatedImpact ? `Estimated impact: ${d.estimatedImpact}` : null,
  ].filter(Boolean).join('\n');
}

// ── Step 2 helpers ────────────────────────────────────────────────────────────
function buildStep2Prompt(d, ctx) {
  const tasks = d.dailyTasks.filter(t=>t.trim()).map(t=>`• ${t}`).join('\n');
  return `You are a senior facilitator for the Oracle AI Innovation Sprint Ideation Journey.

Evaluate this TARGET PERSONA for:
Company: ${ctx.companyName}
Use Case: ${ctx.useCaseTitle}
Problem from Step 1: ${ctx.problemStatement}

PERSONA:
Job Title: ${d.jobTitle}
Department / Team: ${d.department}
Technical Proficiency: ${d.proficiency||'Not specified'}

Primary Responsibility: ${d.primaryResponsibility}
Daily Tasks That Take Most Time:
${tasks||'Not specified'}
Systems / Tools Used: ${d.toolsUsed||'Not specified'}

Specific Pain: ${d.specificPain}
Pain Cost: ${d.painCost||'Not specified'}

Connection to Problem: ${d.problemConnection}
Sprint Participation: ${d.sprintParticipation||'TBD'}
Sprint Role: ${d.sprintRole||'Not specified'}

Evaluate against these criteria:
1. SPECIFIC ROLE: Is a specific job title and team named — not "users" or "the team"?
2. DAILY WORKFLOW: Are the daily tasks specific enough for a developer to design for this person?
3. PAIN CONNECTION: Is their specific pain clearly and directly linked to the Step 1 problem?
4. AI VALUE: Would this persona clearly notice the difference the AI prototype makes in their day?
5. SPRINT READINESS: Is this person the right participant — not just a stakeholder, but someone who lives the problem?

Be constructive but direct. Vague personas ("finance team members") must not pass.

Respond ONLY with valid JSON, no markdown:
{"approved":false,"quality":"needs_work","summary":"","issues":[],"suggestions":[]}`;
}

function assembleStep2(d) {
  const tasks = d.dailyTasks.filter(t=>t.trim());
  return [
    `Job Title: ${d.jobTitle}`,
    `Department: ${d.department}`,
    `Technical Proficiency: ${d.proficiency}`,
    ``,
    `Primary Responsibility: ${d.primaryResponsibility}`,
    tasks.length ? `Daily Tasks:\n${tasks.map(t=>`• ${t}`).join('\n')}` : null,
    d.toolsUsed ? `Tools Used: ${d.toolsUsed}` : null,
    ``,
    `Specific Pain: ${d.specificPain}`,
    d.painCost ? `Pain Cost: ${d.painCost}` : null,
    ``,
    `Connection to Problem: ${d.problemConnection}`,
    d.sprintParticipation ? `Sprint Participation: ${d.sprintParticipation}` : null,
    d.sprintRole ? `Sprint Role: ${d.sprintRole}` : null,
  ].filter(Boolean).join('\n');
}

// ── AI review (calls server-side proxy — key stays on the server) ─────────────
async function reviewWithAI(prompt) {
  try {
    const res = await fetch("/api/review",{
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify({prompt}),
    });
    const data = await res.json();
    const raw = data.content?.[0]?.text||"{}";
    return JSON.parse(raw.replace(/```json|```/g,"").trim());
  } catch {
    return {approved:false,quality:"needs_work",summary:"AI reviewer unavailable. Check your connection and try again.",issues:["Connection error"],suggestions:["Try again in a moment"]};
  }
}

// ── Styled input helpers ──────────────────────────────────────────────────────
const inputBase = (hasErr=false) => ({
  width:"100%", boxSizing:"border-box",
  padding:"0.58rem 0.8rem",
  border:`1px solid ${hasErr?C.red:C.creamDk}`,
  borderRadius:4, fontSize:"0.9rem",
  fontFamily:"system-ui,sans-serif",
  color:C.ink, background:C.white,
  outline:"none", transition:"border-color 0.15s",
});
const selectBase = (hasErr=false) => ({
  ...inputBase(hasErr),
  appearance:"none",
  backgroundImage:`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6' viewBox='0 0 10 6'%3E%3Cpath fill='%238B7E6A' d='M5 6L0 0h10z'/%3E%3C/svg%3E")`,
  backgroundRepeat:"no-repeat",
  backgroundPosition:"right 0.75rem center",
  paddingRight:"2.2rem",
  cursor:"pointer",
});

// ── Step 1 form component ─────────────────────────────────────────────────────
function Step1Form({data, onChange, showVal}) {
  const set = (k,v) => onChange({...data,[k]:v});
  const tog = opt => {
    const next = data.businessImpact.includes(opt)
      ? data.businessImpact.filter(x=>x!==opt)
      : [...data.businessImpact,opt];
    onChange({...data,businessImpact:next});
  };
  const req = (k,min=1) => showVal && (data[k]?.trim?.()?.length||0)<min;

  const SectionCard = ({title,children}) => (
    <div style={{marginBottom:"1.1rem",border:`1px solid ${C.creamDk}`,borderRadius:6,overflow:"hidden"}}>
      <div style={{padding:"0.5rem 1rem",background:C.cream,borderBottom:`1px solid ${C.creamDk}`,
        display:"flex",alignItems:"center",gap:"0.5rem"}}>
        <div style={{width:"2px",height:"1rem",background:C.gold,borderRadius:1}}/>
        <span style={{fontFamily:"system-ui,sans-serif",fontSize:"0.72rem",fontWeight:700,
          letterSpacing:"0.16em",textTransform:"uppercase",color:C.faint}}>{title}</span>
      </div>
      <div style={{padding:"1rem",background:C.white,display:"flex",flexDirection:"column",gap:"0.75rem"}}>
        {children}
      </div>
    </div>
  );

  const Label = ({text,required=true,hint}) => (
    <div style={{marginBottom:"0.3rem"}}>
      <span style={{fontFamily:"system-ui,sans-serif",fontSize:"0.78rem",fontWeight:600,color:C.muted}}>
        {text}
      </span>
      {required&&<span style={{color:C.gold,marginLeft:"0.2rem"}}>*</span>}
      {hint&&<span style={{fontFamily:"system-ui,sans-serif",fontSize:"0.73rem",color:C.faint,marginLeft:"0.4rem"}}>— {hint}</span>}
    </div>
  );

  return (
    <div>
      <SectionCard title="Project Context">
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"0.75rem"}}>
          <div>
            <Label text="Company Name"/>
            <input type="text" value={data.companyName}
              onChange={e=>set("companyName",e.target.value)}
              placeholder="e.g. Acme Corporation"
              style={inputBase(req("companyName"))}/>
            {req("companyName")&&<div style={{fontSize:"0.72rem",color:C.red,marginTop:"0.25rem"}}>Required</div>}
          </div>
          <div>
            <Label text="Use Case Title" hint="what you want to call this Sprint"/>
            <input type="text" value={data.useCaseTitle}
              onChange={e=>set("useCaseTitle",e.target.value)}
              placeholder="e.g. Invoice Duplicate Detection"
              style={inputBase(req("useCaseTitle"))}/>
            {req("useCaseTitle")&&<div style={{fontSize:"0.72rem",color:C.red,marginTop:"0.25rem"}}>Required</div>}
          </div>
        </div>
      </SectionCard>

      <SectionCard title="The Problem">
        <div>
          <Label text="Business Area"/>
          <select value={data.businessArea} onChange={e=>set("businessArea",e.target.value)}
            style={selectBase(req("businessArea"))}>
            <option value="">Select a business area...</option>
            {BUSINESS_AREAS.map(o=><option key={o} value={o}>{o}</option>)}
          </select>
          {req("businessArea")&&<div style={{fontSize:"0.72rem",color:C.red,marginTop:"0.25rem"}}>Required</div>}
        </div>

        <div>
          <Label text="Problem Statement" hint="one specific sentence describing the problem"/>
          <textarea value={data.problemStatement}
            onChange={e=>set("problemStatement",e.target.value)}
            placeholder="e.g. The AP team manually cross-references 40–50 invoices per day against payment history to detect duplicates, taking 10–15 minutes per invoice with an error rate of ~5%."
            rows={3}
            style={{...inputBase(req("problemStatement",20)),resize:"vertical",lineHeight:1.65}}/>
          <div style={{display:"flex",justifyContent:"space-between",marginTop:"0.25rem"}}>
            {req("problemStatement",20)&&<div style={{fontSize:"0.72rem",color:C.red}}>Minimum 20 characters — be specific</div>}
            <div style={{fontSize:"0.7rem",color:C.faint,marginLeft:"auto"}}>
              {data.problemStatement.length} chars
            </div>
          </div>
        </div>

        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"0.75rem"}}>
          <div>
            <Label text="Who experiences this problem?"/>
            <input type="text" value={data.affectedRole}
              onChange={e=>set("affectedRole",e.target.value)}
              placeholder="e.g. Accounts Payable Analyst"
              style={inputBase(req("affectedRole"))}/>
            {req("affectedRole")&&<div style={{fontSize:"0.72rem",color:C.red,marginTop:"0.25rem"}}>Required</div>}
          </div>
          <div>
            <Label text="How often does it occur?"/>
            <select value={data.frequency} onChange={e=>set("frequency",e.target.value)}
              style={selectBase(req("frequency"))}>
              <option value="">Select frequency...</option>
              {FREQUENCY_OPTS.map(o=><option key={o} value={o}>{o}</option>)}
            </select>
            {req("frequency")&&<div style={{fontSize:"0.72rem",color:C.red,marginTop:"0.25rem"}}>Required</div>}
          </div>
        </div>
      </SectionCard>

      <SectionCard title="The Impact">
        <div>
          <Label text="Current manual workaround" required={false} hint="what happens today without AI"/>
          <textarea value={data.currentWorkaround}
            onChange={e=>set("currentWorkaround",e.target.value)}
            placeholder="e.g. AP analysts export payment history to Excel and use VLOOKUP to cross-reference invoice numbers manually before approving."
            rows={2}
            style={{...inputBase(),resize:"vertical",lineHeight:1.65}}/>
        </div>

        <div>
          <Label text="What type of business impact does this create?"/>
          <div style={{display:"flex",flexWrap:"wrap",gap:"0.45rem",marginTop:"0.15rem"}}>
            {IMPACT_OPTS.map(opt=>{
              const sel = data.businessImpact.includes(opt);
              return (
                <button key={opt} onClick={()=>tog(opt)} type="button" style={{
                  padding:"0.3rem 0.75rem",
                  border:`1px solid ${sel?C.gold:C.creamDk}`,
                  borderRadius:20,
                  background:sel?C.goldBg:C.white,
                  color:sel?C.gold:C.muted,
                  fontFamily:"system-ui,sans-serif",
                  fontSize:"0.82rem",fontWeight:sel?600:400,
                  cursor:"pointer",transition:"all 0.15s",
                }}>
                  {sel?"✓ ":""}{opt}
                </button>
              );
            })}
          </div>
          {showVal&&data.businessImpact.length===0&&(
            <div style={{fontSize:"0.72rem",color:C.red,marginTop:"0.35rem"}}>
              Select at least one impact type
            </div>
          )}
        </div>

        <div>
          <Label text="Estimated time or cost impact" required={false} hint="even a rough number helps"/>
          <input type="text" value={data.estimatedImpact}
            onChange={e=>set("estimatedImpact",e.target.value)}
            placeholder="e.g. 2–3 hours per day across 4 analysts, ~12 duplicate payments per month averaging $3K each"
            style={inputBase()}/>
        </div>
      </SectionCard>
    </div>
  );
}

// ── Step 2 form component ─────────────────────────────────────────────────────
const PROFICIENCY_OPTS = [
  { val:"Non-technical",   desc:"Doesn't use complex tools day-to-day" },
  { val:"Standard tools",  desc:"Excel, email, ERP navigation" },
  { val:"Power user",      desc:"Advanced reporting, dashboards, SQL" },
  { val:"Developer",       desc:"Writes code, scripts, or builds integrations" },
];
const PARTICIPATION_OPTS = ["Yes — confirmed","Likely","TBD"];
const SPRINT_ROLES = [
  "Subject Matter Expert (SME)",
  "Business Owner",
  "Both SME and Business Owner",
  "Technical Team Member",
  "Observer / Reviewer",
];

function Step2Form({data, onChange, showVal}) {
  const set = (k,v) => onChange({...data,[k]:v});

  // Dynamic task list handlers
  const addTask = () => {
    if(data.dailyTasks.length < 4) onChange({...data, dailyTasks:[...data.dailyTasks,""]});
  };
  const updateTask = (idx,val) => {
    const t=[...data.dailyTasks]; t[idx]=val; onChange({...data,dailyTasks:t});
  };
  const removeTask = idx => {
    onChange({...data, dailyTasks:data.dailyTasks.filter((_,i)=>i!==idx)});
  };

  const req = (k,min=1) => showVal && (data[k]?.trim?.()?.length||0)<min;

  const SectionCard = ({title,children}) => (
    <div style={{marginBottom:"1.1rem",border:`1px solid ${C.creamDk}`,borderRadius:6,overflow:"hidden"}}>
      <div style={{padding:"0.5rem 1rem",background:C.cream,borderBottom:`1px solid ${C.creamDk}`,
        display:"flex",alignItems:"center",gap:"0.5rem"}}>
        <div style={{width:"2px",height:"1rem",background:C.gold,borderRadius:1}}/>
        <span style={{fontFamily:"system-ui,sans-serif",fontSize:"0.72rem",fontWeight:700,
          letterSpacing:"0.16em",textTransform:"uppercase",color:C.faint}}>{title}</span>
      </div>
      <div style={{padding:"1rem",background:C.white,display:"flex",flexDirection:"column",gap:"0.75rem"}}>
        {children}
      </div>
    </div>
  );

  const Label = ({text,required=true,hint}) => (
    <div style={{marginBottom:"0.3rem"}}>
      <span style={{fontFamily:"system-ui,sans-serif",fontSize:"0.78rem",fontWeight:600,color:C.muted}}>
        {text}
      </span>
      {required&&<span style={{color:C.gold,marginLeft:"0.2rem"}}>*</span>}
      {hint&&<span style={{fontFamily:"system-ui,sans-serif",fontSize:"0.73rem",color:C.faint,marginLeft:"0.4rem"}}>— {hint}</span>}
    </div>
  );

  return (
    <div>
      {/* Section 1: The Person */}
      <SectionCard title="The Person">
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"0.75rem"}}>
          <div>
            <Label text="Job Title"/>
            <input type="text" value={data.jobTitle}
              onChange={e=>set("jobTitle",e.target.value)}
              placeholder="e.g. Senior Accounts Payable Analyst"
              style={inputBase(req("jobTitle"))}/>
            {req("jobTitle")&&<div style={{fontSize:"0.72rem",color:C.red,marginTop:"0.25rem"}}>Required</div>}
          </div>
          <div>
            <Label text="Department / Team"/>
            <input type="text" value={data.department}
              onChange={e=>set("department",e.target.value)}
              placeholder="e.g. Finance Operations"
              style={inputBase(req("department"))}/>
            {req("department")&&<div style={{fontSize:"0.72rem",color:C.red,marginTop:"0.25rem"}}>Required</div>}
          </div>
        </div>

        <div>
          <Label text="Technical Proficiency" hint="select one"/>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"0.5rem",marginTop:"0.15rem"}}>
            {PROFICIENCY_OPTS.map(p=>{
              const sel = data.proficiency===p.val;
              return (
                <button key={p.val} onClick={()=>set("proficiency",p.val)} type="button" style={{
                  padding:"0.55rem 0.8rem",
                  border:`1px solid ${sel?C.gold:C.creamDk}`,
                  borderRadius:5,
                  background:sel?C.goldBg:C.white,
                  textAlign:"left",cursor:"pointer",
                  transition:"all 0.15s",
                }}>
                  <div style={{fontFamily:"system-ui,sans-serif",fontSize:"0.83rem",
                    fontWeight:sel?600:500,color:sel?C.gold:C.ink,marginBottom:"0.15rem"}}>
                    {sel?"✓ ":""}{p.val}
                  </div>
                  <div style={{fontFamily:"system-ui,sans-serif",fontSize:"0.73rem",color:C.faint}}>
                    {p.desc}
                  </div>
                </button>
              );
            })}
          </div>
          {showVal&&!data.proficiency&&(
            <div style={{fontSize:"0.72rem",color:C.red,marginTop:"0.35rem"}}>Select a proficiency level</div>
          )}
        </div>
      </SectionCard>

      {/* Section 2: Their Daily Reality */}
      <SectionCard title="Their Daily Reality">
        <div>
          <Label text="Primary responsibility" hint="complete the sentence: 'Their main job is to...'"/>
          <input type="text" value={data.primaryResponsibility}
            onChange={e=>set("primaryResponsibility",e.target.value)}
            placeholder="e.g. review and approve incoming invoices through the ERP system"
            style={inputBase(req("primaryResponsibility"))}/>
          {req("primaryResponsibility")&&<div style={{fontSize:"0.72rem",color:C.red,marginTop:"0.25rem"}}>Required</div>}
        </div>

        <div>
          <Label text="What tasks consume most of their time?" hint="add up to 4 — most time-consuming first"/>
          <div style={{display:"flex",flexDirection:"column",gap:"0.4rem"}}>
            {data.dailyTasks.map((task,idx)=>(
              <div key={idx} style={{display:"flex",alignItems:"center",gap:"0.5rem"}}>
                <div style={{
                  width:"1.4rem",height:"1.4rem",borderRadius:"50%",
                  background:C.cream,border:`1px solid ${C.creamDk}`,
                  display:"flex",alignItems:"center",justifyContent:"center",
                  fontFamily:"Georgia,serif",fontSize:"0.75rem",fontStyle:"italic",
                  color:C.gold,flexShrink:0,
                }}>{idx+1}</div>
                <input type="text" value={task}
                  onChange={e=>updateTask(idx,e.target.value)}
                  placeholder={idx===0?"e.g. Cross-referencing invoice numbers against payment history":
                    idx===1?"e.g. Managing the invoice approval queue":
                    idx===2?"e.g. Escalating suspicious invoices to the AP Manager":
                    "e.g. Reconciling payment discrepancies at month end"}
                  style={{...inputBase(),flex:1}}/>
                {data.dailyTasks.length>1&&(
                  <button onClick={()=>removeTask(idx)} type="button" style={{
                    width:"1.5rem",height:"1.5rem",borderRadius:"50%",
                    background:C.cream,border:`1px solid ${C.creamDk}`,
                    color:C.faint,cursor:"pointer",fontSize:"0.85rem",
                    display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,
                  }}>×</button>
                )}
              </div>
            ))}
          </div>
          {showVal&&data.dailyTasks.filter(t=>t.trim()).length===0&&(
            <div style={{fontSize:"0.72rem",color:C.red,marginTop:"0.3rem"}}>Add at least one task</div>
          )}
          {data.dailyTasks.length<4&&(
            <button onClick={addTask} type="button" style={{
              marginTop:"0.4rem",padding:"0.3rem 0.7rem",
              background:C.ivory,border:`1px dashed ${C.creamDk}`,
              borderRadius:4,cursor:"pointer",
              fontFamily:"system-ui,sans-serif",fontSize:"0.78rem",color:C.faint,
            }}>
              + Add another task
            </button>
          )}
        </div>

        <div>
          <Label text="Systems and tools they use daily" required={false}/>
          <input type="text" value={data.toolsUsed}
            onChange={e=>set("toolsUsed",e.target.value)}
            placeholder="e.g. SAP, Microsoft Excel, Outlook, ServiceNow"
            style={inputBase()}/>
        </div>
      </SectionCard>

      {/* Section 3: Their Pain */}
      <SectionCard title="Their Pain">
        <div>
          <Label text="What is the specific pain they experience related to the problem?"/>
          <textarea value={data.specificPain}
            onChange={e=>set("specificPain",e.target.value)}
            placeholder="e.g. Spends 2–3 hours daily manually cross-referencing invoice numbers against 90 days of payment history in Excel using VLOOKUP. Error-prone, catches only ~5% of actual duplicates, and creates a bottleneck when suspicious invoices need manager escalation."
            rows={3}
            style={{...inputBase(req("specificPain",30)),resize:"vertical",lineHeight:1.65}}/>
          {req("specificPain",30)&&<div style={{fontSize:"0.72rem",color:C.red,marginTop:"0.25rem"}}>Describe the pain in detail (minimum 30 characters)</div>}
        </div>

        <div>
          <Label text="What does this pain cost them?" required={false} hint="time, stress, rework, errors"/>
          <input type="text" value={data.painCost}
            onChange={e=>set("painCost",e.target.value)}
            placeholder="e.g. ~2.5 hours per day in manual review, high cognitive load, occasional double-payments discovered too late"
            style={inputBase()}/>
        </div>
      </SectionCard>

      {/* Section 4: Sprint Connection */}
      <SectionCard title="Sprint Connection">
        <div>
          <Label text="How does this persona directly connect to the problem defined in Step 1?"/>
          <textarea value={data.problemConnection}
            onChange={e=>set("problemConnection",e.target.value)}
            placeholder="e.g. This persona IS the person who currently performs the manual duplicate detection described in Step 1. The AI prototype would directly replace their most time-consuming daily task with a one-click review of AI-flagged invoices."
            rows={2}
            style={{...inputBase(req("problemConnection",20)),resize:"vertical",lineHeight:1.65}}/>
          {req("problemConnection",20)&&<div style={{fontSize:"0.72rem",color:C.red,marginTop:"0.25rem"}}>Required — make the connection explicit</div>}
        </div>

        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"0.75rem"}}>
          <div>
            <Label text="Will this person attend the Sprint?"/>
            <div style={{display:"flex",gap:"0.45rem",marginTop:"0.15rem"}}>
              {PARTICIPATION_OPTS.map(opt=>{
                const sel=data.sprintParticipation===opt;
                return (
                  <button key={opt} onClick={()=>set("sprintParticipation",opt)} type="button" style={{
                    flex:1,padding:"0.4rem 0.3rem",
                    border:`1px solid ${sel?(opt==="Yes — confirmed"?C.green:C.gold):C.creamDk}`,
                    borderRadius:4,
                    background:sel?(opt==="Yes — confirmed"?C.greenLt:C.goldBg):C.white,
                    color:sel?(opt==="Yes — confirmed"?C.green:C.gold):C.muted,
                    fontFamily:"system-ui,sans-serif",fontSize:"0.75rem",fontWeight:sel?600:400,
                    cursor:"pointer",transition:"all 0.15s",
                  }}>{opt}</button>
                );
              })}
            </div>
            {showVal&&!data.sprintParticipation&&(
              <div style={{fontSize:"0.72rem",color:C.red,marginTop:"0.3rem"}}>Required</div>
            )}
          </div>
          <div>
            <Label text="Their role in the Sprint" required={false}/>
            <select value={data.sprintRole} onChange={e=>set("sprintRole",e.target.value)}
              style={selectBase()}>
              <option value="">Select a role...</option>
              {SPRINT_ROLES.map(r=><option key={r} value={r}>{r}</option>)}
            </select>
          </div>
        </div>
      </SectionCard>
    </div>
  );
}

// ── Feedback panel ────────────────────────────────────────────────────────────
function FeedbackPanel({fb}) {
  if(!fb) return null;
  return (
    <div style={{borderRadius:6,overflow:"hidden",
      border:`1px solid ${fb.approved?"#b7dfc9":"#f3c5b9"}`,marginBottom:"1.2rem"}}>
      <div style={{padding:"0.75rem 1.2rem",background:fb.approved?C.greenLt:C.redLt,
        display:"flex",alignItems:"center",gap:"0.6rem"}}>
        <div style={{width:8,height:8,borderRadius:"50%",background:fb.approved?C.green:C.red,flexShrink:0}}/>
        <span style={{fontFamily:"system-ui,sans-serif",fontSize:"0.75rem",fontWeight:700,
          letterSpacing:"0.12em",textTransform:"uppercase",color:fb.approved?C.green:C.red}}>
          {fb.approved?"Approved":"Needs Improvement"} — {(fb.quality||"").replace(/_/g," ")}
        </span>
      </div>
      <div style={{padding:"1rem 1.2rem",background:C.white}}>
        <p style={{fontFamily:"system-ui,sans-serif",fontSize:"0.88rem",color:C.ink,lineHeight:1.65,
          marginBottom:(fb.issues?.length||fb.suggestions?.length)?"0.9rem":0}}>
          {fb.summary}
        </p>
        {fb.issues?.length>0&&(
          <div style={{marginBottom:"0.8rem"}}>
            <div style={{fontFamily:"system-ui,sans-serif",fontSize:"0.7rem",fontWeight:700,
              letterSpacing:"0.14em",textTransform:"uppercase",color:C.red,marginBottom:"0.4rem"}}>
              Issues to address
            </div>
            {fb.issues.map((x,i)=>(
              <div key={i} style={{display:"flex",gap:"0.6rem",marginBottom:"0.3rem",
                paddingLeft:"0.8rem",borderLeft:`2px solid ${C.red}`}}>
                <span style={{fontFamily:"system-ui,sans-serif",fontSize:"0.83rem",color:C.muted,lineHeight:1.5}}>{x}</span>
              </div>
            ))}
          </div>
        )}
        {fb.suggestions?.length>0&&(
          <div>
            <div style={{fontFamily:"system-ui,sans-serif",fontSize:"0.7rem",fontWeight:700,
              letterSpacing:"0.14em",textTransform:"uppercase",color:C.gold,marginBottom:"0.4rem"}}>
              Suggestions
            </div>
            {fb.suggestions.map((x,i)=>(
              <div key={i} style={{display:"flex",gap:"0.6rem",marginBottom:"0.3rem",
                paddingLeft:"0.8rem",borderLeft:`2px solid ${C.gold}`}}>
                <span style={{fontFamily:"system-ui,sans-serif",fontSize:"0.83rem",color:C.muted,lineHeight:1.5}}>{x}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Help panel (steps 2-8) ────────────────────────────────────────────────────
function HelpPanel({step, onUseTemplate}) {
  const [tab, setTab] = useState("guide");
  const tabs = [{id:"guide",label:"📋 Guide"},{id:"template",label:"✏️ Template"},{id:"examples",label:"💡 Examples"},{id:"video",label:"🎬 Tutorial"}];
  return (
    <div style={{border:`1px solid ${C.creamDk}`,borderRadius:6,overflow:"hidden",marginBottom:"1.2rem"}}>
      <div style={{display:"flex",background:C.cream,borderBottom:`1px solid ${C.creamDk}`}}>
        {tabs.map(t=>(
          <button key={t.id} onClick={()=>setTab(t.id)} style={{
            flex:1,padding:"0.5rem 0.4rem",border:"none",
            background:tab===t.id?C.ivory:"transparent",
            borderBottom:tab===t.id?`2px solid ${C.gold}`:"2px solid transparent",
            color:tab===t.id?C.ink:C.faint,
            fontFamily:"system-ui,sans-serif",fontSize:"0.73rem",fontWeight:tab===t.id?600:400,
            cursor:"pointer",transition:"all 0.15s",
          }}>{t.label}</button>
        ))}
      </div>
      <div style={{padding:"1rem 1.2rem",background:C.ivory}}>
        {tab==="guide"&&(
          <div>
            <div style={{fontFamily:"Georgia,serif",fontSize:"0.87rem",fontStyle:"italic",
              color:C.gold,borderLeft:`2px solid ${C.gold}`,paddingLeft:"0.8rem",
              marginBottom:"0.9rem",lineHeight:1.55}}>
              "{step.principle}"
            </div>
            <p style={{fontFamily:"system-ui,sans-serif",fontSize:"0.84rem",color:C.muted,lineHeight:1.6,marginBottom:"0.9rem"}}>
              {step.description}
            </p>
            <div style={{fontFamily:"system-ui,sans-serif",fontSize:"0.7rem",fontWeight:700,
              letterSpacing:"0.14em",textTransform:"uppercase",color:C.faint,marginBottom:"0.5rem"}}>
              Criteria for approval
            </div>
            {step.criteria.map((c,i)=>(
              <div key={i} style={{display:"flex",gap:"0.6rem",marginBottom:"0.35rem"}}>
                <span style={{color:C.gold,fontWeight:700,flexShrink:0,fontSize:"0.8rem"}}>✓</span>
                <span style={{fontFamily:"system-ui,sans-serif",fontSize:"0.83rem",color:C.muted,lineHeight:1.45}}>{c}</span>
              </div>
            ))}
            {step.tips&&<>
              <div style={{fontFamily:"system-ui,sans-serif",fontSize:"0.7rem",fontWeight:700,
                letterSpacing:"0.14em",textTransform:"uppercase",color:C.faint,marginTop:"0.9rem",marginBottom:"0.5rem"}}>
                Practical tips
              </div>
              {step.tips.map((t,i)=>(
                <div key={i} style={{display:"flex",gap:"0.6rem",marginBottom:"0.3rem"}}>
                  <span style={{color:C.faint,flexShrink:0,fontSize:"0.8rem"}}>→</span>
                  <span style={{fontFamily:"system-ui,sans-serif",fontSize:"0.83rem",color:C.muted,lineHeight:1.45}}>{t}</span>
                </div>
              ))}
            </>}
          </div>
        )}
        {tab==="template"&&(
          <div>
            <div style={{fontFamily:"system-ui,sans-serif",fontSize:"0.7rem",fontWeight:700,
              letterSpacing:"0.14em",textTransform:"uppercase",color:C.faint,marginBottom:"0.5rem"}}>
              Starter template
            </div>
            <pre style={{fontFamily:"'Courier New',monospace",fontSize:"0.79rem",color:C.muted,
              background:C.cream,padding:"0.9rem",borderRadius:4,border:`1px solid ${C.creamDk}`,
              whiteSpace:"pre-wrap",wordBreak:"break-word",marginBottom:"0.8rem",lineHeight:1.6}}>
              {step.template}
            </pre>
            <button onClick={()=>onUseTemplate(step.template)} style={{
              background:C.darkest,color:C.ivory,border:"none",
              padding:"0.48rem 1rem",borderRadius:4,cursor:"pointer",
              fontFamily:"system-ui,sans-serif",fontSize:"0.82rem",fontWeight:500}}>
              Use this template →
            </button>
          </div>
        )}
        {tab==="examples"&&(
          <div>
            <div style={{marginBottom:"1rem"}}>
              <div style={{display:"flex",alignItems:"center",gap:"0.5rem",marginBottom:"0.5rem"}}>
                <div style={{width:8,height:8,borderRadius:"50%",background:C.green}}/>
                <span style={{fontFamily:"system-ui,sans-serif",fontSize:"0.7rem",fontWeight:700,
                  letterSpacing:"0.14em",textTransform:"uppercase",color:C.green}}>Good example</span>
              </div>
              <pre style={{fontFamily:"'Courier New',monospace",fontSize:"0.78rem",color:C.muted,
                background:C.greenLt,padding:"0.9rem",borderRadius:4,border:"1px solid #b7dfc9",
                whiteSpace:"pre-wrap",wordBreak:"break-word",lineHeight:1.55}}>
                {step.goodExample}
              </pre>
            </div>
            <div>
              <div style={{display:"flex",alignItems:"center",gap:"0.5rem",marginBottom:"0.5rem"}}>
                <div style={{width:8,height:8,borderRadius:"50%",background:C.red}}/>
                <span style={{fontFamily:"system-ui,sans-serif",fontSize:"0.7rem",fontWeight:700,
                  letterSpacing:"0.14em",textTransform:"uppercase",color:C.red}}>Too vague — needs improvement</span>
              </div>
              <pre style={{fontFamily:"'Courier New',monospace",fontSize:"0.78rem",color:C.muted,
                background:C.redLt,padding:"0.9rem",borderRadius:4,border:"1px solid #f3c5b9",
                whiteSpace:"pre-wrap",wordBreak:"break-word",lineHeight:1.55}}>
                {step.badExample}
              </pre>
            </div>
          </div>
        )}
        {tab==="video"&&(
          <div>
            <div style={{fontFamily:"system-ui,sans-serif",fontSize:"0.7rem",fontWeight:700,
              letterSpacing:"0.14em",textTransform:"uppercase",color:C.faint,marginBottom:"0.6rem"}}>
              Video tutorial
            </div>
            <div style={{background:C.darkest,borderRadius:6,overflow:"hidden",aspectRatio:"16/9",
              display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",
              gap:"0.8rem",border:`1px solid ${C.darkMid}`,marginBottom:"0.8rem"}}>
              <div style={{width:52,height:52,borderRadius:"50%",
                background:"rgba(184,147,90,0.15)",border:`2px solid ${C.gold}`,
                display:"flex",alignItems:"center",justifyContent:"center",fontSize:"1.5rem"}}>▶</div>
              <div style={{fontFamily:"Georgia,serif",fontSize:"0.9rem",fontStyle:"italic",
                color:C.ivory,textAlign:"center",padding:"0 2rem"}}>{step.videoTitle}</div>
              <div style={{fontFamily:"system-ui,sans-serif",fontSize:"0.73rem",color:C.slate3}}>
                Tutorial in production
              </div>
            </div>
            <a href={`https://www.youtube.com/results?search_query=${encodeURIComponent(step.videoSearch)}`}
              target="_blank" rel="noopener noreferrer"
              style={{color:C.gold,fontFamily:"system-ui,sans-serif",fontSize:"0.82rem",fontWeight:500,
                textDecoration:"none",borderBottom:`1px solid ${C.goldLt}`,paddingBottom:2}}>
              Search Oracle content: "{step.videoSearch}" ↗
            </a>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Sprint Brief ──────────────────────────────────────────────────────────────
function SprintBrief({stepContent, stepStatus, onBack}) {
  const [copied,setCopied] = useState(false);
  const brief = STEPS.map((s,i)=>`${s.id}. ${s.name.toUpperCase()}\n${"─".repeat(40)}\n${stepContent[i]||"(not completed)"}\n`).join("\n");
  const copy = ()=>{navigator.clipboard.writeText(brief).then(()=>{setCopied(true);setTimeout(()=>setCopied(false),2000);});};
  return (
    <div style={{minHeight:"100vh",background:C.ivory,fontFamily:"system-ui,sans-serif"}}>
      <div style={{background:C.darkest,padding:"1.8rem 2.5rem",display:"flex",alignItems:"flex-end",justifyContent:"space-between"}}>
        <div>
          <div style={{fontSize:"0.7rem",fontWeight:700,letterSpacing:"0.22em",textTransform:"uppercase",color:C.gold,marginBottom:"0.5rem"}}>Oracle AI Innovation Sprint</div>
          <h1 style={{fontFamily:"Georgia,serif",fontSize:"2rem",fontWeight:400,fontStyle:"italic",color:C.ivory,margin:0}}>Sprint Brief</h1>
          <p style={{fontFamily:"Georgia,serif",fontSize:"0.9rem",fontStyle:"italic",color:"rgba(197,186,168,0.7)",marginTop:"0.3rem"}}>Ideation Journey — Complete</p>
        </div>
        <div style={{display:"flex",gap:"0.7rem"}}>
          <button onClick={copy} style={{background:copied?C.green:C.gold,color:C.darkest,border:"none",padding:"0.55rem 1.2rem",borderRadius:4,cursor:"pointer",fontFamily:"system-ui,sans-serif",fontSize:"0.82rem",fontWeight:600}}>
            {copied?"Copied!":"Copy to clipboard"}
          </button>
          <button onClick={onBack} style={{background:"transparent",color:C.ivory,border:"1px solid rgba(255,255,255,0.25)",padding:"0.55rem 1.2rem",borderRadius:4,cursor:"pointer",fontFamily:"system-ui,sans-serif",fontSize:"0.82rem"}}>
            Back
          </button>
        </div>
      </div>
      <div style={{maxWidth:820,margin:"0 auto",padding:"2.5rem 2rem"}}>
        {STEPS.map((step,i)=>{
          const st=stepStatus[i];
          return (
            <div key={step.id} style={{marginBottom:"2rem",borderLeft:`3px solid ${st==="overridden"?C.gold:C.green}`,paddingLeft:"1.4rem"}}>
              <div style={{display:"flex",alignItems:"center",gap:"0.7rem",marginBottom:"0.4rem"}}>
                <span style={{fontFamily:"Georgia,serif",fontSize:"1.8rem",fontStyle:"italic",color:C.gold,opacity:0.3,lineHeight:1}}>{String(step.id).padStart(2,"0")}</span>
                <div>
                  <div style={{fontSize:"0.95rem",fontWeight:600,color:C.ink}}>{step.name}</div>
                  <div style={{fontSize:"0.7rem",fontWeight:700,letterSpacing:"0.1em",textTransform:"uppercase",color:st==="overridden"?C.gold:C.green}}>
                    {st==="overridden"?"⚡ Admin override":"✓ Approved"}
                  </div>
                </div>
              </div>
              <div style={{background:C.white,borderRadius:4,padding:"1rem 1.2rem",border:`1px solid ${C.creamDk}`,fontFamily:"system-ui,sans-serif",fontSize:"0.87rem",color:C.muted,lineHeight:1.7,whiteSpace:"pre-wrap"}}>
                {stepContent[i]||<em style={{color:C.faint}}>No content entered.</em>}
              </div>
            </div>
          );
        })}
        <div style={{textAlign:"center",paddingTop:"1.4rem",borderTop:`1px solid ${C.creamDk}`,fontSize:"0.78rem",color:C.faint}}>
          Oracle AI Innovation Sprint · Sprint Brief
        </div>
      </div>
    </div>
  );
}

// ── Spinner ───────────────────────────────────────────────────────────────────
const Spinner = ()=>(
  <span style={{display:"inline-block",width:13,height:13,
    border:`2px solid rgba(255,255,255,0.25)`,borderTopColor:C.gold,
    borderRadius:"50%",animation:"spin 0.7s linear infinite"}}/>
);

// ── Main app ──────────────────────────────────────────────────────────────────
export default function IdeationJourney() {
  const [currentStep,  setCurrentStep]  = useState(0);
  const [stepContent,  setStepContent]  = useState(Array(8).fill(""));
  const [stepStatus,   setStepStatus]   = useState(Array(8).fill("active"));
  const [stepFeedback, setStepFeedback] = useState(Array(8).fill(null));
  const [isReviewing,  setIsReviewing]  = useState(false);
  const [adminMode,    setAdminMode]    = useState(false);
  const [showAdminModal,setShowAdminModal]=useState(false);
  const [adminPin,     setAdminPin]     = useState("");
  const [pinError,     setPinError]     = useState(false);
  const [showBrief,    setShowBrief]    = useState(false);
  const [showVal,      setShowVal]      = useState(false); // validation highlights on step 1

  // Step 1 structured form state
  const [step1, setStep1] = useState({
    companyName:"", useCaseTitle:"", businessArea:"",
    problemStatement:"", affectedRole:"", frequency:"",
    currentWorkaround:"", businessImpact:[], estimatedImpact:"",
  });

  // Step 2 structured form state
  const [step2, setStep2] = useState({
    jobTitle:"", department:"", proficiency:"",
    primaryResponsibility:"", dailyTasks:[""], toolsUsed:"",
    specificPain:"", painCost:"",
    problemConnection:"", sprintParticipation:"", sprintRole:"",
  });

  const mainRef = useRef(null);

  useEffect(()=>{
    const s=document.createElement("style");
    s.textContent=`
      @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;1,400&family=Inter:wght@400;500;600&display=swap');
      @keyframes spin{to{transform:rotate(360deg);}}
      @keyframes fadeIn{from{opacity:0;transform:translateY(5px);}to{opacity:1;transform:translateY(0);}}
      textarea:focus,input:focus,select:focus{outline:none;border-color:#B8935A!important;box-shadow:0 0 0 2px rgba(184,147,90,0.15)!important;}
    `;
    document.head.appendChild(s);
  },[]);

  useEffect(()=>{if(mainRef.current)mainRef.current.scrollTop=0;},[currentStep]);

  const step     = STEPS[currentStep];
  const content  = stepContent[currentStep];
  const status   = stepStatus[currentStep];
  const feedback = stepFeedback[currentStep];

  // Step 1 validation
  const step1Complete = Boolean(
    step1.companyName.trim() && step1.useCaseTitle.trim() &&
    step1.businessArea && step1.problemStatement.trim().length >= 20 &&
    step1.affectedRole.trim() && step1.frequency &&
    step1.businessImpact.length > 0
  );

  // Step 2 validation
  const step2Complete = Boolean(
    step2.jobTitle.trim() && step2.department.trim() &&
    step2.proficiency && step2.primaryResponsibility.trim() &&
    step2.dailyTasks.filter(t=>t.trim()).length > 0 &&
    step2.specificPain.trim().length >= 30 &&
    step2.problemConnection.trim().length >= 20 &&
    step2.sprintParticipation
  );

  const isFormStep    = currentStep===0 || currentStep===1;
  const formComplete  = currentStep===0 ? step1Complete : step2Complete;
  const canReview     = !isReviewing && (isFormStep ? formComplete : content.trim().length>=step.minLength);
  const isDone        = status==="approved"||status==="overridden";
  const allDone       = stepStatus.every(s=>s==="approved"||s==="overridden");

  const handleReview = async () => {
    if(isFormStep && !formComplete){ setShowVal(true); return; }
    if(!canReview) return;
    setShowVal(false);
    setIsReviewing(true);
    const s=[...stepStatus]; s[currentStep]="reviewing"; setStepStatus(s);

    const prompt = currentStep===0
      ? buildStep1Prompt(step1)
      : currentStep===1
        ? buildStep2Prompt(step2, step1)
        : step.aiPrompt.replace("{INPUT}", content);

    const result = await reviewWithAI(prompt);

    // Store assembled readable string in stepContent for Sprint Brief
    if(currentStep===0){
      const c=[...stepContent]; c[0]=assembleStep1(step1); setStepContent(c);
    } else if(currentStep===1){
      const c=[...stepContent]; c[1]=assembleStep2(step2); setStepContent(c);
    }

    const s2=[...stepStatus]; s2[currentStep]=result.approved?"approved":"needs_work"; setStepStatus(s2);
    const fb=[...stepFeedback]; fb[currentStep]=result; setStepFeedback(fb);
    setIsReviewing(false);
  };

  const handleContinue = () => {
    if(currentStep>=7) return;
    setCurrentStep(currentStep+1);
  };

  const handleOverride = () => {
    const s=[...stepStatus]; s[currentStep]="overridden";
    setStepStatus(s);
    if(currentStep===0){
      const c=[...stepContent]; c[0]=assembleStep1(step1)||"(Admin override)"; setStepContent(c);
    } else if(currentStep===1){
      const c=[...stepContent]; c[1]=assembleStep2(step2)||"(Admin override)"; setStepContent(c);
    }
    const fb=[...stepFeedback];
    fb[currentStep]={approved:true,quality:"override",summary:"Marked complete by admin override.",issues:[],suggestions:[]};
    setStepFeedback(fb);
  };

  const handleAdminLogin = () => {
    if(adminPin===ADMIN_PIN){setAdminMode(true);setShowAdminModal(false);setAdminPin("");setPinError(false);}
    else{setPinError(true);setAdminPin("");}
  };

  const navigateToStep = idx => { setCurrentStep(idx); };
  const updateContent  = val => { const c=[...stepContent];c[currentStep]=val;setStepContent(c); };
  const useTemplate    = tmpl => { if(!isDone) updateContent(tmpl); };

  const statusMeta = {
    approved:{text:"✓ Approved",color:C.green},
    overridden:{text:"⚡ Override",color:C.goldLt},
    needs_work:{text:"⚑ Needs work",color:C.red},
    reviewing:{text:"● Reviewing…",color:C.slate3},
  };

  if(showBrief) return <SprintBrief stepContent={stepContent} stepStatus={stepStatus} onBack={()=>setShowBrief(false)}/>;

  return (
    <div style={{display:"flex",flexDirection:"column",height:"100vh",background:C.ivory,fontFamily:"system-ui,sans-serif"}}>

      {/* Admin modal */}
      {showAdminModal&&(
        <div style={{position:"fixed",inset:0,background:"rgba(14,23,32,0.72)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:200}}>
          <div style={{background:C.ivory,borderRadius:8,padding:"2rem",width:300,animation:"fadeIn 0.2s ease"}}>
            <h3 style={{fontFamily:"Georgia,serif",fontWeight:400,fontSize:"1.25rem",color:C.ink,marginBottom:"0.4rem"}}>Admin Access</h3>
            <p style={{fontFamily:"system-ui,sans-serif",fontSize:"0.8rem",color:C.faint,marginBottom:"1.1rem"}}>Enter your PIN to unlock step overrides.</p>
            <input type="password" value={adminPin}
              onChange={e=>{setAdminPin(e.target.value);setPinError(false);}}
              onKeyDown={e=>e.key==="Enter"&&handleAdminLogin()}
              placeholder="PIN" autoFocus
              style={{width:"100%",padding:"0.6rem 0.8rem",border:`1px solid ${pinError?C.red:C.creamDk}`,borderRadius:4,fontSize:"1rem",boxSizing:"border-box",marginBottom:"0.4rem",fontFamily:"system-ui,sans-serif",color:C.ink,background:C.white}}/>
            {pinError&&<div style={{fontSize:"0.76rem",color:C.red,marginBottom:"0.7rem"}}>Incorrect PIN.</div>}
            <div style={{display:"flex",gap:"0.6rem",marginTop:"0.8rem"}}>
              <button onClick={handleAdminLogin} style={{flex:1,background:C.darkest,color:C.white,border:"none",padding:"0.6rem",borderRadius:4,cursor:"pointer",fontFamily:"system-ui,sans-serif",fontSize:"0.85rem",fontWeight:500}}>Unlock</button>
              <button onClick={()=>{setShowAdminModal(false);setAdminPin("");setPinError(false);}} style={{flex:1,background:C.cream,color:C.ink,border:"none",padding:"0.6rem",borderRadius:4,cursor:"pointer",fontFamily:"system-ui,sans-serif",fontSize:"0.85rem"}}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <header style={{background:C.darkest,padding:"0.85rem 1.6rem",display:"flex",alignItems:"center",justifyContent:"space-between",flexShrink:0,borderBottom:"1px solid rgba(255,255,255,0.05)"}}>
        <div>
          <div style={{fontSize:"0.68rem",fontWeight:700,letterSpacing:"0.24em",textTransform:"uppercase",color:C.gold,marginBottom:"0.2rem"}}>Oracle AI Innovation Sprint</div>
          <div style={{fontFamily:"Georgia,serif",fontSize:"1.15rem",fontStyle:"italic",color:C.ivory}}>Ideation Journey</div>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:"0.8rem"}}>
          {/* Company + use case context once step 1 is started */}
          {step1.companyName&&(
            <div style={{fontFamily:"system-ui,sans-serif",fontSize:"0.78rem",color:C.slate3,
              borderLeft:`1px solid rgba(255,255,255,0.1)`,paddingLeft:"0.8rem"}}>
              {step1.companyName}{step1.useCaseTitle&&<span style={{color:C.goldLt}}> — {step1.useCaseTitle}</span>}
            </div>
          )}
          {allDone&&(
            <button onClick={()=>setShowBrief(true)} style={{background:C.gold,color:C.darkest,border:"none",padding:"0.45rem 1rem",borderRadius:4,cursor:"pointer",fontFamily:"system-ui,sans-serif",fontSize:"0.8rem",fontWeight:600}}>
              View Sprint Brief →
            </button>
          )}
          {adminMode?(
            <div style={{display:"flex",alignItems:"center",gap:"0.5rem"}}>
              <span style={{background:C.red,color:C.white,fontSize:"0.62rem",fontWeight:700,padding:"0.18rem 0.5rem",borderRadius:3,letterSpacing:"0.1em",textTransform:"uppercase"}}>Admin</span>
              <button onClick={()=>setAdminMode(false)} style={{background:"transparent",color:"rgba(255,255,255,0.35)",border:"none",cursor:"pointer",fontSize:"0.7rem",fontFamily:"system-ui,sans-serif"}}>Sign out</button>
            </div>
          ):(
            <button onClick={()=>setShowAdminModal(true)} style={{background:"transparent",color:"rgba(255,255,255,0.22)",border:"1px solid rgba(255,255,255,0.1)",padding:"0.22rem 0.6rem",borderRadius:3,cursor:"pointer",fontSize:"0.68rem",fontFamily:"system-ui,sans-serif"}}>Admin</button>
          )}
        </div>
      </header>

      {/* Body */}
      <div style={{display:"flex",flex:1,overflow:"hidden"}}>

        {/* Sidebar */}
        <aside style={{width:220,background:C.dark,display:"flex",flexDirection:"column",flexShrink:0,overflowY:"auto",borderRight:"1px solid rgba(255,255,255,0.04)"}}>
          <div style={{padding:"1rem 1.3rem",borderBottom:"1px solid rgba(255,255,255,0.05)"}}>
            <div style={{fontFamily:"system-ui,sans-serif",fontSize:"0.66rem",fontWeight:600,letterSpacing:"0.15em",textTransform:"uppercase",color:C.slate3,marginBottom:"0.5rem"}}>Progress</div>
            <div style={{background:"rgba(255,255,255,0.07)",borderRadius:2,height:3}}>
              <div style={{background:C.gold,height:"100%",borderRadius:2,
                width:`${(stepStatus.filter(s=>s==="approved"||s==="overridden").length/8)*100}%`,
                transition:"width 0.4s ease"}}/>
            </div>
            <div style={{fontFamily:"system-ui,sans-serif",fontSize:"0.7rem",color:C.slate3,marginTop:"0.35rem"}}>
              {stepStatus.filter(s=>s==="approved"||s==="overridden").length} of 8 complete
            </div>
          </div>
          {STEPS.map((s,idx)=>{
            const st=stepStatus[idx],isActive=idx===currentStep,isLocked=st==="locked";
            const meta = (st==="active"||st==="locked")
              ? {text: isActive ? "In progress" : "Not started", color:C.slate3}
              : statusMeta[st] || {text:"Not started",color:C.slate3};
            return (
              <div key={s.id} onClick={()=>navigateToStep(idx)} style={{
                padding:"0.85rem 1.3rem",display:"flex",alignItems:"flex-start",gap:"0.7rem",
                borderLeft:isActive?`3px solid ${C.gold}`:"3px solid transparent",
                background:isActive?"rgba(184,147,90,0.09)":"transparent",
                cursor:"pointer",opacity:1,transition:"background 0.15s"}}>
                <div style={{fontFamily:"Georgia,serif",fontSize:"1.4rem",fontStyle:"italic",
                  color:(st==="approved"||st==="overridden")?C.gold:isActive?C.goldLt:"rgba(255,255,255,0.2)",
                  lineHeight:1,minWidth:"2rem",paddingTop:2}}>
                  {String(s.id).padStart(2,"0")}
                </div>
                <div>
                  <div style={{fontFamily:"system-ui,sans-serif",fontSize:"0.79rem",fontWeight:500,color:isActive?C.ivory:"rgba(255,255,255,0.52)",marginBottom:"0.18rem"}}>{s.name}</div>
                  <div style={{fontFamily:"system-ui,sans-serif",fontSize:"0.68rem",color:meta.color}}>{meta.text}</div>
                </div>
              </div>
            );
          })}
        </aside>

        {/* Main content */}
        <main ref={mainRef} style={{flex:1,overflowY:"auto",padding:"2rem 2.8rem",maxWidth:860}}>

          {/* Step header */}
          <div style={{marginBottom:"1.4rem"}}>
            <div style={{fontFamily:"Georgia,serif",fontSize:"3.8rem",fontStyle:"italic",color:C.gold,opacity:0.22,lineHeight:1,marginBottom:"0.1rem"}}>
              {String(step.id).padStart(2,"0")}
            </div>
            <h2 style={{fontFamily:"Georgia,serif",fontSize:"1.9rem",fontWeight:400,color:C.ink,margin:"0 0 0.25rem"}}>
              {step.name}
            </h2>
            <p style={{fontFamily:"Georgia,serif",fontSize:"0.95rem",fontStyle:"italic",color:C.faint,margin:0}}>
              {step.subtitle}
            </p>
            <div style={{width:"2.8rem",height:"2px",background:C.gold,marginTop:"1rem"}}/>
          </div>

          {/* Status banner */}
          {isDone&&(
            <div style={{background:status==="overridden"?C.goldBg:C.greenLt,border:`1px solid ${status==="overridden"?C.goldLt:"#b7dfc9"}`,borderRadius:5,padding:"0.65rem 1rem",display:"flex",alignItems:"center",gap:"0.55rem",marginBottom:"1.1rem",fontFamily:"system-ui,sans-serif",fontSize:"0.8rem",color:status==="overridden"?C.gold:C.green,fontWeight:600}}>
              {status==="overridden"?"⚡ Admin override applied — marked complete.":"✓ Approved. You can still edit and re-review."}
            </div>
          )}

          {/* Step 1 & 2: structured forms | Steps 3-8: help panel + textarea */}
          {currentStep===0 ? (
            <>
              <div style={{border:`1px solid ${C.creamDk}`,borderRadius:6,padding:"0.9rem 1.1rem",
                background:C.ivory,marginBottom:"1.1rem",borderLeft:`3px solid ${C.gold}`}}>
                <div style={{fontFamily:"Georgia,serif",fontSize:"0.87rem",fontStyle:"italic",
                  color:C.gold,lineHeight:1.55,marginBottom:"0.5rem"}}>
                  "{step.principle}"
                </div>
                <p style={{fontFamily:"system-ui,sans-serif",fontSize:"0.83rem",color:C.muted,lineHeight:1.55,margin:0}}>
                  {step.description}
                </p>
              </div>
              <Step1Form data={step1} onChange={setStep1} showVal={showVal}/>
            </>
          ) : currentStep===1 ? (
            <>
              <div style={{border:`1px solid ${C.creamDk}`,borderRadius:6,padding:"0.9rem 1.1rem",
                background:C.ivory,marginBottom:"1.1rem",borderLeft:`3px solid ${C.gold}`}}>
                <div style={{fontFamily:"Georgia,serif",fontSize:"0.87rem",fontStyle:"italic",
                  color:C.gold,lineHeight:1.55,marginBottom:"0.5rem"}}>
                  "{step.principle}"
                </div>
                <p style={{fontFamily:"system-ui,sans-serif",fontSize:"0.83rem",color:C.muted,lineHeight:1.55,margin:0}}>
                  {step.description}
                </p>
              </div>
              <Step2Form data={step2} onChange={setStep2} showVal={showVal}/>
            </>
          ) : (
            <>
              <HelpPanel step={step} onUseTemplate={useTemplate}/>
              <div style={{marginBottom:"0.8rem"}}>
                <textarea value={content} onChange={e=>updateContent(e.target.value)}
                  placeholder={step.placeholder} rows={11}
                  style={{width:"100%",boxSizing:"border-box",padding:"1rem 1.1rem",
                    fontSize:"0.91rem",lineHeight:1.72,color:C.ink,background:C.white,
                    border:`1px solid ${C.creamDk}`,borderRadius:5,resize:"vertical",
                    transition:"border-color 0.15s",fontFamily:"system-ui,sans-serif"}}/>
                <div style={{display:"flex",justifyContent:"space-between",
                  fontFamily:"system-ui,sans-serif",fontSize:"0.71rem",color:C.faint,marginTop:"0.35rem"}}>
                  <span>{content.trim().length<step.minLength&&!isDone?`Minimum ${step.minLength} characters to review`:""}</span>
                  <span>{content.trim().length} / {step.minLength} min</span>
                </div>
              </div>
            </>
          )}

          {/* Action buttons */}
          <div style={{display:"flex",gap:"0.7rem",alignItems:"center",flexWrap:"wrap",marginBottom:"1.4rem"}}>
            {(status==="active"||status==="needs_work"||isDone)&&(
              <button onClick={handleReview} disabled={!isFormStep&&!canReview} style={{
                background:(isFormStep||canReview)?C.darkest:C.creamDk,
                color:(isFormStep||canReview)?C.ivory:C.faint,
                border:"none",padding:"0.62rem 1.4rem",borderRadius:4,
                cursor:(isFormStep||canReview)?"pointer":"not-allowed",
                fontFamily:"system-ui,sans-serif",fontSize:"0.86rem",fontWeight:500,
                display:"flex",alignItems:"center",gap:"0.45rem",transition:"background 0.15s"}}>
                {isReviewing?<><Spinner/> Reviewing…</>:feedback?"Re-review with AI":"Review with AI"}
              </button>
            )}
            {isDone&&currentStep<7&&(
              <button onClick={handleContinue} style={{background:C.green,color:C.white,border:"none",padding:"0.62rem 1.4rem",borderRadius:4,cursor:"pointer",fontFamily:"system-ui,sans-serif",fontSize:"0.86rem",fontWeight:600}}>
                Continue to Step {currentStep+2} →
              </button>
            )}
            {isDone&&currentStep===7&&(
              <button onClick={()=>setShowBrief(true)} style={{background:C.gold,color:C.darkest,border:"none",padding:"0.62rem 1.4rem",borderRadius:4,cursor:"pointer",fontFamily:"system-ui,sans-serif",fontSize:"0.86rem",fontWeight:600}}>
                View Sprint Brief →
              </button>
            )}
            {adminMode&&!isDone&&(
              <button onClick={handleOverride} style={{background:"transparent",color:C.red,border:`1px solid ${C.red}`,padding:"0.62rem 1rem",borderRadius:4,cursor:"pointer",fontFamily:"system-ui,sans-serif",fontSize:"0.8rem",fontWeight:500}}>
                Override &amp; Unlock Next
              </button>
            )}
          </div>

          <FeedbackPanel fb={feedback}/>

        </main>
      </div>
    </div>
  );
}
