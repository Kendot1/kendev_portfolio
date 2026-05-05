# RAG Chatbot — Anthropic API with Retrieval-Augmented Generation

This is a **full replacement** of the keyword-matching chatbot from v1. Instead of static rules,
the chatbot retrieves relevant portfolio chunks and sends them to Claude as context.

---

## Architecture Overview

```
User Message
     │
     ▼
[1] Chunk Retrieval
     │  Score each knowledge base chunk against user message
     │  Return top-3 by relevance score
     ▼
[2] Context Assembly
     │  Join top chunks into a system prompt context block
     ▼
[3] Anthropic API Call
     │  system: portfolio context + instructions
     │  messages: conversation history + new user message
     ▼
[4] Stream Response into Chat UI
```

---

## Knowledge Base Schema

Each chunk is a plain object with a topic label and content string.
The retrieval function scores chunks by counting keyword overlaps with the user's message.

```js
const portfolioKnowledgeBase = [
  // ── IDENTITY ────────────────────────────────────────────────
  {
    topic: "identity",
    keywords: ["who", "about", "background", "yourself", "you", "name", "developer", "engineer"],
    content: `Alex Rivera is a frontend engineer and AI automation developer.
They build production systems that solve real business problems — not tutorial projects.
Currently a CS student with hands-on freelance experience.
Core focus: frontend engineering (React/Next.js) and AI pipelines (LLMs, automation workflows).
Based in San Francisco, open to remote work globally.`,
  },

  // ── PROJECTS OVERVIEW ────────────────────────────────────────
  {
    topic: "projects_overview",
    keywords: ["project", "work", "portfolio", "built", "made", "show", "what have"],
    content: `Alex has 4 featured projects:
1. AI Email Automation Pipeline — automated triage for 200+ emails/day
2. Real-Time Inventory Dashboard — live WebSocket-powered warehouse management
3. Document Intelligence Extractor — OCR + LLM pipeline for PDF data extraction
4. Freelance Project Tracker — full-stack app for managing freelance work
All projects solve real business problems and are documented on GitHub.`,
  },

  // ── PROJECT: EMAIL PIPELINE ───────────────────────────────────
  {
    topic: "project_email_pipeline",
    keywords: ["email", "pipeline", "automation", "gmail", "gpt", "triage", "classify", "n8n"],
    content: `AI Email Automation Pipeline:
Problem: A client spent 3+ hours/day manually sorting 200+ emails with no prioritization system.
Solution: Built a pipeline using Gmail API for ingestion, GPT-4o for classification and response drafting, n8n for orchestration, and PostgreSQL for logging.
Impact: Reduced email workload by 78%. Handles 200+ emails/day with <2% misclassification rate.
Stack: Python, OpenAI API, Gmail API, n8n, PostgreSQL.
Type: Freelance client project (Jan 2024 – Present).`,
  },

  // ── PROJECT: INVENTORY DASHBOARD ──────────────────────────────
  {
    topic: "project_inventory",
    keywords: ["inventory", "dashboard", "warehouse", "realtime", "real-time", "websocket", "socket"],
    content: `Real-Time Inventory Dashboard:
Problem: A warehouse team used spreadsheets, leading to $40K/year in losses from stockouts.
Solution: Full-stack dashboard with WebSocket live updates, automated low-stock alerts, and 30-day trend forecasting.
Impact: Eliminated stockout incidents. Reduced manual tracking by 90%. Paid for itself in 3 months.
Stack: React, Node.js, Express, Socket.io, PostgreSQL, Chart.js.
Type: Capstone project (Sep–Dec 2023).`,
  },

  // ── PROJECT: DOCUMENT EXTRACTOR ───────────────────────────────
  {
    topic: "project_doc_extractor",
    keywords: ["document", "pdf", "ocr", "extractor", "legal", "langchain", "extract", "parse"],
    content: `Document Intelligence Extractor:
