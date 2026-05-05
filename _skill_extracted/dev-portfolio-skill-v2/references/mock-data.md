# Mock Data — Schemas & Example Content

All data lives in the component file (for artifact output) or in `/src/data/` (for multi-file output).
This separates content from UI so future API integration requires only swapping the data source.

---

## Projects Data

```js
export const projects = [
  {
    id: 1,
    title: "AI Email Automation Pipeline",
    slug: "ai-email-pipeline",
    category: "AI",                          // "AI" | "Full-Stack" | "Automation"
    tags: ["Python", "OpenAI API", "n8n", "Gmail API"],
    shortDescription: "Automated email triage system that classifies, prioritizes, and drafts responses for 200+ daily emails.",
    problem: "A small business owner was spending 3+ hours daily manually sorting and responding to client emails with no system for prioritization.",
    solution: "Built a pipeline that ingests emails via Gmail API, classifies them using GPT-4o with custom prompts, routes urgent items, and generates context-aware draft responses.",
    impact: "Reduced email management time by 78%. Handled 200+ emails/day with <2% misclassification rate.",
    techStack: ["Python", "OpenAI API", "Gmail API", "n8n", "PostgreSQL"],
    liveUrl: null,
    githubUrl: "https://github.com",
    thumbnail: null,                         // null = use gradient placeholder
    color: "#6c63ff",                        // accent color for card gradient
    featured: true,
  },
  {
    id: 2,
    title: "Real-Time Inventory Dashboard",
    slug: "inventory-dashboard",
    category: "Full-Stack",
    tags: ["React", "Node.js", "WebSockets", "Chart.js"],
    shortDescription: "Live inventory management system with real-time updates, anomaly alerts, and trend forecasting.",
    problem: "A warehouse team was using spreadsheets to track inventory, leading to stockouts and $40K in annual losses from missed orders.",
    solution: "Built a full-stack dashboard with real-time WebSocket updates, automated low-stock alerts, and a 30-day trend forecasting view.",
    impact: "Eliminated stockout incidents. Reduced manual tracking time by 90%. Paid for itself in 3 months.",
    techStack: ["React", "Node.js", "Express", "Socket.io", "PostgreSQL", "Chart.js"],
    liveUrl: "https://demo.example.com",
    githubUrl: "https://github.com",
    thumbnail: null,
    color: "#00d4ff",
    featured: true,
  },
  {
    id: 3,
    title: "Document Intelligence Extractor",
    slug: "doc-extractor",
    category: "Automation",
    tags: ["Python", "LangChain", "OCR", "FastAPI"],
    shortDescription: "Automated system that extracts structured data from unstructured PDF documents using LLMs and OCR.",
    problem: "A legal firm was manually extracting contract data — dates, parties, clauses — from hundreds of PDFs weekly.",
    solution: "Built an OCR + LLM pipeline that parses PDFs, identifies document type, and extracts structured fields with 94% accuracy.",
    impact: "Replaced 20 hours/week of manual data entry. Reduced extraction errors by 85%.",
    techStack: ["Python", "LangChain", "Tesseract OCR", "FastAPI", "React"],
    liveUrl: null,
    githubUrl: "https://github.com",
    thumbnail: null,
    color: "#ff6584",
    featured: true,
  },
  {
    id: 4,
    title: "Freelance Project Tracker",
    slug: "freelance-tracker",
    category: "Full-Stack",
    tags: ["Next.js", "Tailwind", "Supabase", "TypeScript"],
    shortDescription: "Full-stack app for freelancers to track projects, invoices, and client communication in one place.",
    problem: "Freelancers juggle multiple tools for tracking — spreadsheets for invoices, email for communication, calendar for deadlines.",
    solution: "Single-app solution with project boards, invoice generation, client portals, and deadline reminders.",
    impact: "Used by 50+ freelancers. Average user saves 4 hours/week on admin tasks.",
    techStack: ["Next.js", "TypeScript", "Tailwind CSS", "Supabase", "Stripe API"],
    liveUrl: "https://demo.example.com",
    githubUrl: "https://github.com",
    thumbnail: null,
    color: "#43e97b",
    featured: false,
  },
];
```

---

## Skills Data

```js
export const skills = {
  frontend: [
    { name: "React", level: 90, icon: "⚛️" },
    { name: "Next.js", level: 85, icon: "▲" },
    { name: "TypeScript", level: 80, icon: "🔷" },
    { name: "Tailwind CSS", level: 92, icon: "🎨" },
    { name: "Framer Motion", level: 75, icon: "✨" },
    { name: "JavaScript", level: 90, icon: "🟡" },
  ],
  backend: [
    { name: "Node.js", level: 70, icon: "🟢" },
    { name: "Python", level: 75, icon: "🐍" },
    { name: "REST APIs", level: 80, icon: "🔌" },
    { name: "PostgreSQL", level: 65, icon: "🐘" },
    { name: "FastAPI", level: 60, icon: "⚡" },
  ],
  ai: [
    { name: "OpenAI API", level: 85, icon: "🤖" },
    { name: "LangChain", level: 70, icon: "🔗" },
    { name: "n8n / Make", level: 80, icon: "🔄" },
    { name: "Prompt Engineering", level: 85, icon: "💬" },
    { name: "LLM Pipelines", level: 72, icon: "🧠" },
  ],
};
```

---

## Timeline / Experience Data

```js
export const experiences = [
  {
    id: 1,
    title: "AI Email Automation System",
    period: "Jan 2024 – Present",
    type: "Freelance Project",
    bullets: [
      "Designed and shipped a GPT-4o powered email triage pipeline handling 200+ messages/day",
      "Integrated Gmail API, n8n orchestration, and PostgreSQL for persistent classification logs",
      "Reduced client's daily email workload from 3 hours to under 30 minutes",
    ],
    tech: ["Python", "OpenAI API", "n8n", "Gmail API"],
  },
  {
    id: 2,
    title: "Full-Stack Inventory Dashboard",
    period: "Sep 2023 – Dec 2023",
    type: "Capstone Project",
    bullets: [
      "Built real-time inventory system with WebSocket updates and automated low-stock alerts",
      "Implemented 30-day trend forecasting using moving average algorithms",
      "Deployed on Railway with CI/CD pipeline via GitHub Actions",
    ],
    tech: ["React", "Node.js", "Socket.io", "PostgreSQL"],
  },
  {
    id: 3,
    title: "Document Intelligence Extractor",
    period: "Jun 2023 – Aug 2023",
    type: "Open Source",
    bullets: [
      "Built OCR + LLM pipeline for structured data extraction from legal PDFs",
      "Achieved 94% extraction accuracy across 12 document types",
      "Published FastAPI service consumed by 3 downstream integrations",
    ],
    tech: ["Python", "LangChain", "Tesseract", "FastAPI"],
  },
];
```

---

## Currently Learning Badges

```js
export const currentlyLearning = [
  "Rust",
  "Vector Databases",
  "RAG Pipelines",
  "System Design",
  "LLM Fine-tuning",
];
```

---

## Social Links

```js
export const socialLinks = [
  { name: "GitHub", url: "https://github.com", icon: "github" },
  { name: "LinkedIn", url: "https://linkedin.com", icon: "linkedin" },
  { name: "Twitter/X", url: "https://twitter.com", icon: "twitter" },
  { name: "Email", url: "mailto:hello@example.com", icon: "mail" },
];
```
