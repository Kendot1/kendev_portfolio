export interface KnowledgeChunk {
  topic: string;
  keywords: string[];
  content: string;
}

export const portfolioKnowledgeBase: KnowledgeChunk[] = [
  {
    topic: "identity",
    keywords: ["who", "about", "background", "yourself", "you", "name", "developer", "engineer", "ken"],
    content: `Kenneth Bitun is a full-stack developer and UI/UX designer.
He builds production systems that solve real business problems — not tutorial projects.
Currently a CS student with hands-on freelance experience shipping AI pipelines and full-stack applications.
Core focus: frontend engineering (React/Next.js) and AI systems (LLMs, ML ensembles, automation workflows).
Based in the Philippines, open to remote work globally.`,
  },
  {
    topic: "projects_overview",
    keywords: ["project", "work", "portfolio", "built", "made", "show", "what have"],
    content: `Kenneth's selected work includes:
1. Foodcast — AI-powered food price forecasting using machine learning and historical market data
2. Supremo Barber — appointment booking and management for customer, barber, and administrator experiences
3. Daddy Bons Kitchen — food ordering and scheduled reservation platform
4. Lucent — trading journal platform focused on trade organization, market context, and analytics
Existing project notes also cover an AI email pipeline, inventory dashboard, document intelligence extractor, and freelance project tracker.`,
  },
  {
    topic: "project_supremo_barber",
    keywords: ["supremo", "barber", "appointment", "booking", "scheduling", "barbershop"],
    content: `Supremo Barber:
An appointment booking and management system with customer, barber, and administrator experiences.
Project details, screenshots, outcomes, and final links are not published yet.
Current listed stack: React and Supabase.`,
  },
  {
    topic: "project_daddy_bons_kitchen",
    keywords: ["daddy", "bons", "kitchen", "food ordering", "reservation", "restaurant"],
    content: `Daddy Bons Kitchen:
A food ordering and scheduled reservation platform.
Project details, screenshots, stack, outcomes, and final links are not published yet.`,
  },
  {
    topic: "project_lucent",
    keywords: ["lucent", "trading", "journal", "market context", "analytics", "trade"],
    content: `Lucent:
A trading journal platform focused on trade organization, market context, and analytics.
Project details, screenshots, stack, outcomes, and final links are not published yet.`,
  },
  {
    topic: "project_foodcast",
    keywords: ["foodcast", "price", "prediction", "commodity", "forecast", "lstm", "lightgbm", "ml", "machine learning"],
    content: `FOODCAST — Commodity Price Intelligence:
Problem: Market vendors and consumers lack reliable commodity price forecasts, causing poor procurement decisions.
Solution: Hybrid ML ensemble (LSTM + LightGBM) for 30-day predictions. Full-stack Next.js dashboard with real-time visualization and AI-generated market reasoning.
Impact: 89% directional accuracy. Serves forecasts for 25+ commodities with automated daily updates.
Stack: Python, LSTM, LightGBM, Next.js, TypeScript, Supabase, Tailwind CSS.
Type: Thesis project (2025 – Present).`,
  },
  {
    topic: "project_email_pipeline",
    keywords: ["email", "pipeline", "automation", "gmail", "gpt", "triage", "classify", "n8n"],
    content: `AI Email Automation Pipeline:
Problem: A client spent 3+ hours/day manually sorting 200+ emails with no prioritization system.
Solution: Pipeline using Gmail API for ingestion, GPT-4o for classification and response drafting, n8n for orchestration, PostgreSQL for logging.
Impact: Reduced email workload by 78%. Handles 200+ emails/day with <2% misclassification rate.
Stack: Python, OpenAI API, Gmail API, n8n, PostgreSQL.
Type: Freelance client project (Jan 2024 – Present).`,
  },
  {
    topic: "project_inventory",
    keywords: ["inventory", "dashboard", "warehouse", "realtime", "real-time", "websocket", "socket"],
    content: `Real-Time Inventory Dashboard:
Problem: A warehouse team used spreadsheets, leading to $40K/year in losses from stockouts.
Solution: Full-stack dashboard with WebSocket live updates, automated low-stock alerts, and 30-day trend forecasting.
Impact: Eliminated stockout incidents. Reduced manual tracking by 90%. Paid for itself in 3 months.
Stack: React, Node.js, Express, Socket.io, PostgreSQL, Chart.js.
Type: Capstone project.`,
  },
  {
    topic: "project_doc_extractor",
    keywords: ["document", "pdf", "ocr", "extractor", "legal", "langchain", "extract", "parse"],
    content: `Document Intelligence Extractor:
Problem: A legal firm manually extracted contract data from hundreds of PDFs weekly — 20 hrs/week of work.
Solution: OCR + LLM pipeline identifying document type and extracting structured fields with 94% accuracy.
Impact: Replaced 20 hrs/week of manual work. Reduced extraction errors by 85%.
Stack: Python, LangChain, Tesseract OCR, FastAPI, React.
Type: Open source.`,
  },
  {
    topic: "skills_frontend",
    keywords: ["frontend", "react", "nextjs", "tailwind", "css", "ui", "typescript", "javascript", "framer"],
    content: `Frontend skills (production level):
React, Next.js, TypeScript, Tailwind CSS, JavaScript ES2024, Framer Motion, Three.js.
Frontend is Kenneth's strongest area — this portfolio itself demonstrates the craft.
Also comfortable with: Vite, React Query, Zustand, and component library design.`,
  },
  {
    topic: "skills_backend",
    keywords: ["backend", "node", "python", "api", "server", "database", "sql", "postgresql", "fastapi"],
    content: `Backend skills:
Node.js, Python, REST APIs, PostgreSQL, FastAPI, Supabase.
Comfortable building full-stack applications — more frontend-focused but ships complete systems.
Experience with: Express, Supabase, Railway deployment, GitHub Actions CI/CD.`,
  },
  {
    topic: "skills_ai",
    keywords: ["ai", "ml", "machine learning", "openai", "gpt", "llm", "langchain", "rag", "vector", "automation", "lstm"],
    content: `AI/Automation skills:
OpenAI API, LangChain, n8n/Make automation, Prompt Engineering, LLM Pipelines, LSTM, LightGBM, PyTorch.
Currently exploring: RAG pipelines, vector databases, LLM fine-tuning.
AI automation is the fastest-growing area of Kenneth's work.`,
  },
  {
    topic: "availability",
    keywords: ["hire", "available", "freelance", "job", "contract", "work together", "collaborate", "open to"],
    content: `Availability:
Kenneth is open to freelance projects and interesting full-time/contract roles.
Strong interest in: AI automation tools, developer tools, data-heavy applications.
Best contact: use the contact form on this portfolio, or connect on LinkedIn.
Response time: usually within 24 hours.`,
  },
  {
    topic: "contact",
    keywords: ["contact", "reach", "email", "linkedin", "github", "social", "connect", "message"],
    content: `Contact information:
Professional links are configurable in src/data/portfolio.ts and are currently awaiting verified URLs.
Use the contact form below for project inquiries.`,
  },
  {
    topic: "currently_learning",
    keywords: ["learning", "studying", "currently", "now", "lately", "rust", "vector", "rag"],
    content: `Currently learning:
Advanced ML architectures (transformers, attention mechanisms),
Vector databases (Pinecone, Chroma) for RAG pipeline architecture,
System design patterns for scaling production applications,
LLM fine-tuning fundamentals.
Always building something new alongside studying.`,
  },
];

export const retrieveRelevantChunks = (query: string, topK = 3): string[] => {
  const q = query.toLowerCase();

  const scored = portfolioKnowledgeBase.map((chunk) => {
    const keywordScore = chunk.keywords.filter((kw) => q.includes(kw)).length;
    const topicBonus = q.includes(chunk.topic.replace(/_/g, " ")) ? 2 : 0;
    const contentWords = chunk.content
      .toLowerCase()
      .split(/\W+/)
      .filter((w) => w.length > 4);
    const contentScore =
      contentWords.filter((w) => q.includes(w)).length * 0.3;

    return { chunk, score: keywordScore + topicBonus + contentScore };
  });

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, topK)
    .filter((item) => item.score > 0)
    .map((item) => item.chunk.content);
};
