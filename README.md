# SMART Project
### Social Media Analytics & Research Tool

Paste any public post URL from Instagram, Twitter/X, TikTok, Facebook, Threads, or Truth Social — get instant AI-powered sentiment analysis, demographic insights, and exportable reports.

---

## What This App Does

- **Scrapes comments** from public posts using a real browser (Playwright) — no expensive APIs
- **Analyzes sentiment** of every comment using OpenAI (positive / negative / neutral + score)
- **Infers demographics** — gender and age range from commenter usernames via free APIs
- **Detects location** — visits each commenter's profile to read the "Account based in" field
- **Visualizes everything** — pie charts, keyword bars, demographics, geographic maps, activity timelines
- **Exports results** as CSV, Excel, or JSON

---

## Before You Begin — What You Need

You need four things installed on your computer before starting:

1. **Node.js** (version 18 or higher)
2. **npm** (comes bundled with Node.js automatically)
3. **Redis** (a background service the app uses for job queuing)
4. **An OpenAI API key** (to run sentiment analysis)

The sections below walk you through getting each one.

---

## Step 1 — Install Node.js

### Check if you already have it

Open a terminal and run:
```bash
node --version
```

If you see something like `v18.x.x` or higher, skip to Step 2.

If you get "command not found", install it:

**Mac:**
```bash
# Install Homebrew first if you don't have it
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Then install Node.js
brew install node
```

**Windows:**
- Go to https://nodejs.org
- Download the **LTS** version (the one labeled "Recommended For Most Users")
- Run the installer, click Next through all steps, keep all defaults

**Linux (Ubuntu/Debian):**
```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs
```

After installing, verify it worked:
```bash
node --version   # Should show v18.x.x or higher
npm --version    # Should show 9.x.x or higher
```

---

## Step 2 — Install Redis

Redis is a background service the app uses to manage the analysis job queue. You must have it running before starting the app.

**Mac:**
```bash
brew install redis
```

**Windows:**
- Download the Redis installer from: https://github.com/microsoftarchive/redis/releases
- Download `Redis-x64-3.0.504.msi` and run the installer
- Keep all defaults — Redis will install as a Windows service and start automatically

**Linux (Ubuntu/Debian):**
```bash
sudo apt-get update
sudo apt-get install redis-server
```

Verify Redis installed correctly:
```bash
redis-cli ping
```
You should see `PONG`. If Redis isn't running yet, start it:
```bash
# Mac / Linux
redis-server

# Or as a background service on Mac
brew services start redis
```

---

## Step 3 — Get an OpenAI API Key

The app uses OpenAI's GPT-3.5 to analyze comment sentiment.

1. Go to https://platform.openai.com/signup and create an account (or log in)
2. Go to https://platform.openai.com/api-keys
3. Click **"Create new secret key"**
4. Give it a name like `smart-project`
5. Copy the key — it looks like `sk-proj-xxxxxxxxxxxxxxxx`

> **Important:** You need to have billing set up on your OpenAI account. Add a payment method at https://platform.openai.com/settings/organization/billing. A few dollars of credit is enough for hundreds of analyses.

Keep this key somewhere safe — you'll need it in Step 6.

---

## Step 4 — Download the Project

If you received the project as a folder/zip, place it somewhere easy to find, like your Desktop or Documents.

If you're cloning from Git:
```bash
git clone <repository-url>
cd SMART_Project
```

Open a terminal and navigate to the project folder:
```bash
# Example — adjust path to wherever you placed the folder
cd ~/Desktop/SMART_Project

# Confirm you're in the right place — you should see frontend/ and backend/ listed
ls
```

You should see output like:
```
README.md    backend/    frontend/    package.json
```

---

## Step 5 — Install Project Dependencies

You need to install dependencies for both the backend and frontend separately.

**Install backend dependencies:**
```bash
cd backend
npm install
```

This will take 1–3 minutes. You'll see a lot of text scrolling — that's normal.

**Install frontend dependencies:**
```bash
cd ../frontend
npm install
```

Again, wait for it to finish. You'll see `added XXX packages` when done.

**Go back to the project root:**
```bash
cd ..
```

---

## Step 6 — Install the Playwright Browser

The app uses Playwright to control a headless (invisible) Chrome browser to scrape social media pages. You need to download the browser binary:

```bash
cd backend
npm run install:playwright
```

This downloads Chromium (~150MB). You'll see:
```
Downloading Chromium ...
✓ Chromium installed
```

Go back to the project root when done:
```bash
cd ..
```

---

