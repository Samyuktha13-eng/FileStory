**You:**

# A company’s story

Thank you for applying to FileSure. This is your take-home project: one task, about 3 hours.

FileSure (filesure.in) holds the official records of every Indian company and LLP: master data, directors, financials, filings and the original MCA documents. A small team builds it with the best AI tools available.

**Use AI. We expect it.** Claude, ChatGPT, Cursor, Copilot, anything you like. We are not testing whether you can work without AI. We are testing how well you work with it: how you prompt it, how you check it, and what you make with it.

There is one task. It takes about 3 hours. Send everything from the [Send your work](https://careers.filesure.in/project/send) tab by **Saturday, 2 January at 11:59 pm India time**.

## The task: tell a company’s story

Companies file forms every year, and the raw list is hard to read. Build a page that turns one made-up company’s filings into a story a business owner understands in a minute. It should:

* Show what happened to the company, year by year
* Show how revenue and profit changed
* Find the problems hidden in the data, and tell the reader how you handled them
* Make it work as well on a phone as on a laptop

[**Download the filings (JSON)**](https://careers.filesure.in/public/data/filings.json)

Then put the page online on any free host (GitHub Pages, Vercel, Netlify, …).

**How we assess the project.** AI steering 35 points, system architecture 20, functionality 20, presentation 15 and design 10. We use automated checks and AI to assess submissions and rank qualified projects for interview slots. Design it as if it were going live on filesure.in tomorrow, for CAs, lawyers and business owners. We will judge:

* How clear and pleasant it is to use, the first time, with no instructions
* Layout, typography, spacing and colour
* How it looks and works on a phone as well as on a laptop
* What it shows when the input is empty, wrong, or very long

## What to send

1. **Live link to the page.** It must open for anyone, without signing in.
2. **Code repository.** A public GitHub link, with all your code pushed.
3. **Your full AI chats.** Every conversation you had with AI for this task, unedited. We read them to see how you prompt. For Claude.ai or ChatGPT, share links to the chats, **and also save each chat as a Markdown file (.md)** in a folder named **ai-chats** in your repository. Use a chat-export browser extension: it saves the whole chat as Markdown in one click. We need Markdown, not PDF or screenshots. Open the file and check it shows your own messages in full. Don’t ask the AI to write out the chat for you: that is a rewrite, not the chat. We can’t always open share links, and a chat we can’t read counts as not sent. For Claude Code, Cursor or another editor, export the chat history into that same folder.
4. **A video where you show us your project,** as you would in a live interview. About 5 minutes, 10 at most. How to make it is just below.

**Without the AI chats and the video, the project is not reviewed.**

## The video: show us your project, as you would in a live interview

Imagine we are sitting across from you and we say, “Show us what you built.” Share your screen, turn your camera on, and talk us through it. About 5 minutes is enough, 10 at most.

We’d like to hear the story of your project:

* **What you built.** Open the page and use it, the way a customer would.
* **How the parts connect.** Trace one example from input to result. What could go wrong and how would you check it? You can use AI throughout. You don’t need to write or explain individual lines of code.
* **The decisions you made.** What did you choose, and why? What did you decide against?
* **How you steered the AI.** What did you ask for, and where did you have to change its direction?
* **What the AI got wrong.** Show us a real example.
* **How you fixed it.** How did you notice, and what did you do?

**Talk to us, don’t read to us.** In an interview you wouldn’t read your answers from a page, so please don’t do it here, and don’t ask AI to write a script. A few points on paper are fine. So are pauses, small mistakes and simple English. You built this, so nobody can explain it better than you.

**If you read from a script, we can’t take your project forward, because we can’t tell what you understand.**

## The next round: live, with your AI tools

If we shortlist you, we meet for 30 minutes on a video call. You share your screen, and we ask you to change something in your own page, live, using whatever AI tools you like, while you talk us through it.

## What we look at

* **Does it work?** We know every problem we put in the data. We’ll check which ones you found.
* **Is it well designed?** Would a first-time visitor understand it and enjoy it?
* **How do you prompt?** Clear asks, good context, steering the AI when it goes wrong, not just accepting its first answer.
* **Do you understand what you built?** Can you explain it simply?

[**Send my project**](https://careers.filesure.in/project/send)

what can be done here

Show more

* * *

**ChatGPT:**

This is actually a **very good opportunity for you to demonstrate your AI/ML and software development skills.** And yes, I think you should attempt it.

FileSure is not asking you to build an AI model. They are testing whether you can use AI as an engineering partner to build a useful product.

The assignment is essentially:

**Take complicated company filing data → understand it → identify important events and financial trends → turn it into an attractive, easy-to-understand website.**

You have approximately 3 hours for the project, and the deadline is **2 January 2027, 11:59 PM IST**.

## **1. What exactly do they expect?**

Imagine a business owner opens your website and enters or views a company. They should understand its history without reading hundreds of MCA filing documents.

Your page should have five important sections:

1. **Company overview:** Name, incorporation date, company type and current status.
2. **Year-by-year story:** Important events, such as director changes, annual filings, capital changes and other developments.
3. **Financial performance:** Revenue and profit trends, preferably with interactive charts.
4. **Problems detected:** Missing years, inconsistent figures, duplicate filings, unusual financial changes and other data-quality issues.
5. **Data handling explanation:** Tell users what information was missing, what you corrected, what you excluded and what you could not confidently determine.

The most important part is not just displaying data. It is explaining what the data means.

## **2. I inspected the actual JSON. Here is the interesting part.**

The sample company is **Tarangini Packaging Private Limited**. The dataset contains 19 filing records and several deliberately introduced data problems.

careers.filesure.in

**Company snapshot**

# **Tarangini Packaging**

Private Limited · Incorporated July 2016

First reported revenue: **₹18.4 lakh**

Latest reported revenue: **₹11.246 crore**

Latest reported profit: **₹1.023 crore**

Reporting period

**FY 2016–17 to 2024–25**

Financial figures converted to rupees/lakhs consistently. These are fictional records.

### **Important problems hidden in the data**

This is where you can earn points. Don't simply display the filings. Demonstrate that you understand their quality.

|   Problem   |   What you should do   |
| --- | --- |
|   Duplicate filing S1081   |   Detect duplicate and count it once   |
|   Different date formats   |   Normalize dates into YYYY-MM-DD   |
|   Mixed financial units   |   Convert everything into ₹ lakh   |
|   Revised FY 2021–22 accounts   |   Use revised filing, retain original for audit   |
|   Missing FY 2020–21   |   Show a reporting gap, never invent figures   |
|   Loan repayment dated 2019, registration dated 2020   |   Flag chronology inconsistency   |
|   FY 2023–24 revenue is only ₹8.91 lakh   |   Flag unusual fall and verify source; don't silently correct it   |
|   Multiple director changes   |   Show them in the company timeline   |

There is another interesting detail: FY 2022–23 reports ₹6.38 crore revenue, while FY 2023–24 reports ₹8.91 lakh. That is a very large reported decline. Your website should highlight it as an anomaly, not automatically assume it is an error.

Similarly, the FY 2021–22 accounts have two versions. The revised figures are ₹412.9 lakh revenue and ₹29.8 lakh profit, compared with the original ₹402.9 lakh and ₹31.5 lakh.

These are exactly the kinds of things the assessment is likely to test.

## **3. What I would build**

I recommend a polished financial intelligence dashboard rather than a generic admin dashboard.

**FILE STORY**

Sample company

COMPANY INTELLIGENCE / INDIA

# **Tarangini Packaging Private Limited**

Company journey · FY 2016–17 — FY 2024–25

Latest revenue

# **₹11.25 Cr**

FY 2024–25

Latest profit

# **₹1.02 Cr**

FY 2024–25

**Financial performance**

Illustrative preview of the financial chart section

Revenue in ₹ lakh, using normalized financial values.

0 L

300 L

600 L

900 L

1.2K L

16–17

17–18

18–19

19–20

20–21

21–22

22–23

23–24

24–25

* 16–17: Revenue 18.4 L
* 17–18: Revenue 96.4 L
* 18–19: Revenue 214.7 L
* 19–20: Revenue 198.3 L
* 20–21: Revenue 0 L
* 21–22: Revenue 412.9 L
* 22–23: Revenue 638 L
* 23–24: Revenue 8.9 L
* 24–25: Revenue 1.1K L

Preview only: the missing year should be represented as missing, not as zero, in the actual implementation.

**Company journey**

1. **2016 — Company incorporated**
    
    Initial capital of ₹1 lakh. Two directors.
2. **2019 — Share allotment**
    
    15,000 shares allotted; ₹45 lakh raised.
3. **2020 — Leadership changes**
    
    Arvind Rao leaves; Farah Khan joins.
4. **2021–22 — Revenue growth**
    
    Revised accounts report ₹4.129 crore revenue.
5. **2023–24 — Unusual financial decline**
    
    Reported revenue falls sharply to ₹8.91 lakh.
6. **2024–25 — Strong reported recovery**
    
    Revenue reaches ₹11.246 crore.

**Data quality**

Review required

**Potential inconsistencies detected**

* Duplicate filing
* Missing financial year
* Unusual revenue movement
* Loan chronology mismatch
    
    Each finding should link to the underlying filing and explain its treatment.

This is the kind of experience I would aim for. The actual page should also have a filing explorer with searchable records and a mobile-friendly layout.

## **4. Recommended technology stack**

Since the assignment is only around three hours, don't overcomplicate the architecture.

|   Layer   |   Technology   |
| --- | --- |
|   Frontend   |   React + Vite + TypeScript   |
|   Styling   |   Tailwind CSS   |
|   Charts   |   Recharts   |
|   Icons   |   Lucide React   |
|   Data processing   |   TypeScript utility functions   |
|   AI assistance   |   ChatGPT + Cursor   |
|   Hosting   |   Vercel   |
|   Repository   |   GitHub   |

### **How the system should work**

Mermaid diagram

filings.json

Data Parser

Date & Unit Normalization

Duplicate Detection

Financial Reconciliation

Anomaly Detection

Company Story Generator

React Dashboard

Timeline

Financial Charts

Data Quality Report

**One important engineering decision:** Don't let an AI model invent financial conclusions.

Use deterministic TypeScript functions for:

* Financial calculations.
* Unit conversions.
* Duplicate detection.
* Missing-year detection.
* Revised filing selection.
* Anomaly detection.

You can use AI to help turn verified findings into readable explanations, but keep the original figures and evidence available.

## **5. How to maximize the assessment score**

Their scoring gives considerable importance to AI steering.

|   Assessment   |   Points   |   Our approach   |
| --- | --- | --- |
|   AI steering   |   35   |   Document prompts, test AI output, correct mistakes   |
|   System architecture   |   20   |   Separate parsing, normalization, analysis and UI   |
|   Functionality   |   20   |   Working charts, timeline, data-quality checks   |
|   Presentation   |   15   |   Clear company story and explanations   |
|   Design   |   10   |   Responsive, professional visual design   |

One thing I particularly recommend: create an `anomaly-detection.ts` file with independent rules. This will make it easier to demonstrate that you understand the logic during the interview.

## **6. Final deliverables checklist**

You must submit all four.

* [ ] Live website deployed on Vercel or another free host.
* [ ] Public GitHub repository.
* [ ] `ai-chats` folder containing actual, unedited Markdown exports of your AI conversations.
* [ ] A 5-minute demonstration video with your camera and screen recording.

Submission: [FileSure – Send your project](https://careers.filesure.in/project/send?utm_source=chatgpt.com).

Dataset: [Download company filings](https://careers.filesure.in/public/data/filings.json?utm_source=chatgpt.com).

## **7. My recommendation for your approach**

I want you to treat this as a small real-world product development project, not just a college assignment.

We should work in this order:

1. Understand the JSON and document every anomaly.
2. Design the architecture and user interface.
3. Build the data processing and validation logic.
4. Build the financial dashboard and company timeline.
5. Test desktop, mobile, empty data and malformed data.
6. Deploy and prepare your demonstration.

**Don't spend two hours perfecting the design before making the data processing work.**

Also, don't blindly accept my code or another AI's code. You should be able to explain every major component because they explicitly plan to ask you to modify your own project live.

### **Let's start building it.**

I suggest we use **React + TypeScript + Tailwind + Recharts**, with Cursor or VS Code as your development environment.

One question:

**Are you planning to build this using VS Code with ChatGPT guiding you, or Cursor with its built-in AI?**

I can guide you through the entire project, one step at a time, including the prompts, code, testing, GitHub and deployment.

* * *

**You:**

filings.json
Code
what do u understand from this

* * *

**ChatGPT:**



* * *

**You:**

so now say what to build and how it can build

* * *

**ChatGPT:**



* * *

**You:**

lets add the llms like they want see the story right llm trained on company basis and can be able to answer reasonable questions of the users using it and still what can be used through ai and ml models

* * *

**ChatGPT:**

Yes! Now you're thinking beyond a normal dashboard. I like this direction.

We can make FileStory an **AI-powered Company Intelligence Assistant** rather than just a financial visualization website.

But there is one important distinction: we shouldn't train an LLM from scratch for one company. That would be unnecessary for this three-hour assignment.

Instead, we can build a company-specific AI assistant using an LLM, structured company data, retrieval, and deterministic financial analysis.

The result should let a business owner ask:

* How did this company perform over the last nine years?
* Why did its revenue decline in FY 2023–24?
* Who joined and left the board?
* Was the company profitable every year?
* What are the unusual records?
* What happened to the loan?
* Which financial figures came from revised accounts?
* What are the risks or areas that need further investigation?

The assistant should answer using the actual filings, explain its reasoning, and cite the relevant filing IDs.

# **1. The new product concept**

**FileStory AI**

AI intelligence

# **Know the company behind the filings.**

An AI assistant that understands corporate history, financial performance and filing irregularities.

ASK ABOUT THIS COMPANY

**Tarangini Packaging Private Limited**

Company-specific intelligence enabled

**Ask your company assistant**

Why did revenue fall in FY 2023–24?

**FileStory AI**

The company reported revenue of ₹638 lakh in FY 2022–23, followed by ₹8.91 lakh in FY 2023–24, a substantial reported decline.

The filings do not explain the cause. This could reflect a genuine business change or a reporting issue, so further investigation is required.

Source: S1204, S1239

**Suggested questions**

Company history

Financial health

Director changes

Filing anomalies

Loan history

# **2. Which AI and ML technologies should we use?**

I would divide the intelligence into five layers.

## **1. AI and ML technologies we should integrate**

I recommend the following architecture.

## **FileStory AI intelligence architecture**

**Company filing database**

Original MCA-style records and normalized company data

### **Company intelligence engine**

**RAG retrieval**

Find relevant filings

**Financial engine**

Calculate actual figures

**Anomaly detection**

Find unusual patterns

**Company knowledge**

Connect events and records

**LLM reasoning and explanation**

Understands questions and generates grounded answers

**FileStory AI Assistant**

Company stories · Financial insights · Evidence · Answers

### **A. LLM – Company Story Generator**

Core AI feature

Use an LLM to convert structured company information into natural language.

It should generate:

* Company history summaries.
* Annual financial summaries.
* Important business events.
* Explanations of financial changes.
* Director and ownership changes.
* Data-quality explanations.
* Overall company journey.

For example, instead of displaying:

`Revenue: 18.4 → 96.4 → 214.7 → 198.3`

The LLM can explain:

"The company experienced substantial revenue growth during its initial years, increasing from ₹18.4 lakh in FY 2016–17 to ₹214.7 lakh in FY 2018–19. Revenue subsequently declined to ₹198.3 lakh in FY 2019–20, alongside a reported loss."

The model must receive verified calculations and the source records. It must not invent reasons for changes.

### **B. RAG – Company-specific knowledge**

Core AI feature

This is what will make the assistant knowledgeable about the particular company.

RAG stands for Retrieval-Augmented Generation.

Instead of training an entirely new model for every company, we retrieve relevant company information whenever a user asks a question.

Example:

User asks:

"Who were the directors when the company was incorporated?"

The system:

1. Understands the question.
2. Searches the company records.
3. Retrieves incorporation filing S1001.
4. Sends the relevant information to the LLM.
5. Generates the answer with a filing reference.

Answer:

"The company was incorporated with Meera Joshi and Arvind Rao as its directors."

Source: S1001.

This approach can work with thousands of companies. We simply change the company context and retrieve its corresponding records.

### **C. Financial intelligence engine**

Core analytical feature

This part should not depend on the LLM for mathematics.

We will use TypeScript calculations and statistical methods.

|   Technique   |   What it does   |
| --- | --- |
|   Year-on-year analysis   |   Measures revenue changes   |
|   Profit margin analysis   |   Measures profitability   |
|   Trend analysis   |   Identifies long-term movements   |
|   Outlier detection   |   Finds unusual financial values   |
|   Missing-value analysis   |   Identifies incomplete years   |
|   Comparative analysis   |   Compares revenue and profit   |

For example, calculate:

Revenue\ Growth = \frac{R_t-R_{t-1}}{R_{t-1}}\times100

And:

Profit\ Margin = \frac{Profit}{Revenue}\times100

The LLM then explains the results in plain English.

### **D. Anomaly detection using ML**

Additional intelligence

We can introduce statistical anomaly detection.

Suitable approaches:

* Z-score for identifying unusual values.
* Interquartile range (IQR) for detecting outliers.
* Percentage-change thresholds for sudden financial movements.
* Rule-based detection for chronology and duplicate inconsistencies.

For this particular dataset, I recommend starting with deterministic rules and statistical methods, not training a supervised ML model.

Why? We have only a handful of annual financial observations and no labelled training dataset. A complex ML model would create an appearance of sophistication without reliable predictive value.

### **E. Natural language question answering**

Interactive AI feature

This will be the most visible AI feature.

Users can ask questions in ordinary English.

We should support:

* Historical questions.
* Financial questions.
* Filing questions.
* Director questions.
* Anomaly questions.
* Comparisons between years.
* Questions about how data was processed.

The assistant should respond with:

1. Direct answer.
2. Supporting financial figures or events.
3. Source filing IDs.
4. Explanation of uncertainty, where applicable.

# **2. Which LLM should we use?**

I would compare these options:

|   Model/provider   |   How we can use it   |
| --- | --- |
|   Groq   |   Fast LLM inference through API   |
|   OpenAI   |   Strong language understanding and reasoning   |
|   Anthropic Claude   |   Company analysis and explanations   |
|   Google Gemini   |   Question answering and document understanding   |

**My recommendation: Groq API for the first implementation.**

You have already worked with Groq and FastAPI in your earlier AI projects, so this is a practical way to get the assistant working without running a large model on your 8 GB RAM laptop.

We can keep the LLM provider configurable, so we aren't locked into one provider.

The model must be selected based on current API availability, supported models, cost and rate limits when we implement it.

# **3. How company-specific intelligence will work**

Let's say FileSure eventually has 10,000 companies.

We don't want 10,000 separately trained LLMs.

Instead:

Each company gets its own knowledge context.

For example:

* Tarangini Packaging → its own financials, filings and directors.
* Another company → its own records and history.
* A third company → its own financial information.

The LLM is shared, but the retrieved evidence is company-specific.

We can later add embeddings and a vector database for semantic retrieval when the number of records becomes large.

For our current 19-record dataset, structured retrieval is sufficient. We should not introduce unnecessary infrastructure.

# **4. Additional AI features worth building**

Here are the features I would prioritize.

**AI Company Storyteller**

Must build

Generates a readable company journey from its filings.

**Ask the Company**

Must build

Conversational question answering using company-specific evidence.

**AI Financial Analyst**

Must build

Explains revenue, profitability and unusual financial movements.

**AI Filing Auditor**

Additional

Explains detected inconsistencies and suggests what needs verification.

**Company Comparison**

Future extension

Compares two companies using their respective records.

**AI Report Generator**

Future extension

Creates an evidence-backed company summary for business users.

# **5. How the AI assistant should answer**

I want to demonstrate an example of the expected behaviour.

**FileStory AI**

Company context active

EXAMPLE INTERACTION

**User**

Was the company financially healthy throughout its history?

**FileStory AI**

Not consistently.

Based on the supplied filings:

* FY 2016–17: ₹3.1 lakh loss.
* FY 2017–18: ₹4.1 lakh profit.
* FY 2018–19: ₹18.2 lakh profit.
* FY 2019–20: ₹22.6 lakh loss.
* FY 2021–22: ₹29.8 lakh revised profit.
* FY 2022–23: ₹54 lakh profit.
* FY 2023–24: ₹77,000 profit.
* FY 2024–25: ₹1.023 crore profit.

**My interpretation**

The company experienced both profitable and loss-making years. Its reported financial performance improved substantially in FY 2024–25.

However, the missing FY 2020–21 accounts and unusually large revenue fluctuations mean that a complete assessment of financial health is not possible from these records alone.

Evidence: S1014, S1042, S1081, S1129, S1171, S1204, S1239, S1266

Illustrative response. The live assistant will retrieve the evidence dynamically.

Notice something important: it doesn't declare the company healthy or unhealthy without sufficient evidence.

That kind of restraint is important for a product used by CAs, lawyers and business owners.

# **6. Updated technical architecture**

Our project now becomes:

**Suggested project additions:**

```
src/
├── ai/
│   ├── companyStory.ts
│   ├── companyAssistant.ts
│   ├── retrieval.ts
│   ├── prompts.ts
│   └── evidenceFormatter.ts
│
├── intelligence/
│   ├── financialAnalysis.ts
│   ├── anomalyDetection.ts
│   ├── trendAnalysis.ts
│   └── companyEvents.ts
│
└── components/
    ├── AIChat.tsx
    ├── AIInsightCard.tsx
    ├── CompanyStory.tsx
    └── EvidencePanel.tsx

api/
└── chat.ts
```

The `/api/chat` endpoint will communicate with the LLM provider. Keep the API key in server-side environment variables, never inside React frontend code.

# **7. What should we actually implement within three hours?**

Let's prioritize instead of trying to build every AI feature.

|   Feature   |   Priority   |
| --- | --- |
|   Data normalization and validation   |   Essential   |
|   Duplicate and revision handling   |   Essential   |
|   Financial charts and calculations   |   Essential   |
|   Company timeline   |   Essential   |
|   Rule-based anomaly detection   |   Essential   |
|   LLM-generated company story   |   Essential   |
|   RAG-based company chat   |   Essential   |
|   Statistical outlier analysis   |   If time permits   |
|   Vector database   |   Not needed yet   |
|   Model fine-tuning   |   Not needed   |
|   Multi-agent architecture   |   Not needed   |

I would rather have one reliable LLM assistant with evidence-backed answers than five impressive-looking AI agents that produce unreliable information.

# **8. One final architectural decision**

We should decide how much autonomy the AI has.

**How should the company assistant operate?**

[x]

**Evidence-grounded AI (recommended)**

Answers using company records and calculated results. Admits when evidence is insufficient.

[ ]

**AI analyst**

Can also provide clearly labelled interpretations and potential business explanations, without presenting guesses as facts.

**Preferred LLM provider**

[x]

Groq API – recommended for our first version

[ ]

OpenAI API

[ ]

Provider-independent architecture

Confirm AI architecture

**My final vision:** FileStory should not just show what a company filed. It should understand the company's records, reconstruct its journey, identify unusual developments, explain the financial changes and answer questions with evidence.

That is a much stronger AI engineering project, and it gives you meaningful things to demonstrate in the live interview.

* * *

**You:**

and frontend lets show the animation of increase and dcrease of financed ad so many things 
and lets use groq for this

* * *

**ChatGPT:**



* * *

**You:**

common lets use prompts to build now using copoilet

* * *

**ChatGPT:**



* * *

**You:**

give me the first prompt of the what files for frontend and backend to be build

* * *

**ChatGPT:**



* * *

**You:**

we must give brief what does the app does do in prompt and also include fillings.json file

* * *

**ChatGPT:**

Exactly. Copilot should understand **what FileStory does, who it is for, what features it provides, and which actual data it must process** before creating the files.

Here is the revised first prompt. It includes the complete original `filings.json` dataset, not invented sample data.

## **Prompt 1 — Build FileStory's complete frontend and backend structure**

Paste the following into **GitHub Copilot → Agent Mode**.

Writing

# PROJECT: FILESTORY — AI-POWERED COMPANY INTELLIGENCE PLATFORM

Act as a senior full-stack developer, AI engineer, software architect, and premium UI/UX designer.

We are building FileStory as a take-home assignment for FileSure.

## 1. What does this application do?

FileStory is an AI-powered company intelligence and storytelling platform.

Normally, company filing records are stored as structured documents and JSON data. It can be difficult for someone to understand a company's complete history by reading individual filings.

FileStory solves this problem by transforming raw company filing records into an interactive, visual and understandable company story.

A user should be able to open the application and understand:

* When the company was established.
* Who its directors and shareholders are, where the records provide this information.
* How its revenue and profit/loss changed over the years.
* Important financial and corporate events.
* When shares were allotted or loans were registered and repaid.
* Which financial years have missing records.
* Whether filings contain duplicates, revisions or inconsistent information.
* What unusual financial changes occurred.
* What the available records can and cannot tell us about the company.

The platform should also have an AI assistant that understands the supplied company's filing data.

Users should be able to ask questions such as:

* Tell me the complete story of this company.
* How has the company's revenue changed?
* Why did revenue decrease in FY 2023-24?
* When did the company become profitable?
* What happened to the company's directors?
* Are there any inconsistencies in the filings?
* Which financial year has the highest revenue?
* Explain the company's financial performance in simple language.

The AI must answer using the supplied records, show relevant filing IDs as evidence and clearly state when the records do not provide an answer.

**The objective is not simply to display JSON data. The objective is to turn company filings into an interactive company intelligence experience.**

## 2. Actual project dataset

The assignment provides the following original JSON dataset.

Create a file named `filings.json` and preserve this data exactly.

Create copies at:

* `frontend/public/data/filings.json`
* `backend/data/filings.json`

Do not modify the original records. Data cleaning and normalization must happen separately in the backend.

### Original filings.json

```json
{
  "note": "This company and every figure are made up.",
  "company": "Tarangini Packaging Private Limited",
  "filings": [
    {
      "id": "S1001",
      "form": "Incorporation",
      "filed": "2016-07-11",
      "financial_year": null,
      "directors": ["Meera Joshi", "Arvind Rao"],
      "capital_inr": 100000
    },
    {
      "id": "S1014",
      "form": "Accounts",
      "filed": "2017-10-28",
      "financial_year": "2016-17",
      "unit": "rupees",
      "revenue": 1840000,
      "profit": -310000
    },
    {
      "id": "S1015",
      "form": "Annual return",
      "filed": "2017-11-26",
      "financial_year": "2016-17",
      "shareholders": 2
    },
    {
      "id": "S1042",
      "form": "Accounts",
      "filed": "2018-10-30",
      "financial_year": "2017-18",
      "unit": "lakhs",
      "revenue": 96.4,
      "profit": 4.1
    },
    {
      "id": "S1043",
      "form": "Annual return",
      "filed": "2018-11-29",
      "financial_year": "2017-18",
      "shareholders": 2
    },
    {
      "id": "S1077",
      "form": "Share allotment",
      "filed": "2019-02-15",
      "financial_year": null,
      "shares": 15000,
      "raised_inr": 4500000
    },
    {
      "id": "S1081",
      "form": "Accounts",
      "filed": "29/10/2019",
      "financial_year": "2018-19",
      "unit": "lakhs",
      "revenue": 214.7,
      "profit": 18.2
    },
    {
      "id": "S1081",
      "form": "Accounts",
      "filed": "2019-10-29",
      "financial_year": "2018-19",
      "unit": "lakhs",
      "revenue": 214.7,
      "profit": 18.2
    },
    {
      "id": "S1102",
      "form": "Loan registered",
      "filed": "2020-01-20",
      "financial_year": null,
      "lender": "Sample Bank",
      "amount_inr": 12000000
    },
    {
      "id": "S1129",
      "form": "Accounts",
      "filed": "2021-01-12",
      "financial_year": "2019-20",
      "unit": "lakhs",
      "revenue": 198.3,
      "profit": -22.6
    },
    {
      "id": "S1130",
      "form": "Director left",
      "filed": "2020-12-02",
      "financial_year": null,
      "name": "Arvind Rao"
    },
    {
      "id": "S1131",
      "form": "Director joined",
      "filed": "2020-12-02",
      "financial_year": null,
      "name": "Farah Khan"
    },
    {
      "id": "S1166",
      "form": "Accounts",
      "filed": "2022-10-27",
      "financial_year": "2021-22",
      "unit": "lakhs",
      "revenue": 402.9,
      "profit": 31.5
    },
    {
      "id": "S1171",
      "form": "Accounts",
      "filed": "2022-12-15",
      "financial_year": "2021-22",
      "unit": "lakhs",
      "revenue": 412.9,
      "profit": 29.8,
      "note": "Revised"
    },
    {
      "id": "S1190",
      "form": "Loan repaid",
      "filed": "2019-06-30",
      "financial_year": null,
      "lender": "Sample Bank",
      "amount_inr": 12000000
    },
    {
      "id": "S1204",
      "form": "Accounts",
      "filed": "2023-10-29",
      "financial_year": "2022-23",
      "unit": "crores",
      "revenue": 6.38,
      "profit": 0.54
    },
    {
      "id": "S1205",
      "form": "Annual return",
      "filed": "2023-11-28",
      "financial_year": "2022-23",
      "shareholders": 5
    },
    {
      "id": "S1239",
      "form": "Accounts",
      "filed": "2024-10-30",
      "financial_year": "2023-24",
      "unit": "lakhs",
      "revenue": 8.91,
      "profit": 0.77
    },
    {
      "id": "S1266",
      "form": "Accounts",
      "filed": "2025-10-30",
      "financial_year": "2024-25",
      "unit": "lakhs",
      "revenue": 1124.6,
      "profit": 102.3
    }
  ]
}
```

## 3. Technology stack

### Frontend

* React
* TypeScript
* Vite
* Tailwind CSS
* Recharts
* Framer Motion / motion
* React CountUp
* Lucide React
* React Router

### Backend

* Python
* FastAPI
* Pydantic
* Groq API for AI responses

### Deployment

* GitHub for source control.
* Vercel for deployment.

Use a separate backend deployment if needed. Keep the Groq API key exclusively on the server.

## 4. Frontend architecture

Create the following folder structure:

```text
frontend/
├── public/
│   └── data/
│       └── filings.json
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Navbar.tsx
│   │   │   ├── Sidebar.tsx
│   │   │   └── Footer.tsx
│   │   ├── dashboard/
│   │   │   ├── CompanyHeader.tsx
│   │   │   ├── StatCard.tsx
│   │   │   ├── CompanyOverview.tsx
│   │   │   ├── FinancialSummary.tsx
│   │   │   └── RecentEvents.tsx
│   │   ├── financials/
│   │   │   ├── RevenueChart.tsx
│   │   │   ├── ProfitChart.tsx
│   │   │   ├── FinancialComparison.tsx
│   │   │   ├── FinancialMetrics.tsx
│   │   │   └── YearSelector.tsx
│   │   ├── timeline/
│   │   │   ├── CompanyTimeline.tsx
│   │   │   └── TimelineEvent.tsx
│   │   ├── anomalies/
│   │   │   ├── AnomalyCard.tsx
│   │   │   └── AnomalyList.tsx
│   │   ├── filings/
│   │   │   ├── FilingTable.tsx
│   │   │   ├── FilingDetails.tsx
│   │   │   └── FilingFilters.tsx
│   │   ├── ai/
│   │   │   ├── AIChat.tsx
│   │   │   ├── ChatMessage.tsx
│   │   │   └── EvidencePanel.tsx
│   │   └── common/
│   │       ├── Loading.tsx
│   │       └── ErrorMessage.tsx
│   ├── pages/
│   │   ├── Overview.tsx
│   │   ├── Financials.tsx
│   │   ├── Timeline.tsx
│   │   ├── DataQuality.tsx
│   │   ├── Filings.tsx
│   │   ├── AIAnalyst.tsx
│   │   └── Methodology.tsx
│   ├── services/
│   │   ├── api.ts
│   │   ├── companyService.ts
│   │   └── aiService.ts
│   ├── hooks/
│   ├── types/
│   ├── utils/
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── package.json
└── tsconfig.json
```

## 5. Backend architecture

Create:

```text
backend/
├── app/
│   ├── main.py
│   ├── api/
│   │   └── routes/
│   │       ├── company.py
│   │       ├── financials.py
│   │       ├── timeline.py
│   │       ├── anomalies.py
│   │       └── chat.py
│   ├── core/
│   │   ├── config.py
│   │   └── security.py
│   ├── models/
│   │   ├── filing.py
│   │   ├── company.py
│   │   ├── financial.py
│   │   └── chat.py
│   ├── services/
│   │   ├── data_loader.py
│   │   ├── data_normalizer.py
│   │   ├── duplicate_detector.py
│   │   ├── revision_handler.py
│   │   ├── financial_analyzer.py
│   │   ├── anomaly_detector.py
│   │   ├── timeline_builder.py
│   │   ├── retrieval_service.py
│   │   └── groq_service.py
│   ├── prompts/
│   │   ├── company_story_prompt.py
│   │   └── company_assistant_prompt.py
│   └── utils/
│       ├── currency.py
│       ├── date_parser.py
│       └── evidence_formatter.py
├── data/
│   └── filings.json
├── tests/
├── requirements.txt
├── .env.example
└── README.md
```

## 6. Important application functionality

### Overview dashboard

* Company name and introduction.
* Financial summary cards.
* Animated revenue and profit counters.
* Key milestones.
* AI-generated company overview.

### Financial analysis

* Revenue trend chart.
* Profit and loss chart.
* Year-by-year financial comparisons.
* Revenue growth percentage.
* Profit margin.
* Clear missing-year representation.

### Company timeline

* Incorporation.
* Director changes.
* Share allotment.
* Loan events.
* Annual returns.
* Financial filings.

### Data quality and anomalies

* Duplicate records.
* Revised accounts.
* Missing financial years.
* Unusual financial movements.
* Chronological inconsistencies.
* Explain how each issue was handled.

### Filing explorer

* Search and filter records.
* View original filing IDs.
* Show filing dates and financial years.
* View filing details.

### AI assistant

* Generate a company story.
* Answer company-specific questions.
* Explain financial trends.
* Explain anomalies.
* Reference actual filing IDs in answers.

## 7. Data processing rules

The backend must preserve original JSON records and create a separate normalized dataset.

Handle the following carefully:

1. Convert financial values into INR lakh for analysis.
2. Normalize dates to ISO format.
3. Detect the duplicate S1081 record. Do not double-count it.
4. Identify S1171 as revised FY 2021-22 accounts. Use the revised values as the primary figures while retaining the original filing in the audit history.
5. FY 2020-21 has no accounts filing. Display it as missing, not zero.
6. Flag the unusual revenue movement in FY 2023-24 without inventing a cause.
7. Flag that the loan repayment filing S1190 predates the loan registration filing S1102. Do not assume the underlying transaction is invalid.
8. Do not invent company details that are absent from the JSON.
9. Make it clear that the company and all financial figures are fictional.

## 8. AI architecture

Use deterministic Python code for calculations, normalization, duplicate detection and anomaly detection.

Use Groq for natural-language explanations, company storytelling and question answering.

The AI should receive relevant structured company data and filing evidence through a retrieval service.

It must:

* Answer only from the supplied dataset.
* Reference filing IDs.
* Distinguish reported facts from interpretations.
* Never invent missing financial information.
* Clearly acknowledge uncertainty.

## 9. Design and animations

Create a premium financial intelligence interface.

Visual direction:

* Deep navy and white.
* Blue accent colors.
* Professional typography.
* Modern cards and clean layouts.
* Responsive desktop and mobile views.
* Subtle shadows and borders.

Animations:

* Count-up financial figures.
* Revenue chart entrance and transitions.
* Animated profit/loss visualization.
* Animated year comparisons.
* Timeline reveal animations.
* Smooth navigation transitions.
* Subtle anomaly highlights.
* AI typing indicator.

Respect reduced-motion accessibility settings.

## 10. First implementation task

For now, ONLY establish the project foundation.

1. Inspect the workspace.
2. Create frontend and backend folders.
3. Create the complete folder structure.
4. Add the exact supplied `filings.json` to both required locations.
5. Create frontend and backend configuration files.
6. Create placeholder components, pages and API route modules.
7. Configure frontend routing.
8. Configure the FastAPI application.
9. Configure frontend-to-backend API communication.
10. Create `.env.example` with placeholder variables only.
11. Create a root README with setup instructions.
12. Check that the JSON is valid and both copies match.
13. Run basic frontend and backend checks.

Do not implement all the business logic yet.

Do not create fake financial records or replace the supplied JSON.

Do not expose API keys in frontend files.

After completing this step, explain:

* The architecture.
* The purpose of each important file.
* How frontend and backend communicate.
* How to start both applications.
* What remains to be implemented.

Wait for approval before proceeding to the data-processing engine.

**My recommendation:** Use this as the first Copilot prompt. It gives Copilot the product vision, the actual dataset, the frontend structure and the backend structure in one place.

One important thing: make sure Copilot creates both copies of the JSON exactly as supplied. We don't want it silently cleaning or changing the original evidence.

* * *

**You:**

Ran terminal command: Get-ChildItem -Force | Select-Object Mode,Name,Length

Find files matching **/*

The workspace contains only the provided filings.json; I’ll preserve it and scaffold around it, then run lightweight configuration checks without implementing business logic.

Read 
Completed with input: {
  "path": "D:\\FileSure\\filings.json"
}

Ran terminal command: Get-Command node,npm,python,py -ErrorAction SilentlyContinue | Select-Object Name,Source; Get-ChildItem -Force -Directory | Select-Object Name

Stop Terminal Session
Completed with input: {
  "shellId": "1"
}

The supplied filing sample is present, so I’ll copy it unchanged into the frontend and backend data locations. The backend will expose health plus explicit 501 placeholder routes; no normalization, analysis, or AI behavior will be added yet.

Ran terminal command: $dirs = @('frontend\public\data','frontend\src\assets','frontend\src\components\layout','frontend\src\components\dashboard','frontend\src\components\financials','frontend\src\components\timeline','frontend\src\components\anomalies','frontend\src\components\filings','frontend\src\components\ai','frontend\src\components\common','frontend\src\pages','frontend\src\services','frontend\src\hooks','frontend\src\types','frontend\src\utils','backend\app\api\routes','backend\app\core','backend\app\models','backend\app\services','backend\app\prompts','backend\app\utils','backend\data','backend\tests'); foreach ($dir in $dirs) { New-Item -ItemType Directory -Path $dir -Force | Out-Null }; Copy-Item -LiteralPath 'filings.json' -Destination 'frontend\public\data\filings.json'; Copy-Item -LiteralPath 'filings.json' -Destination 'backend\data\filings.json'; Get-ChildItem -Directory -Recurse | Select-Object -ExpandProperty FullName

Edit , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , 

Edit , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , 

Ran terminal command: node --version; npm --version

Ran terminal command: py --version; py -c "import fastapi, pydantic_settings, pytest; print('backend dependencies available')"
Tool execution failed with exit code 1

Ran terminal command: $source = (Get-FileHash 'filings.json' -Algorithm SHA256).Hash; $frontend = (Get-FileHash 'frontend\public\data\filings.json' -Algorithm SHA256).Hash; $backend = (Get-FileHash 'backend\data\filings.json' -Algorithm SHA256).Hash; [PSCustomObject]@{Source=$source; FrontendCopy=$frontend; BackendCopy=$backend} | Format-List; Get-ChildItem frontend\src -Recurse -File | Measure-Object | Select-Object Count; Get-ChildItem backend\app -Recurse -File | Measure-Object | Select-Object Count

Both copies of the provided JSON match the source checksum. Node is available; backend dependencies aren’t installed yet, so I’ll install the declared frontend/backend dependencies, then run the build and API smoke tests.

Ran terminal command: Set-Location frontend; npm install

Ran terminal command: py -m venv backend\.venv; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }; backend\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt

Ran terminal command: Set-Location frontend; npm run build

Ran terminal command: Set-Location backend; .\.venv\Scripts\python.exe -m pytest

Ran terminal command: Set-Location frontend; npm audit --json
Tool execution failed with exit code 1

The initial frontend build and API smoke tests pass. The dependency audit found an upstream high-severity issue in React Router 6, so I’m upgrading the router to its patched major version and adjusting the documented Node minimum before re-running checks.

Edit , 

Ran terminal command: Set-Location frontend; npm install

Ran terminal command: Set-Location frontend; npm run build; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }; npm audit --audit-level=moderate

Ran terminal command: Set-Location backend; .\.venv\Scripts\python.exe -m pytest

Ran terminal command: $paths = @('frontend\public\data\filings.json','backend\data\filings.json'); foreach ($path in $paths) { $json = Get-Content -Raw -LiteralPath $path | ConvertFrom-Json; Write-Output "$path : $($json.filings.Count) filings" }; Get-ChildItem -Force | Select-Object Mode,Name;

Ran terminal command: Get-ChildItem frontend\src -Directory -Recurse | Select-Object -ExpandProperty FullName; Get-ChildItem backend\app -Directory -Recurse | Select-Object -ExpandProperty FullName

The router upgrade cleared the audit (0 vulnerabilities), and the frontend build succeeds. Backend checks pass too; I’m replacing one upstream-deprecated test client usage and tightening local environment-file ignores, then I’ll do a final clean check.

Edit , , , 

Ran terminal command: Set-Location backend; .\.venv\Scripts\python.exe -m pytest

Ran terminal command: $source = (Get-FileHash 'filings.json' -Algorithm SHA256).Hash; $frontend = (Get-FileHash 'frontend\public\data\filings.json' -Algorithm SHA256).Hash; $backend = (Get-FileHash 'backend\data\filings.json' -Algorithm SHA256).Hash; if ($source -ne $frontend -or $source -ne $backend) { throw 'Filing data copy checksum mismatch' }; Write-Output 'Both sample data copies match the original.'; Get-ChildItem frontend\src\components -Directory | Select-Object -ExpandProperty Name; Get-ChildItem backend\app\services -File | Select-Object -ExpandProperty Name

Ran terminal command: Set-Location frontend; npm audit --audit-level=moderate

## FileStory scaffold ready

Created the independent React/Vite frontend and FastAPI backend, with routed page shells, grouped placeholder components, API configuration, environment examples, tests, and run instructions in README.md.

- **Frontend:** React + TypeScript, Tailwind, React Router, and the requested visualization, animation, counter, and icon dependencies. API access is configured through frontend/.env.example.
- **Backend:** FastAPI app, CORS/configuration, health check, and /api route placeholders. Feature routes return explicit 501 responses until business logic is approved. See backend/app/main.py and backend/.env.example.
- **Structure:** UI areas are separated under frontend/src/components/; pages, services, hooks, types, and utilities have dedicated folders. Backend API routes, models, services, prompts, and utilities are similarly separated.
- **Data:** The supplied filings JSON was copied unchanged to both app data locations; both copies match the original checksum. No company data was fabricated.
- **Business logic:** Not implemented. Normalization, financial analysis, anomaly detection, timeline generation, and Groq integration remain placeholders pending your approval.

**Checks:** Frontend production build passed; backend smoke tests passed (**2 passed, 4 intentionally skipped**); npm audit reports **0 vulnerabilities**. The skipped tests are placeholders for the unapproved business logic.

Read 
Completed with input: {
  "path": "C:\\Users\\DELL\\AppData\\Roaming\\Code\\agentSessionData\\9f46bb18-babe-4fdf-bc1e-2d17cc3decd1\\attachments\\0daf8e8c-24a0-4152-bed1-9e41ef33a726\\Pasted text #1.txt"
}

Read 
Completed with input: {
  "path": "D:\\FileSure\\README.md"
}

Read 
Completed with input: {
  "path": "D:\\FileSure\\frontend\\src\\pages\\Overview.tsx"
}

Read 
Completed with input: {
  "path": "D:\\FileSure\\frontend\\src\\components\\layout\\Footer.tsx"
}

Read 
Completed with input: {
  "path": "D:\\FileSure\\frontend\\src\\App.tsx"
}

Read 
Completed with input: {
  "path": "D:\\FileSure\\backend\\app\\main.py"
}

Edit , 

Ran terminal command: Set-Location frontend; npm run build

Ran terminal command: $source = (Get-FileHash 'filings.json' -Algorithm SHA256).Hash; $frontend = (Get-FileHash 'frontend\public\data\filings.json' -Algorithm SHA256).Hash; $backend = (Get-FileHash 'backend\data\filings.json' -Algorithm SHA256).Hash; if ($source -ne $frontend -or $source -ne $backend) { throw 'Filing data copy checksum mismatch' }; Get-Content -Raw filings.json | ConvertFrom-Json | Out-Null; Get-Content -Raw frontend\public\data\filings.json | ConvertFrom-Json | Out-Null; Get-Content -Raw backend\data\filings.json | ConvertFrom-Json | Out-Null; Write-Output 'Original and both copies parse as JSON and match by SHA-256.'

Ran terminal command: Set-Location backend; .\.venv\Scripts\python.exe -m pytest

I treated the attachment as the current foundation requirements and checked the existing scaffold against them. The frontend and backend structure, route shells, environment examples, and setup documentation were already in place. I added an explicit notice that the supplied company and figures are fictional to the Overview page and README.md.

**Architecture:** The React app uses React Router for page navigation and a shared API service configured by VITE_API_BASE_URL. The FastAPI app registers feature routes under /api, configures CORS for the frontend, and exposes /health. Feature endpoints remain explicit placeholders; no data-processing or AI business logic has been added.

**Setup:** Follow the frontend and backend commands in README.md. API configuration examples are in frontend/.env.example and backend/.env.example; no real API key is included.

**Validation:** The original JSON and both copies parse successfully and match by SHA-256. The frontend production build passed. Backend smoke tests passed (**2 passed; 4 business-logic placeholders skipped**).

The normalization engine, financial calculations, duplicate and revision handling, anomaly detection, timeline generation, and Groq integration remain for after your approval.
Show more

* * *

**ChatGPT:**

Excellent! 🎉 Copilot has completed the first phase of FileStory's development.

From its report, the foundation is ready, and importantly, the original `filings.json` is preserved.

## **Current project status**

**Phase 1 — Project foundation**

Completed

**React frontend**

Created and build passed

**FastAPI backend**

Created and tests passed

**JSON dataset**

Both copies match original

**Dependency audit**

0 vulnerabilities reported

## **What we build next**

The most important part is the **Data Intelligence Engine**. Before designing charts, we need to correctly understand and process the 19 filings.

### **Phase 2 — Data processing and financial intelligence**

We'll ask Copilot to implement:

1. JSON validation and data loading.
2. Financial unit normalization into INR lakh.
3. Date normalization.
4. Duplicate filing detection.
5. Revised filing handling.
6. Missing financial year detection.
7. Revenue and profit calculations.
8. Financial anomaly detection.
9. Company event timeline generation.

## **Prompt 2 — Build the Data Intelligence Engine**

Paste this into Copilot Agent Mode:

Writing

We are now implementing Phase 2 of FileStory: the Data Intelligence Engine.

First inspect the existing project structure and the actual original filings.json.

Do not recreate the project or change the frontend architecture.

### Objective

Build a reliable backend processing pipeline that transforms the original company filing records into structured, normalized and analysis-ready company data.

### Implement these backend services

1. `data_loader.py`
    * Load the original JSON.
    * Validate the structure.
    * Preserve all original filing records.
2. `data_normalizer.py`
    * Normalize filing dates to YYYY-MM-DD.
    * Convert financial values into INR lakh.
    * Preserve original values and units alongside normalized values.
3. `duplicate_detector.py`
    * Detect duplicate filing records.
    * Identify the duplicate S1081 records.
    * Avoid double-counting duplicate financial information.
    * Preserve both original records for audit purposes.
4. `revision_handler.py`
    * Identify revised filings.
    * Use S1171 as the primary FY 2021-22 financial record.
    * Retain S1166 as the original filing in revision history.
5. `financial_analyzer.py`
    * Calculate annual revenue and profit.
    * Calculate year-on-year revenue changes.
    * Calculate profit margins.
    * Identify profitable and loss-making years.
    * Preserve missing financial years as null or explicitly missing.
6. `anomaly_detector.py`
    * Detect unusually large revenue movements.
    * Detect unusual profit changes.
    * Identify missing financial years.
    * Identify duplicate filings.
    * Identify chronology inconsistencies between related loan events.
    * Include an explanation and relevant filing IDs for each finding.
    * Do not invent causes or claim that a flagged record is invalid.
7. `timeline_builder.py`
    * Build a chronological timeline from all filing events.
    * Include incorporation, directors, share allotment, loan events, annual returns and accounts.
    * Reference the original filing IDs.

### Required data handling

Use these expected normalized financial values to validate the results:

| Financial year | Revenue (₹ lakh) | Profit (₹ lakh) |  
| FY 2016-17 | 18.4 | -3.1 |  
| FY 2017-18 | 96.4 | 4.1 |  
| FY 2018-19 | 214.7 | 18.2 |  
| FY 2019-20 | 198.3 | -22.6 |  
| FY 2020-21 | Missing | Missing |  
| FY 2021-22 | 412.9 | 29.8 |  
| FY 2022-23 | 638 | 54 |  
| FY 2023-24 | 8.91 | 0.77 |  
| FY 2024-25 | 1124.6 | 102.3 |

Important:

* One crore = 100 lakh.
* One lakh = 100,000 rupees.
* One rupee = 0.00001 lakh.

### API endpoints

Implement:

* GET `/api/company`
* GET `/api/financials`
* GET `/api/timeline`
* GET `/api/anomalies`
* GET `/api/filings`

Return structured JSON responses with appropriate Pydantic models.

### Testing

Create meaningful tests for:

* Financial unit conversions.
* Date normalization.
* Duplicate detection.
* Revised filings.
* Financial calculations.
* Missing years.
* Anomaly detection.
* Timeline generation.

Test using the actual supplied dataset.

### Rules

* Never modify the original JSON.
* Never fabricate records.
* Never treat missing financial data as zero.
* Never double-count duplicates.
* Never discard revision history.
* Keep calculations deterministic.
* Include filing IDs as evidence.
* Keep services modular and maintainable.

Run all tests and report the results.

Do not implement Groq or frontend visualizations in this phase.

**After Copilot finishes, send me its implementation summary and test results.** We'll verify the financial calculations before connecting them to the animated dashboard.

* * *

**You:**

shall we use any ml model or any ai farmenwork

* * *

**ChatGPT:**

Yes! I think we should use an **AI framework and an LLM**, but we should be selective about where we use them. FileStory should demonstrate genuine AI engineering, not just a dashboard with a chatbot added to it.

My recommendation is a hybrid architecture:

* **Python analytics** for accurate financial calculations.
* **Machine learning** for identifying unusual financial patterns.
* **LangChain or LangGraph** for orchestrating the AI assistant.
* **Groq** for fast LLM inference.
* **RAG** for answering questions using actual company filings.

## **1. Recommended AI/ML stack**

![Cognee - Open-Source Agent Memory Platform](https://images.openai.com/static-rsc-4/wL63mMHjP9A4nG7QHBfJUeUo29Z8_5vwHzEJEymfNWI92wcSfSDSK3DN1KAjBF_KzENTQBuV3lOp_Bv2N5i2LyVyNRI9nROlb71BDgT896s6U_MgivtiGv0HgtO85XYEOz2GSWE5NlbnVCiV7-B4wYrSpb_REXAGSUVIU9MrWjU?purpose=inline)

**1.** **LangGraph**

My recommendation

Agent orchestration framework

Build a company research agent with controlled steps: understand the question, retrieve filings, call financial tools, and generate an evidence-backed answer.

It supports workflows combining deterministic code and LLM-driven decisions.

Docs by LangChain: +1

[LangGraph documentation](https://docs.langchain.com/oss/python/langgraph/overview?utm_source=chatgpt.com)

![Groq Logo PNG Vector (SVG) Free Download](https://images.openai.com/static-rsc-4/ND1wZkyZdFsuarQh4Z3dGpd8xs_6mdwfcInEsXmiOp8ILnOd5T9NxP-5WMyoMO1c5IP-VL-D1rzFjBIpOPaeAb5Xp3d-TdF7ZokRmGDWTeeDfp1TzZh20Hbr4MPpvVjfVlmfnwdKjTOmwcVOV6ELwjx7wriYTmtPQXnAuqp4Uvs?purpose=inline)

**2.** **Groq**

LLM inference provider

Use Groq to power the company storyteller, financial explanations and conversational assistant. Structured outputs can help return predictable JSON responses.

GroqDocs

[Groq API documentation](https://console.groq.com/docs?utm_source=chatgpt.com)

![Upsurge | Sovereign Agentic Infrastructure](https://images.openai.com/static-rsc-4/aLIlKpJiXKJl6y-cJpfmvEqD35lbjmlL5Ns-gvZ2aSkAsHQSX39cfCm1QJ4aj5WYA36Ci_eYlGv7Ohjzeo-hsPl_cbe_saFAhv851oGz_leTTu7CjeEsJnmzG4DC0uiJ_FmjYcU5_mUhE1sRSG_k0fgsvMywESiZF1q_i2JMWCE?purpose=inline)

**3.** **LangChain**

Retrieval and model integration

Use it for document retrieval, prompt templates and connecting the model to company data.

Docs by LangChain+1

[LangChain documentation](https://docs.langchain.com/oss/python/langchain/overview?utm_source=chatgpt.com)

![scikit-learn - AI Tool Review | LinkGo](https://images.openai.com/static-rsc-4/zs_SbLJaSIOC-bImzPv1ZTzcHJBXAjelGa1nBp27ZY_wiwGSwHTwyWrAIFF6aWRHHMIts9s0xBs9t9jyO6P1f-Pkl_Ea9WdoKiCAhd7d7ZE7bWk73Kk2_9yv3pKz_cmBZRwAa7No2D17YLzDRqrxN48id4vwJvs1ZYztBoJJizA?purpose=inline)

**4.** **Scikit-learn**

Machine learning

Use it for exploratory anomaly detection and statistical pattern analysis, not for inventing financial facts.

[Scikit-learn documentation](https://scikit-learn.org/stable/?utm_source=chatgpt.com)

## **2. What AI features can we build?**

|   Feature   |   Technology   |
| --- | --- |
|   Company Storyteller   |   Groq + LangGraph   |
|   Ask the Company   |   RAG + Groq   |
|   Financial Analyst   |   Python + Groq   |
|   Filing Auditor   |   Python rules + AI explanations   |
|   Anomaly detection   |   Statistical methods + Scikit-learn   |
|   Evidence-based answers   |   Retrieval + filing IDs   |

## **3. Should we train our own ML model?**

Not initially.

This dataset has only 19 filing records, which is far too small to train a reliable company financial anomaly prediction model.

Instead:

* Use deterministic rules to identify known data issues.
* Use statistical methods to flag unusual financial movements.
* Add ML models later when we have enough historical company data.
* Never let an ML prediction replace the actual reported financial figures.

## **4. Proposed AI architecture**

**User asks a question**

Example: Why did revenue fall?

**LangGraph Agent**

Question understanding and routing

**RAG retrieval**

Find relevant filings

**Python tools**

Calculate financial changes

**Groq LLM**

Generate an evidence-grounded explanation

**Final answer + filing references**

## **5. My final technology decision**

I recommend we adopt:

* LangGraph — agent workflow.
* Groq — LLM.
* LangChain — retrieval and integrations where useful.
* Scikit-learn — optional ML experiments.
* FastAPI — backend.
* React — frontend.

One more thing: we don't need a vector database for just 19 structured records. Start with metadata-based retrieval and structured queries. Add embeddings and a vector store if the dataset grows.

Docs by LangChain+1

**Let's build this as an actual agentic AI application, not just a chatbot.** That gives you a stronger architecture to explain in the FileSure video and demonstrate during the next-round live changes.

If you want, I can:

* Plan AI integration steps
* Design hybrid AI architecture
* Evaluate AI for anomaly detection