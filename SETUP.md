# Oracle AI Innovation Sprint — Ideation Journey
## Local Setup & Vercel Deployment

### Project structure (create this on your machine)
```
ideation-journey/
├── api/
│   └── review.js          ← paste contents of api_review.js
├── src/
│   ├── main.jsx            ← paste contents of main.jsx
│   └── IdeationJourney.jsx ← paste contents of IdeationJourney.jsx
├── index.html
├── package.json
├── vite.config.js
├── vercel.json
├── .env                    ← create this yourself (do NOT commit)
└── .gitignore
```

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
# Both the React app and /api/review run on the same port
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

### Future deploys
After any code change:
```bash
vercel --prod
```