## Step 7 — Configure Your Environment

The app needs to know your OpenAI API key. You set this in a configuration file.

```bash
cd backend
```

**Mac / Linux — copy the example file:**
```bash
cp .env.example .env
```

**Windows — copy the example file:**
```cmd
copy .env.example .env
```

Now open the `.env` file in any text editor (Notepad, VS Code, TextEdit, etc.):

```
backend/.env
```

It will look like this:
```
NODE_ENV=development
PORT=3001
OPENAI_API_KEY=your_openai_api_key_here
REDIS_URL=redis://localhost:6379
DATABASE_PATH=./data/smart.db
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=100
CACHE_TTL_HOURS=24
```

**Replace `your_openai_api_key_here` with your actual key from Step 3:**
```
OPENAI_API_KEY=sk-proj-xxxxxxxxxxxxxxxx
```

Save and close the file. Do not change anything else unless you know what you're doing.

Go back to the project root:
```bash
cd ..
```

---

## Step 8 — Run the Application

You need **three terminal windows** open simultaneously — one for Redis, one for the backend, and one for the frontend.

### Terminal 1 — Start Redis

```bash
redis-server
```

Leave this terminal running. You'll see:
```
* Ready to accept connections
```

> If Redis is already running as a background service (Mac: `brew services start redis`, Windows: installed as service), you can skip this terminal — Redis is already running.

### Terminal 2 — Start the Backend

Open a new terminal window, navigate to the project folder, then:

```bash
cd backend
npm run dev
```

Wait until you see:
```
info: Database initialized successfully
info: Job queue initialized
info: SMART Backend running on port 3001
```

If you see that, the backend is working. Leave this terminal running.

### Terminal 3 — Start the Frontend

Open another new terminal window, navigate to the project folder, then:

```bash
cd frontend
npm run dev
```

Wait until you see:
```
  VITE v5.x.x  ready in XXX ms

  ➜  Local:   http://localhost:5173/
```

---

## Step 9 — Open the App

Open your web browser and go to:

```
http://localhost:5173
```

You should see the SMART Project homepage with a URL input field.

---

## Using the App

### Analyzing a Post

1. Copy the URL of any public post from:
   - **Twitter/X** — e.g. `https://x.com/username/status/1234567890`
   - **Instagram** — e.g. `https://www.instagram.com/p/ABC123/`
   - **TikTok** — e.g. `https://www.tiktok.com/@username/video/1234567890`
   - **Facebook** — e.g. `https://www.facebook.com/username/posts/1234567890`
   - **Threads** — e.g. `https://www.threads.net/@username/post/ABC123`
   - **Truth Social** — e.g. `https://truthsocial.com/@username/posts/1234567890`

2. Paste the URL into the input field on the homepage
3. The app will automatically detect the platform and show a badge
4. Click **"Analyze Comments"**
5. You'll be taken to a results page that shows the progress in real time

### Understanding the Progress Stages

| Stage | What's Happening |
|-------|-----------------|
| **Queued** | Job is waiting to start |
| **Scraping** | Headless browser is visiting the post and collecting comments |
| **Analyzing** | OpenAI is scoring each comment's sentiment |
| **Complete** | All results are ready |

Depending on how many comments the post has, this can take anywhere from **30 seconds to 10 minutes**.

### Reading the Results

Once complete, the dashboard shows:

- **Summary cards** — % positive, negative, neutral, average score
- **Sentiment pie chart** — visual breakdown of sentiment distribution
- **Top keywords** — most common words/phrases extracted from comments
- **Demographics** — estimated gender split and age ranges of commenters
- **Geographic distribution** — where commenters are located (from "Account based in" on their profiles)
- **Activity timeline** — when comments were posted over time
- **Comments table** — every comment with its sentiment, score, gender, age, and location

### Filtering and Exporting

- **Filter by sentiment** — click All / Positive / Negative / Neutral above the comments table
- **Paginate** — use the Previous/Next buttons to scroll through large comment sets
- **Export** — click CSV, Excel, or JSON buttons in the top-right to download the full dataset

---

## Troubleshooting

### "redis connection refused" or backend crashes on start

Redis is not running. Start it:
```bash
# Mac / Linux
redis-server

# Check if it's running
redis-cli ping   # Should return PONG
```

### "OPENAI_API_KEY is missing" or sentiment analysis fails

You haven't set your API key. Open `backend/.env` and make sure the line reads:
```
OPENAI_API_KEY=sk-proj-your-actual-key-here
```
Not `your_openai_api_key_here`. Restart the backend after saving.