Problem: A legal firm manually extracted contract data from hundreds of PDFs weekly — 20 hrs/week of work.
Solution: OCR + LLM pipeline identifying document type and extracting structured fields (dates, parties, clauses) with 94% accuracy.
Impact: Replaced 20 hrs/week of manual work. Reduced extraction errors by 85%.
Stack: Python, LangChain, Tesseract OCR, FastAPI, React.
Type: Open source (Jun–Aug 2023).`,
  },

  // ── PROJECT: FREELANCE TRACKER ────────────────────────────────
  {
    topic: "project_freelance_tracker",
    keywords: ["freelance", "tracker", "invoice", "client", "project management", "saas", "supabase"],
    content: `Freelance Project Tracker:
Problem: Freelancers juggle spreadsheets, email, and calendar — no unified tool.
Solution: Single-app solution with project boards, invoice generation, client portals, and deadline reminders.
Impact: Used by 50+ freelancers. Average user saves 4 hrs/week on admin tasks.
Stack: Next.js, TypeScript, Tailwind CSS, Supabase, Stripe API.
Type: Personal SaaS project.`,
  },

  // ── SKILLS: FRONTEND ──────────────────────────────────────────
  {
    topic: "skills_frontend",
    keywords: ["frontend", "react", "nextjs", "tailwind", "css", "ui", "typescript", "javascript", "framer"],
    content: `Frontend skills (production level):
React (90%), Next.js (85%), TypeScript (80%), Tailwind CSS (92%), JavaScript ES2024 (90%), Framer Motion (75%).
Frontend is Alex's strongest area — this portfolio itself demonstrates the craft.
Also comfortable with: Vite, React Query, Zustand, and component library design.`,
  },

  // ── SKILLS: BACKEND ───────────────────────────────────────────
  {
    topic: "skills_backend",
    keywords: ["backend", "node", "python", "api", "server", "database", "sql", "postgresql", "fastapi"],
    content: `Backend skills:
Node.js (70%), Python (75%), REST APIs (80%), PostgreSQL (65%), FastAPI (60%).
Comfortable building full-stack applications — more frontend-focused but ships complete systems.
Experience with: Express, Supabase, Railway deployment, GitHub Actions CI/CD.`,
  },

  // ── SKILLS: AI / ML ───────────────────────────────────────────
  {
    topic: "skills_ai",
    keywords: ["ai", "ml", "machine learning", "openai", "gpt", "llm", "langchain", "rag", "vector", "automation"],
    content: `AI/Automation skills:
