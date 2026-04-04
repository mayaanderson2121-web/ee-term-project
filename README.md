# Adaptive Testing App

An AI-powered educational tool that adapts in real time to each student's performance and stress levels, creating more accurate and less anxiety-inducing assessments.

---

## What This App Does

Traditional tests give every student the same questions in the same order. This app works differently. As a student answers questions, the system is constantly reading their performance and adjusting — giving harder questions when they're ready, easier ones when they're struggling, and monitoring for signs of anxiety like slow responses or sudden guessing. The goal is to get an accurate picture of what a student actually knows, without the test experience getting in the way.

**There are two roles in the app:**

- 🏫 **Teacher** — Creates tests, manages the question bank, and views detailed results after students complete assessments
- 🎓 **Student** — Takes adaptive tests through a calm, minimal interface designed to reduce stress

---

## Key Features

### For Teachers
- **Question Bank** — Add questions manually or use AI (powered by Claude) to generate questions at a specific difficulty level. Every question has a difficulty rating from 1 (easiest) to 10 (hardest).
- **AI Question Generation** — Type in a topic and difficulty level, and Claude writes a multiple choice question for you. You can review and edit it before saving.
- **Create Tests** — Select which topics to include and how many questions to target. The adaptive engine handles the rest.
- **Results Dashboard** — After students finish, see each student's estimated ability level per topic, and drill into a full session timeline showing how difficulty and performance changed question by question — including where stress signals were detected.

### For Students
- One question at a time, clean and distraction-free
- No visible timer, no progress bar, no question counter (these are known anxiety triggers)
- Select an answer, then hit **Confirm** — no accidental submissions
- Gentle transitions between questions
- Occasional encouraging messages if the system detects elevated stress (e.g., "Take your time")

### The Adaptive Engine
The engine has two layers working together:

1. **Measurement Layer** — Tracks a running estimate of the student's ability on a 1–10 scale. Getting a hard question right bumps the estimate up more than getting an easy question right. Missing an easy question drops it more than missing a hard one.

2. **Pacing Layer** — Controls which question comes next. It monitors for stress signals (slow responses, streaks of wrong answers, sudden speeding up) and adjusts the difficulty path accordingly — easing back when a student is struggling, skipping ahead when they're confident.

---

## Repo Structure

```
EE Project/
│
├── client/                        # The visual front-end (what you see in the browser)
│   └── src/
│       ├── App.js                 # Main app, login/role selection
│       ├── api.js                 # Handles all communication with the server
│       ├── styles.css             # All visual styling
│       └── pages/
│           ├── Dashboard.js       # Teacher results overview
│           ├── QuestionBank.js    # Manage and create questions
│           ├── CreateTest.js      # Build a new test
│           ├── TestList.js        # View available tests
│           ├── TakeTest.js        # Student test-taking experience
│           └── SessionDetail.js   # Per-student session timeline
│
├── server/                        # The back-end (the brain of the app)
│   ├── index.js                   # Main server, all API routes
│   ├── database.js                # Database setup and schema
│   ├── adaptive-engine.js         # The core adaptive testing logic
│   ├── ai-generator.js            # AI question generation via Claude
│   ├── seed-algebra.js            # Script to pre-load Algebra I questions
│   └── adaptive_testing.db        # The SQLite database (all data lives here)
│
├── package.json                   # Root-level scripts to run the whole app
└── README.md                      # This file
```

---

## What's Already in the App

The question bank comes pre-loaded with **88 Algebra I questions** across 8 topics, each with questions spanning difficulty levels 1–10:

| Topic | # of Questions |
|---|---|
| Solving Linear Equations | 12 |
| Graphing Linear Functions | 10 |
| Inequalities | 10 |
| Systems of Equations | 10 |
| Exponents & Polynomials | 12 |
| Factoring | 10 |
| Quadratic Equations | 10 |
| Functions & Relations | 10 |

---

## How to Run the App

### What You Need First
- **Node.js** installed on your computer (version 18 or newer). Download it at [nodejs.org](https://nodejs.org) — choose the "LTS" version.
- A terminal / command prompt (on Mac, this is the Terminal app)

### Step 1 — Download the Project
If you haven't already, place the project folder somewhere on your computer (e.g., your Desktop or Documents).

### Step 2 — Install Dependencies
Open Terminal, navigate to the project folder, and run:

```bash
cd path/to/EE\ Project
npm run setup
```

Replace `path/to/EE\ Project` with the actual path to the folder on your computer (e.g., `~/Desktop/EE\ Project` if it's on your Desktop). This installs everything the app needs. You only need to do this once.

### Step 3 — Start the App
Every time you want to run the app, open Terminal and run:

```bash
cd path/to/EE\ Project
npm run dev
```

This starts both the server and the front-end at the same time. You'll see some text scrolling — that's normal.

### Step 4 — Open in Your Browser
Once it's running, open your browser and go to:

```
http://localhost:3000
```

The app will load and you'll see the welcome screen.

### Step 5 — Stopping the App
When you're done, go back to Terminal and press **Control + C** to stop everything.

---

## Using the App

### As a Teacher
1. Click **Teacher** on the welcome screen — you'll be logged in automatically as Ms. Anderson
2. From the **Dashboard**, see test results and student timelines
3. Go to **Question Bank** to view, add, edit, or delete questions
4. Go to **Create Test** to build a new test — select topics and a target question count
5. Go to **Tests** to see all tests you've created

### As a Student
1. Click **Student** on the welcome screen and enter your name
2. You'll see all available tests — click **Start Test**
3. Read each question, select your answer, then click **→ Confirm** to submit
4. The test ends automatically when the adaptive engine has enough information

---

## Adding AI Question Generation

The app uses Anthropic's Claude AI to generate questions. To enable this:

1. Get an API key from [console.anthropic.com](https://console.anthropic.com)
2. Open the file `server/index.js` in a text editor
3. Find the line that says `ANTHROPIC_API_KEY` and add your key there

Once set up, teachers will be able to click **AI Generate** in the Question Bank, type in a topic and difficulty, and have Claude write a question automatically.

---

## Technology Used

| Part | Technology | What It Does |
|---|---|---|
| Front-end | React | Builds the visual interface you interact with |
| Back-end | Node.js + Express | Handles data, logic, and API requests |
| Database | SQLite | Stores all questions, tests, and results locally |
| AI | Anthropic Claude | Generates questions on demand |
| Charts | Recharts | Powers the performance timeline visualizations |

---

## Troubleshooting

**The app won't start**
- Make sure you ran `npm run setup` first
- Make sure Node.js is installed — type `node --version` in Terminal to check

**I see an error about a port being in use**
- Something else is using port 3000 or 3001. Try restarting your computer and running `npm run dev` again.

**Questions aren't showing up**
- Make sure the server is running (you should see server output in Terminal)
- Try refreshing the browser

**AI generation isn't working**
- Check that your Anthropic API key is set correctly in `server/index.js`

---

*Built with React, Node.js, Express, SQLite, and the Anthropic Claude API.*
