// helpContent.js: everything shown behind the "?" buttons.
// Three made-up projects run through all eight steps, so a customer can follow
// one story from start to finish. To change an example or tip, edit it here.

export const STORIES = [
  { id:"finance", label:"Finance" },
  { id:"service", label:"Customer service" },
  { id:"supply",  label:"Supply chain" },
];

// Which story to open first, from the Business Area picked in Step 1
export const storyForArea = area => ({
  "Supply Chain & Procurement":"supply", "Operations & Manufacturing":"supply", "Research & Development":"supply",
  "Customer Service & Support":"service", "Sales & Revenue":"service", "Marketing":"service",
  "Human Resources":"service", "Information Technology":"service",
}[area] || "finance");

export const HELP = {
  // ── Step 1 ────────────────────────────────────────────────────────────────
  "1.context": {
    ask:"Your company, and a short name for this project. The title follows your idea all the way to the executive readout.",
    examples:{
      finance:"Use Case Title: Duplicate Invoice Detection",
      service:"Use Case Title: Support Case Triage and Routing",
      supply:"Use Case Title: Supplier Delay Early Warning",
    },
    weak:"AI Project", weakWhy:"It could be about anything. Nobody would know what they are coming to see.",
    tips:["Try the pattern: the thing you work on + what the AI does with it.",
      "Keep it under about six words.",
      "Leave out product names and the word 'transformation'."],
  },
  "1.problem": {
    ask:"One problem, in one or two sentences: who does what today, how much of it, and what goes wrong.",
    examples:{
      finance:"Accounts Payable analysts compare 40–50 invoices a day against payment history by hand, because our finance system only catches exact matches. It takes 10–15 minutes per invoice, and duplicates with a retyped invoice number or a different vendor spelling still get paid.",
      service:"Service coordinators read about 200 new support cases a day to work out what each customer needs and which team should handle it. It takes around 4 minutes per case, and 1 in 5 goes to the wrong team, which adds a day to the reply.",
      supply:"Materials planners read about 120 supplier emails a day to spot delivery date changes and retype them into purchase orders. Some changes are buried in long threads and are only noticed when the shipment doesn't arrive.",
    },
    weak:"We want to use AI to improve efficiency and reduce errors in finance.",
    weakWhy:"It's a goal, not a problem. It doesn't say which work, who does it, or what goes wrong.",
    tips:["Fill in the blanks: [Who] has to [do what] [how many times], and [what goes wrong].",
      "If you've joined two problems with 'and', pick the one that hurts most. The other can be your next Sprint.",
      "Good AI problems involve reading, comparing, judging or writing. If one simple rule would fix it, you may not need AI.",
      "Describe the problem, not the solution. 'We need a chatbot' skips a step."],
  },
  "1.impact": {
    ask:"What the problem costs you today. Rough numbers are fine, and far better than none.",
    examples:{
      finance:"Workaround: Analysts export 90 days of payments to Excel and look up each invoice number, vendor and amount.\n\nEstimated impact: 2–3 hours a day for each of 4 analysts. About 12 duplicates a month still get paid, averaging $3,000 each.",
      service:"Workaround: Coordinators open each case, read it, and pick a category from a list of 35. Misrouted cases are passed on by email.\n\nEstimated impact: About 13 hours of reading a day across 6 coordinators. Around 40 cases a day reach the wrong team.",
      supply:"Workaround: Planners search their inbox by supplier name and keep a personal spreadsheet of changed dates.\n\nEstimated impact: About 2 hours a day for each of 5 planners. Around 10 missed delays a month, each costing about $4,000 in rush freight.",
    },
    weak:"It takes a long time and costs a lot of money.",
    weakWhy:"An executive can't weigh 'a lot'. Even a rough range gives them something to decide on.",
    tips:["Quick estimate: minutes each time × times per day × number of people.",
      "No figures? Ask the person who does the work for a best guess and write 'about'.",
      "Pick the one or two impact types your executive cares about most, rather than all of them."],
  },

  // ── Step 2 ────────────────────────────────────────────────────────────────
  "2.person": {
    ask:"One real role: the person who does this work today and would use the prototype.",
    examples:{
      finance:"Job Title: Senior Accounts Payable Analyst\nTeam: Finance Operations\nProficiency: Standard tools",
      service:"Job Title: Service Coordinator\nTeam: Customer Support, North America\nProficiency: Standard tools",
      supply:"Job Title: Materials Planner\nTeam: Plant Supply Planning\nProficiency: Power user",
    },
    weak:"Finance team members and their managers",
    weakWhy:"A group has no single day to design for. Managers and analysts would need different screens.",
    tips:["Picture someone you could walk over and talk to. Describe them.",
      "Don't choose the executive. They sponsor the work; they don't do it.",
      "If several roles are affected, choose the one who spends the most time on it."],
  },
  "2.daily": {
    ask:"What this person actually does in a day, so developers can fit the prototype into it.",
    examples:{
      finance:"Main job: check and approve incoming invoices before they are paid\n\n1. Comparing invoices against payment history\n2. Working through the approval queue\n3. Emailing vendors about mismatched amounts\n\nTools: finance system, Excel, Outlook",
      service:"Main job: get every new support case to the right team quickly\n\n1. Reading new cases and choosing a category\n2. Chasing customers for missing details\n3. Re-sending cases that went to the wrong team\n\nTools: case management system, Outlook, a shared routing guide in Word",
      supply:"Main job: make sure parts arrive before the production line needs them\n\n1. Reading supplier emails for date changes\n2. Updating dates on purchase orders\n3. Calling suppliers about late shipments\n\nTools: purchasing system, Outlook, Excel",
    },
    weak:"They process invoices and handle admin.",
    weakWhy:"'Process' hides the real work. A developer can't tell what is on the screen or what the person decides.",
    tips:["Start each task with an action: comparing, reading, emailing, updating.",
      "Ask them: 'What did you do first this morning? And then?'",
      "Include the unofficial tools too, such as the spreadsheet or sticky notes. That is often where the pain is."],
  },
  "2.pain": {
    ask:"What makes this work hard for them, and what it costs in time, errors or stress.",
    examples:{
      finance:"Pain: I spend 2–3 hours every day looking up invoices one at a time. The tricky ones have a retyped number or a slightly different vendor name, so the lookup finds nothing and I have to judge by eye.\n\nCost: Half my morning, and it's my name on the approval when a duplicate gets paid.",
      service:"Pain: I read every case from top to bottom because the subject line rarely says what's wrong. With 35 categories, two of us would often choose differently.\n\nCost: Over 2 hours a day of reading, plus complaints from customers who have been passed around.",
      supply:"Pain: A new date can be one line in the middle of a long email thread. If I miss it, I find out when the truck doesn't come.\n\nCost: 2 hours a day of reading, and last-minute calls to find parts.",
    },
    weak:"The process is slow and frustrating.",
    weakWhy:"It doesn't say which part is slow or why, so nobody knows what the AI should take over.",
    tips:["Write it in their words. A quote from a real conversation is ideal.",
      "Say what makes it hard, not only that it takes time.",
      "Name what happens when it goes wrong."],
  },
  "2.connection": {
    ask:"One or two sentences linking this person to the problem in Step 1, and whether they can come to the Sprint.",
    examples:{
      finance:"She does the invoice check described in Step 1 every day. If the AI brought her the likely duplicates with the reason, she would only review those instead of looking up every invoice.",
      service:"He does the reading and routing described in Step 1. If the AI suggested a category and team for each case, he would confirm it in seconds and spend his time on the unclear ones.",
      supply:"She reads the supplier emails described in Step 1. If the AI pulled out every changed date, she would start the day with a short list instead of a full inbox.",
    },
    weak:"They work in the department that has the problem.",
    weakWhy:"Being nearby isn't enough. They need to be the one whose day would change.",
    tips:["Test it: 'On the day after launch, what does this person stop doing?'",
      "Ask them to join early. They need both full days, and their manager's agreement.",
      "If they can't attend, pick someone else who does the same job."],
  },

  // ── Step 3 ────────────────────────────────────────────────────────────────
  "3.asis": {
    ask:"How the work gets done today, one action per line, with the tool used. Include the messy parts.",
    examples:{
      finance:"1. Opens the next invoice in the queue (finance system)\n2. Exports the last 90 days of payments (finance system, Excel)\n3. Looks up invoice number, vendor and amount (Excel)\n4. Compares anything similar side by side (invoice PDFs)\n5. Approves it, or emails the manager if unsure (Outlook)",
      service:"1. Opens a new case (case management system)\n2. Reads the message and attachments (case management system)\n3. Checks the routing guide for the right category (Word)\n4. Assigns a category and team (case management system)\n5. Re-sends it if the team rejects it (Outlook)",
      supply:"1. Opens overnight supplier emails (Outlook)\n2. Reads each thread for a date or quantity change (Outlook)\n3. Finds the matching purchase order (purchasing system)\n4. Retypes the new date (purchasing system)\n5. Notes risky parts in a personal list (Excel)",
    },
    weak:"1. Invoice comes in\n2. AI checks it\n3. It gets approved",
    weakWhy:"The AI is already in it. This section is about today, before anything changes.",
    tips:["Watch someone do it once, or ask them to share their screen. You'll spot steps they forgot to mention.",
      "One action per line. If you wrote 'and', split it.",
      "Write down what happens, not what the procedure says should happen."],
  },
  "3.pains": {
    ask:"The two to four places where it slows down or goes wrong, with a sense of how often.",
    examples:{
      finance:"• Step 3: looking up each invoice takes 10–15 minutes, 40–50 times a day across the team\n• Step 3: a retyped number or different vendor spelling finds no match, so about 12 duplicates a month get paid\n• Step 5: unsure cases wait about a day for the manager",
      service:"• Step 2: reading takes about 4 minutes a case, 200 cases a day\n• Step 3: categories overlap, so 1 in 5 cases goes to the wrong team\n• Step 5: every re-sent case adds about a day before the customer hears back",
      supply:"• Step 2: about 120 emails a day, and most contain no change at all\n• Step 2: around 10 changes a month are missed inside long threads\n• Step 4: dates are retyped by hand, so typing errors creep in",
    },
    weak:"It's slow and people make mistakes.",
    weakWhy:"Which step? How slow? How many mistakes? Without that you can't tell where the AI should help.",
    tips:["Point to a step number from the workflow above.",
      "Use the pattern: what goes wrong + how often + what it leads to.",
      "'About 10 a month' is good enough."],
  },
  "3.future": {
    ask:"The exact point where the AI steps in, and what the person's day looks like afterwards.",
    examples:{
      finance:"Where AI steps in: Between steps 1 and 2. Before the analyst opens an invoice, the AI compares it with past payments, including near matches, and gives it a risk level with a reason.\n\nTO-BE: The analyst opens a queue sorted by risk. She reads the reason on the few flagged invoices, confirms or clears each with one click, and skips the lookups on the rest.",
      service:"Where AI steps in: At step 2. The AI reads each new case, summarizes it in one line, and suggests a category and team with a reason.\n\nTO-BE: The coordinator scans a list of one-line summaries, accepts the clear suggestions together, and opens only the cases the AI marked as unsure.",
      supply:"Where AI steps in: At step 2. The AI reads overnight emails, pulls out any changed date or quantity, and matches it to the purchase order.\n\nTO-BE: The planner starts with a short list of changes, most urgent first, with the sentence each came from. She approves the update instead of retyping it.",
    },
    weak:"AI automates the process and everything is faster.",
    weakWhy:"It doesn't say what the AI does, or what is left for the person to decide.",
    tips:["Name the step: 'between steps 1 and 2'.",
      "Keep the person in charge. The AI suggests, they decide. That is easier to build and easier to trust.",
      "Tell the TO-BE as a story about the person, not the system."],
  },

  // ── Step 4 ────────────────────────────────────────────────────────────────
  "4.scenario": {
    ask:"A short story of what your executive will watch on Day 2, told in four beats. The prototype is built to make this story happen.",
    examples:{
      finance:"GIVEN 47 invoices are waiting on a Monday morning\nWHEN the analyst opens the review queue\nTHEN three are marked high risk, each with a one-line reason\nWOW the AI has caught a duplicate with a retyped number that the finance system had passed",
      service:"GIVEN 60 new cases arrived overnight\nWHEN the coordinator opens the inbox\nTHEN each case shows a one-line summary and a suggested team\nWOW the AI spots that nine separate complaints are about the same faulty part",
      supply:"GIVEN 85 supplier emails arrived overnight\nWHEN the planner opens the morning summary\nTHEN four changed delivery dates are listed, matched to their orders\nWOW one of them would have stopped the production line on Thursday",
    },
    weak:"User logs in, presses a button, AI does the work, everyone is impressed.",
    weakWhy:"There is no specific person, data or result, so there is nothing to build or rehearse.",
    tips:["Write WOW first, then work backwards to what has to happen before it.",
      "One great scenario beats three average ones. Extra scenarios are optional.",
      "Read it aloud. It should take under a minute."],
  },
  "4.given": {
    ask:"The scene before anything happens: who, when, and what is in front of them.",
    examples:{
      finance:"It's Monday at 8:30. The AP analyst has 47 invoices in her queue, including three from a vendor that recently changed its name.",
      service:"It's 8:00 on the day after a product update. The coordinator has 60 new cases, and most subject lines just say 'Help'.",
      supply:"It's Tuesday morning. The planner has 85 unread supplier emails, and the line needs a valve shipment by Thursday.",
    },
    weak:"The user is logged in to the system.",
    weakWhy:"It sets no stakes. The audience has no reason to care what happens next.",
    tips:["Use a real count: 47 invoices, 60 cases.","Hint at the trouble hiding in the pile.","Use the persona from Step 2."],
  },
  "4.when": {
    ask:"One thing that happens on screen and sets the AI going.",
    examples:{
      finance:"She opens the invoice review queue.",
      service:"He opens the new-case inbox.",
      supply:"She opens the overnight supplier summary.",
    },
    weak:"The AI is triggered and the data is processed.",
    weakWhy:"Nobody in the room can see that happen.",
    tips:["One action, by one person. If it takes three clicks, simplify it.",
      "Choose something they already do today, such as opening a queue."],
  },
  "4.then": {
    ask:"Exactly what the AI puts on the screen. Write out the words it would show.",
    examples:{
      finance:"All 47 invoices are sorted by risk. The top one reads: 'High risk. Same amount and date as an invoice paid 3 days ago. The number differs by one digit (8821 and 8812), and the vendor is listed under its old name.'",
      service:"Each case shows one line and a suggested team. The first reads: 'Pump won't restart after the update. Suggested team: Firmware. Reason: the customer mentions version 4.2 and an error code.'",
      supply:"Four changes are listed, most urgent first. The top one reads: 'Valve order 4471 moved from Wednesday to Friday. Source: third reply in the thread, sent 11:42 pm.'",
    },
    weak:"The AI analyzes the invoices and gives insights.",
    weakWhy:"'Analyzes' and 'insights' don't say what appears. A developer would have to guess.",
    tips:["Write the actual sentence the AI would show.",
      "Have the AI give its reason. It builds trust and makes a better demo.",
      "Banned words here: processes, analyzes, optimizes, insights."],
  },
  "4.wow": {
    ask:"The moment that makes your executive lean in. Describe it like a scene: what they see and what they say.",
    examples:{
      finance:"The CFO reads the AI's reason and asks, 'Would our system have caught that?' The analyst answers, 'No. We paid one just like it last month.' She holds the payment with one click.",
      service:"The AI adds a note: 'Nine cases since midnight describe the same fault.' The VP of Service says, 'It normally takes us a week to notice that.'",
      supply:"The plant manager sees that the valve delay would have stopped the line on Thursday. The planner opens the suggested reply to a backup supplier, already written, and says, 'I would have found this out on Wednesday night.'",
    },
    weak:"It works automatically and saves time.",
    weakWhy:"Speed alone rarely surprises anyone. Show the AI doing something they thought only a person could do.",
    tips:["Finish this sentence: 'I didn't know it could...'",
      "Put your executive in the scene and write their line.",
      "The best moments show judgment, a hidden pattern or a clear explanation, not just speed."],
  },

  // ── Step 5 ────────────────────────────────────────────────────────────────
  "5.in": {
    ask:"The three to five things people will see or click in the demo.",
    examples:{
      finance:"• Invoice queue sorted by duplicate risk\n• A reason panel showing which past payment it matches and why\n• 'Hold' and 'Clear' buttons\n• 47 made-up invoices already loaded",
      service:"• Case list with a one-line summary for each case\n• Suggested category and team, with a reason\n• 'Accept' and 'Change' buttons\n• An alert when several cases describe the same fault",
      supply:"• Morning list of changed dates, most urgent first\n• The sentence from the email behind each change\n• 'Approve update' button\n• A draft reply to a backup supplier",
    },
    weak:"An intelligent, scalable invoice platform",
    weakWhy:"That's a vision. Nobody could tick it off as finished on Day 2.",
    tips:["Go through your Step 4 story and list only what it needs.",
      "Test each line: could you point to it on a screen?",
      "More than five or six items is usually too much for two days."],
  },
  "5.out": {
    ask:"What you are agreeing not to build, so nobody is surprised on Day 2.",
    examples:{
      finance:"• Live connection to the finance system (we'll use made-up data)\n• User login and permissions\n• Making or stopping real payments\n• Documents other than invoices",
      service:"• Live connection to the case system\n• Replying to customers\n• Languages other than English\n• Reports and dashboards",
      supply:"• Live connection to email or purchasing\n• Sending messages to suppliers\n• Choosing new suppliers\n• Mobile version",
    },
    weak:"Anything we don't have time for",
    weakWhy:"It settles nothing. The arguments will simply happen on Day 1 instead.",
    tips:["Almost every Sprint should exclude live system connections, logins and mobile.",
      "Think about what your boss might ask for on the day, then list it here.",
      "Out of scope means 'not in these two days', not 'never'."],
  },
  "5.fidelity": {
    ask:"How finished the prototype should look. This is optional, but it helps set expectations.",
    examples:{
      finance:"The queue and reason panel should look clean and work live. Settings and menus can be pictures. All data is made up.",
      service:"Summaries and suggestions run live on 60 made-up cases. The customer profile page is only a placeholder.",
      supply:"The change list and the source sentence work live. The supplier reply is written by the AI, but the Send button does nothing.",
    },
    weak:"Should look good",
    weakWhy:"Everyone in the room will picture something different.",
    tips:["Say which parts must work live and which can be a picture.",
      "Put the polish into the screen where the WOW happens."],
  },

  // ── Step 6 ────────────────────────────────────────────────────────────────
  "6.business": {
    ask:"The improvement you'd expect if this were used for real: from where you are today, to where you want to be.",
    examples:{
      finance:"• Invoice checking falls from 10–15 minutes to under 1 minute each\n• Duplicates paid fall from about 12 a month to 2 or fewer\n• That avoids about $30,000 a month",
      service:"• Reading and routing falls from 4 minutes to under 1 minute per case\n• Misrouted cases fall from 1 in 5 to 1 in 20\n• First reply arrives a day sooner for about 30 customers a day",
      supply:"• Reading supplier email falls from 2 hours to 20 minutes per planner per day\n• Missed delays fall from about 10 a month to 2 or fewer\n• That avoids about $32,000 a month in rush freight",
    },
    weak:"Faster processing and happier employees",
    weakWhy:"There is no starting point and no target, so nobody can say whether you got there.",
    tips:["Use the pattern: [measure] goes from [today] to [target].",
      "Start from the numbers you gave in Step 1.",
      "Rough is fine. Mark estimates with 'about'."],
  },
  "6.technical": {
    ask:"What has to work for people to believe the demo. Write it so you can mark each line pass or fail.",
    examples:{
      finance:"• Flags at least 4 of the 5 planted duplicates\n• Flags no more than 2 genuine invoices by mistake\n• Every flag shows a reason that matches the invoice",
      service:"• Suggests the right team for at least 54 of 60 test cases\n• Groups all nine cases about the same fault\n• Each summary is one line and mentions the product",
      supply:"• Finds all 4 planted date changes among 85 emails\n• Matches each one to the correct order\n• Shows the exact sentence the date came from",
    },
    weak:"The AI should be accurate.",
    weakWhy:"How accurate? On what? Two people could watch the same demo and disagree.",
    tips:["Use counts from your test data: '4 of 5', not '80%'.",
      "Don't ask for perfect. Ask for good enough to be believed.",
      "Include one check on false alarms."],
  },
  "6.exec": {
    ask:"What your decision-maker needs to see or hear to say yes to the next step.",
    examples:{
      finance:"• The CFO sees the AI catch a duplicate our finance system missed\n• The analyst, not Oracle, runs the demo and says she would use it\n• The CFO hears a monthly savings figure and how it was worked out",
      service:"• The VP sees the shared fault appear without anyone searching for it\n• She hears from the coordinator which cases he would still check himself\n• She sees what a customer would notice: a reply one day sooner",
      supply:"• The plant manager sees a delay caught before it stops the line\n• He can click through to the original supplier email\n• He hears what it would take to connect to real email",
    },
    weak:"Executives like it.",
    weakWhy:"You can't prepare for 'like'. Work out what would convince this particular person.",
    tips:["Ask your sponsor now: 'What would you need to see to say yes?'",
      "Think of their first objection and plan to answer it in the demo.",
      "Hearing from the person who does the work is often the most convincing part."],
  },

  // ── Step 7 ────────────────────────────────────────────────────────────────
  "7.types": {
    ask:"The kinds of records the prototype needs, what's in them, and roughly how many. All of it will be made up.",
    examples:{
      finance:"• Invoices: number, vendor, amount, date (47 records)\n• Payment history: the same fields plus date paid (200 records)\n• Vendor list: name, former names (30 records)",
      service:"• Support cases: subject, message, product, date (60 records)\n• Category list with descriptions (35 records)\n• Teams and what each one handles (8 records)",
      supply:"• Supplier emails, some with long threads (85 records)\n• Open purchase orders: part, quantity, due date (150 records)\n• Production needs: part and date required (40 records)",
    },
    weak:"Some sample invoice data",
    weakWhy:"Nobody can create it without knowing which fields and how many.",
    tips:["Look at your Step 4 screen and ask where each piece of information comes from.",
      "Between 50 and 200 records usually looks real enough.",
      "Don't upload or paste real company or customer data."],
  },
  "7.characteristics": {
    ask:"What makes the data look real to someone who knows the job.",
    examples:{
      finance:"• Invoice numbers look like INV-2026-0417\n• Amounts from $500 to $75,000, mostly under $10,000\n• Dates within one quarter",
      service:"• Messages from one line to several paragraphs, with typos\n• Product names and version numbers mentioned loosely\n• Some written politely, some angrily",
      supply:"• Email threads 2 to 10 replies long\n• Dates written in different ways: 'Fri', '12 March', '3/12'\n• Part numbers look like VLV-2204",
    },
    weak:"Realistic data",
    weakWhy:"Realistic to whom? Spell out the details an insider would notice.",
    tips:["Include some mess. Perfect data makes the demo look fake.",
      "Ask your expert: 'What would make you say this isn't real?'"],
  },
  "7.sensitive": {
    ask:"Anything private or confidential that must be invented. If there is nothing, write 'None' and why.",
    examples:{
      finance:"• Vendor names: invented companies\n• Bank account numbers: clearly fake\n• Employee names: invented",
      service:"• Customer names, emails and phone numbers: invented\n• Serial numbers: right format, made-up digits",
      supply:"• Supplier names and contacts: invented\n• Contract prices: made-up figures in a believable range",
    },
    weak:"Personal data",
    weakWhy:"It doesn't say which fields, so something could slip through.",
    tips:["Check for names, contact details, account numbers, prices, health and salary information.",
      "Don't disguise real records. Start from invented ones."],
  },
  "7.rules": {
    ask:"The rules an expert uses, usually without thinking, to tell right from wrong in this data.",
    examples:{
      finance:"• Duplicate: same vendor and amount, within 7 days\n• Near duplicate: the number differs by one or two characters, or the vendor's former name is used\n• Monthly rent is NOT a duplicate, even though the amount repeats",
      service:"• A safety issue always goes to the Safety team first\n• An error code after an update goes to Firmware\n• Three or more cases about the same part in a day count as a pattern",
      supply:"• A delay is urgent if the new date is after the production need date\n• The latest message in a thread replaces earlier dates\n• 'Subject to confirmation' does not count as a change",
    },
    weak:"Data should follow our normal process.",
    weakWhy:"The people creating the data don't know your process. Write the rule itself.",
    tips:["Ask your expert: 'How do you know when one is wrong?'",
      "Include one exception, something that looks wrong but is fine.",
      "Write each rule as 'if this, then that'."],
  },
  "7.plants": {
    ask:"The special records you hide in the data so the WOW moment happens every time.",
    examples:{
      finance:"3 exact duplicates and 2 near duplicates. One near duplicate has two digits swapped and uses the vendor's old name: that is the WOW. Plus 1 monthly rent invoice that looks like a duplicate but isn't.",
      service:"9 cases about the same faulty part, each worded differently and sent by different customers: that is the WOW. Plus 3 unclear cases the AI should mark as unsure.",
      supply:"4 emails with changed dates. One is buried in the third reply of a long thread and affects Thursday's production: that is the WOW. Plus 1 email that mentions a date but changes nothing.",
    },
    weak:"Some duplicates",
    weakWhy:"The WOW depends on specific records. Describe each one so it can't be missed.",
    tips:["Start from the WOW in Step 4: which record makes it happen?",
      "Add at least one trap that the AI should correctly leave alone.",
      "Use the same counts here as in your Step 6 technical criteria."],
  },

  // ── Step 8 ────────────────────────────────────────────────────────────────
  "8.customer": {
    ask:"The three people the Sprint can't run without. Names or job titles are both fine.",
    examples:{
      finance:"Business Owner: Director of Finance Operations\nSubject Matter Expert: Senior Accounts Payable Analyst\nExecutive Sponsor: CFO, confirmed for the Day 2 readout",
      service:"Business Owner: Director of Customer Support\nSubject Matter Expert: Service Coordinator\nExecutive Sponsor: VP of Service, likely to attend",
      supply:"Business Owner: Supply Planning Manager\nSubject Matter Expert: Materials Planner\nExecutive Sponsor: Plant Manager, confirmed for the Day 2 readout",
    },
    weak:"Someone from finance, to be decided",
    weakWhy:"Without the right people in the room, the team builds on guesses and nobody can approve the result.",
    tips:["Business Owner: owns the process and presents the case on Day 2.",
      "Subject Matter Expert: does the work today. Usually your persona from Step 2.",
      "Executive Sponsor: can say yes to the next step. No sponsor, no Sprint, so ask them first."],
  },
  "8.oracle": {
    ask:"Oracle fills these roles. If you don't know the names yet, leave them blank and carry on. It won't hold up your approval.",
    examples:{
      finance:"Delivery Lead: (blank, Oracle will assign)\nTechnical Lead: (blank, Oracle will assign)\nUX Designer: Required, because the reason panel needs careful design",
      service:"Delivery Lead: our Oracle account lead\nTechnical Lead: (blank, Oracle will assign)\nUX Designer: Optional",
      supply:"Delivery Lead: (blank, Oracle will assign)\nTechnical Lead: (blank, Oracle will assign)\nUX Designer: Required, because planners need to scan it quickly",
    },
    tips:["The Delivery Lead runs the two days. The Technical Lead leads the build.",
      "Ask for a UX Designer if your WOW depends on how something looks on screen."],
  },
  "8.extended": {
    ask:"Extra help you can ask for. All of it is optional.",
    examples:{
      finance:"University Ambassador: Requested\nPartner: none\nOracle AI Specialist: Not needed",
      service:"University Ambassador: Not needed\nPartner: the firm that runs our case system\nOracle AI Specialist: Requested",
      supply:"University Ambassador: Requested\nPartner: none\nOracle AI Specialist: Requested, for reading long email threads",
    },
    tips:["University Ambassadors bring hands-on AI skills. Ask early.",
      "Include a partner only if they know the process or system well.",
      "Keep the room small. Every person should have a job to do."],
  },
  "8.calendar": {
    ask:"Two full working days, ideally back to back, with the executive readout on the afternoon of Day 2. Target dates are fine.",
    examples:{
      finance:"Day 1: Tuesday, March 9, 2027\nDay 2: Wednesday, March 10, 2027, readout at 2 pm\nBusiness Owner and expert free both days: Confirmed",
      service:"Day 1: target Tuesday, April 6, 2027\nDay 2: target Wednesday, April 7, 2027, readout at 2 pm\nBusiness Owner and expert free both days: Likely",
      supply:"Day 1: Wednesday, May 12, 2027\nDay 2: Thursday, May 13, 2027, readout at 2 pm\nBusiness Owner and expert free both days: Confirmed",
    },
    weak:"Sometime next quarter",
    weakWhy:"Nobody can hold a date that doesn't exist, and executive calendars fill first.",
    tips:["Book your executive's Day 2 slot first, then work back to Day 1.",
      "Avoid month end, quarter end and holidays.",
      "Ask managers to release people for the full two days, not between meetings."],
  },
};
