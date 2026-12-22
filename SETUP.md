# Oracle AI Innovation Sprint — Ideation Journey
## Local Setup & Vercel Deployment

### Project structure
```
oracle-ideation-journey/
├── api/review.js          ← server: calls the AI reviewer, holds the key
├── journeyCore.js         ← the 8 steps, approval criteria and approval rule
├── helpContent.js         ← every example and tip behind the "?" buttons
├── IdeationJourney.jsx    ← the screens
├── main.jsx, index.html, package.json, vite.config.js, vercel.json
└── .env                   ← create this yourself (git ignores it)
```

### How approval works
The AI judges each criterion in `journeyCore.js` as met, partial or missing. The code then approves the step when nothing required is missing and at most one point is only partly met. That point is shown as a suggestion. Customers see the same list under "How this step gets approved". To change what is required, edit `CRITERIA`: `M(...)` must be fully met, `R(...)` is required, `A(...)` is advice only. `NEARLY_THERE_ALLOWED` sets how many partly met points are let through (0 is strictest).

### Changing the AI model (optional)
Set `REVIEW_MODEL` in `.env` and in Vercel. The default is `claude-sonnet-4-6`.

### 1. Create the .env file (local dev only)
```
ANTHROPIC_API_KEY=sk-ant-api03-your-key-here
```

### 2. Install dependencies
```bash
npm install
```

### 3. Install Vercel CLI
```bash
npm install -g vercel
```

### 4. Run locally
```bash
npm run dev
# Opens at http://localhost:3000
# The app and the AI reviewer both run on this port
```

### 5. Deploy to Vercel
```bash
vercel login          # one-time setup
vercel                # first deploy — follow the prompts
```
When asked:
- Set up and deploy? **Y**
- Which scope? **your account**
- Link to existing project? **N**
- Project name? **ideation-journey** (or anything you like)
- In which directory is your code? **./**
- Override settings? **N**

### 6. Add your API key to Vercel
In the Vercel dashboard → your project → Settings → Environment Variables:
- Name: `ANTHROPIC_API_KEY`
- Value: your key
- Environments: Production, Preview, Development ✓

### 7. Redeploy with the key live
```bash
vercel --prod
```
You'll get a public URL like `https://ideation-journey-abc.vercel.app`

### Admin PIN
The admin override PIN is: **SPRINT**
Change it in `IdeationJourney.jsx` at the top: `const ADMIN_PIN = "SPRINT";`
This PIN is part of the page code, so a technical visitor could find it. Treat it as a convenience, not as security.

### Future deploys
After any code change:
```bash
vercel --prod
```