OpenAI API (85%), LangChain (70%), n8n/Make automation (80%), Prompt Engineering (85%), LLM Pipelines (72%).
Currently exploring: RAG pipelines, vector databases (Pinecone, Chroma), LLM fine-tuning.
AI automation is the fastest-growing area of Alex's work.`,
  },

  // ── AVAILABILITY / HIRE ───────────────────────────────────────
  {
    topic: "availability",
    keywords: ["hire", "available", "freelance", "job", "contract", "work together", "collaborate", "open to"],
    content: `Availability:
Alex is open to freelance projects and interesting full-time/contract roles.
Strong interest in: AI automation tools, developer tools, data-heavy applications.
Best contact: use the contact form on this portfolio, or connect on LinkedIn.
Response time: usually within 24 hours.`,
  },

  // ── CONTACT ───────────────────────────────────────────────────
  {
    topic: "contact",
    keywords: ["contact", "reach", "email", "linkedin", "github", "twitter", "social", "connect", "message"],
    content: `Contact information:
Email: hello@alexrivera.dev
GitHub: github.com/alexrivera — all project source code is here
LinkedIn: linkedin.com/in/alexrivera
Twitter/X: @alexbuilds
Use the contact form below for project inquiries — Alex responds within 24 hours.`,
  },

  // ── CURRENTLY LEARNING ────────────────────────────────────────
  {
    topic: "currently_learning",
    keywords: ["learning", "studying", "currently", "now", "lately", "rust", "vector", "rag"],
    content: `Currently learning:
Rust (systems programming, performance-critical tools), Vector databases (Pinecone, Chroma),
RAG pipeline architecture (retrieval, chunking, embedding strategies),
System design patterns for scaling, LLM fine-tuning fundamentals.
Always building something new alongside studying.`,
  },
];
```

---

## Retrieval Function

Simple TF-style keyword scoring — no embedding API needed, works in-browser.

```js
const retrieveRelevantChunks = (query, knowledgeBase, topK = 3) => {
  const q = query.toLowerCase();
  
  const scored = knowledgeBase.map(chunk => {
    // Score by keyword matches
    const keywordScore = chunk.keywords.filter(kw => q.includes(kw)).length;
    
    // Bonus: topic word appears in query
    const topicBonus = q.includes(chunk.topic.replace(/_/g, ' ')) ? 2 : 0;
    
    // Bonus: content words appear in query (basic BM25-lite)
    const contentWords = chunk.content.toLowerCase().split(/\W+/).filter(w => w.length > 4);
    const contentScore = contentWords.filter(w => q.includes(w)).length * 0.3;
    
    return { chunk, score: keywordScore + topicBonus + contentScore };
  });
  
  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, topK)
    .filter(item => item.score > 0)
    .map(item => item.chunk.content);
};
```

---

## Full Chatbot Component

```jsx
const ChatbotWidget = ({ developerName = "Alex" }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 0,
      role: 'assistant',
      content: `Hey! I'm ${developerName}'s portfolio AI. Ask me anything about their projects, skills, or how to get in touch.`,
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);
  
  // Keep only last 6 messages as history to avoid token bloat
  const getConversationHistory = () =>
    messages.slice(-6).map(m => ({ role: m.role, content: m.content }));
  
  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    
    const userMessage = input.trim();
    setInput('');
    
    // Add user message
    setMessages(prev => [...prev, { id: Date.now(), role: 'user', content: userMessage }]);
    setIsLoading(true);
    
    try {
      // 1. Retrieve relevant chunks
      const relevantChunks = retrieveRelevantChunks(userMessage, portfolioKnowledgeBase, 3);
      const context = relevantChunks.length > 0
        ? relevantChunks.join('\n\n---\n\n')
        : 'No specific context found. Answer generally based on the portfolio.';
      
      // 2. Build system prompt with context
      const systemPrompt = `You are an AI assistant for ${developerName}'s developer portfolio.
Your job: answer visitor questions accurately and concisely using the portfolio context below.

Rules:
- Use ONLY the provided context. Don't invent projects, skills, or details not in the context.
- Be conversational and direct. 2-4 sentences max unless a list is needed.
- If the context doesn't cover a question, say: "I don't have details on that — use the contact form to ask ${developerName} directly."
- Don't repeat yourself across turns.

PORTFOLIO CONTEXT:
${context}`;
      
      // 3. Call Anthropic API
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1000,
          system: systemPrompt,
          messages: [
            ...getConversationHistory(),
            { role: 'user', content: userMessage },
          ],
        }),
      });
      
      const data = await response.json();
      const botReply = data.content?.[0]?.text ?? "Sorry, something went wrong. Try again!";
      
      setMessages(prev => [...prev, { id: Date.now() + 1, role: 'assistant', content: botReply }]);
    } catch (err) {
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        role: 'assistant',
        content: "I'm having trouble connecting right now. Please use the contact form below!",
      }]);
    } finally {
      setIsLoading(false);
    }
  };
  
  // Scroll to bottom on new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);
  
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };
  
  return (
    <>
      {/* Floating Button */}
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full flex items-center justify-center"
        style={{ background: 'linear-gradient(135deg, var(--accent), var(--accent-secondary))' }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
      >
        {/* Pulsing ring */}
        <motion.div
          className="absolute inset-0 rounded-full"
          style={{ border: '2px solid var(--accent)' }}
          animate={{ scale: [1, 1.4, 1], opacity: [0.5, 0, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
        <AnimatePresence mode="wait">
          {isOpen
            ? <motion.div key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }}>✕</motion.div>
            : <motion.div key="chat" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }}>💬</motion.div>
          }
        </AnimatePresence>
      </motion.button>

      {/* Chat Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed bottom-24 right-6 z-50 w-[340px] rounded-2xl overflow-hidden glass"
            style={{ 
              boxShadow: '0 25px 60px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.08)',
              maxHeight: '520px',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {/* Header */}
            <div className="px-4 py-3 border-b flex items-center gap-3" style={{ borderColor: 'var(--border)' }}>
              <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm"
                style={{ background: 'linear-gradient(135deg, var(--accent), var(--accent-secondary))' }}>
                🤖
              </div>
              <div>
                <div className="text-sm font-semibold">Portfolio AI</div>
                <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>Ask me anything</div>
              </div>
              <div className="ml-auto w-2 h-2 rounded-full bg-green-400" />
            </div>
            
            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3" style={{ maxHeight: '340px' }}>
              {messages.map(msg => (
                <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className="max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed"
                    style={msg.role === 'user'
                      ? { background: 'linear-gradient(135deg, var(--accent), var(--accent-secondary))', color: '#fff' }
                      : { background: 'var(--bg-card)', border: '1px solid var(--border)' }
                    }
                  >
                    {msg.content}
                  </div>
                </div>
              ))}
              
              {/* Typing Indicator */}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="px-4 py-3 rounded-2xl flex items-center gap-1.5" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
                    {[0, 1, 2].map(i => (
                      <motion.div
                        key={i}
                        className="w-2 h-2 rounded-full"
                        style={{ background: 'var(--accent)' }}
                        animate={{ y: [0, -5, 0] }}
                        transition={{ duration: 0.5, repeat: Infinity, delay: i * 0.15 }}
                      />
                    ))}
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
            
            {/* Input */}
            <div className="p-3 border-t" style={{ borderColor: 'var(--border)' }}>
              <div className="flex gap-2">
                <input
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask about projects, skills..."
                  className="flex-1 rounded-xl px-3 py-2 text-sm outline-none"
                  style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
                  disabled={isLoading}
                />
                <button
                  onClick={handleSend}
                  disabled={isLoading || !input.trim()}
                  className="w-9 h-9 rounded-xl flex items-center justify-center transition-opacity disabled:opacity-40"
                  style={{ background: 'var(--accent)' }}
                >
                  ➤
                </button>
              </div>
              <div className="text-center mt-2 text-xs" style={{ color: 'var(--text-muted)' }}>
                Powered by Claude
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
```

---

## Customizing the Knowledge Base

When building for a specific developer, replace the placeholder content with their real data:

1. **Update `identity` chunk** — real name, location, focus areas
2. **Update `projects_overview`** — list their actual projects
3. **Add one chunk per project** — problem/solution/impact/stack
4. **Update skills chunks** — real proficiency levels and tools
5. **Update `availability` chunk** — actual availability and preferences
6. **Update `contact` chunk** — real links and email

The retrieval function requires no changes — it works with any chunk structure.

---

## Extending to Embeddings (Future Upgrade)

For semantic search (understanding synonyms and paraphrases), the retrieval function can be
upgraded to use embedding vectors:

```js
// Future: replace retrieveRelevantChunks with embedding-based retrieval
const embeddingRetrieve = async (query, chunks) => {
  // 1. Embed the query via Anthropic or OpenAI embeddings endpoint
  // 2. Embed each chunk (cache these on startup)
  // 3. Cosine similarity sort
  // 4. Return top-K
};
```

The chatbot component doesn't need to change — only the retrieval function.