### "Unsupported platform" error

The URL you pasted is not from a supported platform, or the URL format is wrong. Make sure you're copying the full URL directly from your browser's address bar while viewing the post.

### Browser opens but no comments are scraped (0 comments)

This usually means the post is private or the platform's login wall is blocking the scraper. Only **public posts** can be scraped. Try a verified public post from a public account.

### `npm install` fails with permission errors (Mac/Linux)

```bash
sudo chown -R $(whoami) ~/.npm
npm install
```

### `npm install` fails on Windows with node-gyp errors

Install the Windows build tools:
```cmd
npm install --global --production windows-build-tools
```
Then retry `npm install`.

### Frontend shows "Network Error" or can't connect to backend

Make sure the backend is running in its terminal window. The frontend at port 5173 proxies API calls to the backend at port 3001. Both must be running at the same time.

### Port already in use

If you see `Error: listen EADDRINUSE: address already in use :::3001`:
```bash
# Mac / Linux — kill whatever is on port 3001
lsof -ti:3001 | xargs kill -9

# Windows
netstat -ano | findstr :3001
taskkill /PID <PID_NUMBER> /F
```

---

## Project Structure (Reference)

```
SMART_Project/
├── README.md                        ← You are here
├── package.json                     ← Root workspace config
│
├── backend/
│   ├── .env                         ← YOUR CONFIG (OpenAI key goes here)
│   ├── .env.example                 ← Template for .env
│   ├── package.json
│   ├── tsconfig.json
│   ├── data/                        ← SQLite database stored here (auto-created)
│   ├── logs/                        ← Log files stored here (auto-created)
│   └── src/
│       ├── index.ts                 ← Express server entry point
│       ├── database/db.ts           ← SQLite schema and connection
│       ├── queue/worker.ts          ← BullMQ background job processor
│       ├── analysis/
│       │   ├── sentimentAnalyzer.ts ← OpenAI GPT-3.5 integration
│       │   └── demographicAnalyzer.ts ← Genderize + Agify APIs
│       ├── scrapers/
│       │   ├── baseScraper.ts       ← Playwright base class
│       │   ├── twitterScraper.ts
│       │   ├── instagramScraper.ts
│       │   ├── tiktokScraper.ts
│       │   ├── facebookScraper.ts
│       │   ├── threadsScraper.ts
│       │   └── truthsocialScraper.ts
│       └── routes/
│           ├── analyze.ts           ← POST /api/analyze
│           ├── status.ts            ← GET /api/status/:jobId
│           ├── results.ts           ← GET /api/results/:jobId
│           └── export.ts            ← GET /api/export/:jobId/:format
│
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.ts               ← Proxies /api → localhost:3001
    └── src/
        ├── main.tsx                 ← React entry point
        ├── App.tsx                  ← Routes
        ├── pages/
        │   ├── HomePage.tsx         ← URL input page
        │   └── ResultsPage.tsx      ← Dashboard page
        ├── components/
        │   ├── charts/              ← All chart components (Recharts)
        │   ├── CommentsTable.tsx    ← Paginated comments table
        │   ├── SummaryCards.tsx     ← Metric cards at top
        │   ├── StatusProgress.tsx   ← Live progress bar
        │   └── ExportButtons.tsx    ← CSV / Excel / JSON buttons
        ├── api/client.ts            ← All API calls
        ├── types/index.ts           ← TypeScript types
        └── utils/platform.ts        ← URL platform detection
```

---

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/analyze` | Submit a URL to analyze. Body: `{ "url": "..." }`. Returns `{ jobId, platform, status }` |
| `GET` | `/api/status/:jobId` | Poll for job progress. Returns status, progress %, comment counts |
| `GET` | `/api/results/:jobId` | Get full results. Query params: `page`, `limit`, `sentiment` |
| `GET` | `/api/export/:jobId/csv` | Download all comments as CSV |
| `GET` | `/api/export/:jobId/excel` | Download all comments as Excel (.xlsx) |
| `GET` | `/api/export/:jobId/json` | Download full results as JSON |
| `GET` | `/health` | Health check. Returns `{ status: "ok" }` |

---

## Legal & Ethical Notice

- This tool is for **research and analysis purposes only**
- Only **publicly visible** data is collected and analyzed
- No personally identifiable information is stored beyond what is publicly visible on the platform
- The tool is **rate limited** (100 requests per 15 minutes) to prevent abuse
- Users are responsible for ensuring their use complies with the terms of service of each platform
- By using this tool you agree to use it responsibly and ethically
