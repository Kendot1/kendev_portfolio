export interface CaseStudySection {
  id: string;
  title: string;
  status: "documented" | "needs-detail";
  paragraphs: string[];
  evidence?: string;
  visual?: "navigation" | "palette" | "components" | "preview";
}

export interface FeaturedProject {
  id: string;
  index: string;
  title: string;
  category: string;
  group: "ai-data" | "products";
  summary: string;
  context: string;
  techStack: string[];
  accent: string;
  image: string | null;
  imageAlt: string;
  imageCaption: string | null;
  projectRole: string | null;
  liveUrl: string | null;
  githubUrl: string | null;
  caseStudy: CaseStudySection[];
}

export type ProjectPreview = Omit<FeaturedProject, "caseStudy" | "context">;

export const portfolioNavigation = [
  { id: "work", label: "Projects" },
  { id: "experience", label: "Experience" },
  { id: "stack", label: "Stack" },
  { id: "education", label: "Education" },
  { id: "certifications", label: "Certifications" },
];

interface BackgroundEntry {
  title: string;
  organization: string;
  period: string | null;
  description: string;
  href: string | null;
}

export const backgroundSections: Record<"education" | "experience" | "certifications", {
  title: string; placeholder: string; note: string; entries: BackgroundEntry[];
}> = {
  education: {
    title: "Education", entries: [],
    placeholder: "Education details to be added",
    note: "Institution, program, and dates will appear here once confirmed.",
  },
  experience: {
    title: "Experience", entries: [],
    placeholder: "Experience details to be added",
    note: "Verified roles, organizations, and dates are pending. Project work is listed separately above.",
  },
  certifications: {
    title: "Certifications", entries: [],
    placeholder: "Certification details to be added",
    note: "Confirmed credentials, issuers, and verification links will appear here.",
  },
};

export const portfolioOwner = {
  name: "Kenneth Bitun",
  roles: ["Computer Science Student", "AI Engineer", "Full-Stack Developer"],
  headlineLines: ["I design experiences.", "I build what matters."],
  introduction: "I bring thoughtful interface design and reliable software engineering together. For digital experiences that feel as good as they work.",
  about: "I'm Kenneth, a full-stack developer and UI/UX designer. I'm interested in the space between what a person needs and what a product makes possible.",
  aboutContinued: "I enjoy turning that understanding into clear interfaces, connecting them to the logic and data underneath, and exploring how AI can make the whole experience more useful.",
  availability: null as string | null,
};

export const portfolioContacts = {
  email: "kennethbitun344@gmail.com" as string | null,
  github: "https://github.com/Kendot1" as string | null,
  linkedin: "https://www.linkedin.com/in/kennethbitun/" as string | null,
  resume: null as string | null,
  other: [{ label: "Facebook", href: "https://www.facebook.com/kendotxz" }, { label: "Instagram", href: "https://www.instagram.com/kendotxz/?hl=en" }] as { label: string; href: string }[],
};

export const contactLinks = [
  ...(portfolioContacts.email ? [{ label: "Email", href: "mailto:" + portfolioContacts.email }] : []),
  ...(portfolioContacts.github ? [{ label: "GitHub", href: portfolioContacts.github }] : []),
  ...(portfolioContacts.linkedin ? [{ label: "LinkedIn", href: portfolioContacts.linkedin }] : []),
  ...(portfolioContacts.resume ? [{ label: "Resume", href: portfolioContacts.resume }] : []),
  ...portfolioContacts.other,
];

const chapterTitles = [
  ["overview", "Project overview"],
  ["problem-context", "Problem and context"],
  ["target-users", "Target users"],
  ["goals-constraints", "Goals and constraints"],
  ["user-flows", "User flows and information architecture"],
  ["wireframes", "Wireframes and exploration"],
  ["visual-design", "Visual design decisions"],
  ["design-system", "Components and design system"],
  ["responsive-design", "Responsive design"],
  ["final-interface", "Final interface"],
  ["challenges", "Challenges and solutions"],
  ["outcomes", "Outcomes and lessons learned"],
] as const;

const missingNotes: Record<string, string> = {
  "target-users": "Validated personas, interviews, and audience research have not been supplied. No research findings are assumed.",
  "user-flows": "The original user flows and information architecture have not been supplied. This chapter is ready for annotated flows and the decisions behind them.",
  wireframes: "Original sketches and wireframes have not been supplied. This space is reserved for real explorations, alternatives, and design iterations.",
  "visual-design": "Original visual design decisions have not been supplied. Add the project's actual typography, palette, hierarchy, and rationale here.",
  "design-system": "The original component library and design tokens have not been supplied. No design-system implementation is claimed.",
  "responsive-design": "Mobile screens and project-specific responsive testing have not been supplied. Responsive behavior of the original product is not verified.",
  "final-interface": "A verified product preview has not been supplied. The cover is clearly labelled illustrative artwork, not a shipped interface.",
  challenges: "Project-specific challenges and their solutions have not been supplied. This chapter is reserved for a concrete, attributable example.",
  outcomes: "Verified outcomes and evaluation results have not been supplied. No accuracy, conversion, adoption, or performance claims are made.",
};

function chapters(details: Record<string, Omit<CaseStudySection, "id" | "title">>): CaseStudySection[] {
  return chapterTitles.map(([id, title]) => ({
    id,
    title,
    ...(details[id] ?? { status: "needs-detail" as const, paragraphs: [missingNotes[id] ?? "Project details have not yet been supplied."] }),
  }));
}

const brief = (...paragraphs: string[]): Omit<CaseStudySection, "id" | "title"> => ({
  status: "documented", evidence: "Project brief", paragraphs,
});

export const foodcastPreview = {
  navigation: ["Home", "Predict", "Market Data", "News", "More"],
  palette: [
    { name: "Cream navigation", color: "#E9E3D9", ink: "#202525" },
    { name: "Forest panels", color: "#103D30", ink: "#FFFFFF" },
    { name: "Orange action", color: "#FF7A00", ink: "#202525" },
    { name: "Lime indicators", color: "#86CF42", ink: "#202525" },
  ],
  components: ["Primary navigation", "Product search and action", "Market pulse panel", "Commodity price rows", "Actual / predicted legend"],
};

export const featuredProjects: FeaturedProject[] = [
  {
    id: "foodcast", index: "01", title: "Foodcast", category: "AI-powered forecasting", group: "ai-data",
    summary: "Making food price forecasts easier to explore through machine learning and historical market data.",
    context: "An AI-powered food price forecasting platform using machine learning and historical market data.",
    techStack: ["Python", "LSTM / PyTorch", "LightGBM", "Next.js", "React", "TypeScript", "Supabase / PostgreSQL", "Tailwind CSS"],
    accent: "#BDD8BD", image: "/projects/foodcastt.png",
    imageAlt: "Supplied Foodcast desktop preview showing food price search, navigation, and a market pulse panel.",
    imageCaption: "Supplied project screen. Embedded figures are not independently verified.",
    projectRole: null, liveUrl: "https://foodcastt.vercel.app/", githubUrl: null,
    caseStudy: chapters({
      overview: brief("Foodcast is an AI-powered food price forecasting platform using machine learning and historical market data. The supplied desktop preview provides a concrete view of its interface."),
      "problem-context": brief("The project brings historical market data into a food price forecasting experience. The original discovery work and problem-validation evidence are not available, so this case study does not infer research findings."),
      "goals-constraints": brief("The stated scope is food price forecasting using historical data and machine learning. Original success criteria, data limitations, and delivery constraints have not been supplied."),
      "user-flows": { status: "documented", evidence: "Supplied screenshot", visual: "navigation", paragraphs: ["The desktop preview shows five top-level navigation labels. This is an observation of the visible information architecture, not a verified end-to-end user flow."] },
      "visual-design": { status: "documented", evidence: "Supplied screenshot", visual: "palette", paragraphs: ["The supplied preview pairs a cream navigation bar with forest-green content panels, a bold sans-serif headline, and orange search action. Lime indicators distinguish market information.", "These are visible interface observations. The original designer's rationale and exact token values have not been supplied; the swatches below are approximate reference colors."] },
      "design-system": { status: "documented", evidence: "Supplied screenshot", visual: "components", paragraphs: ["The preview shows a consistent set of navigation, search, market-summary, and commodity-row patterns. Their presence is observable; the underlying reusable component implementation is not verified."] },
      "final-interface": { status: "documented", evidence: "Supplied screenshot", visual: "preview", paragraphs: ["This is the original project preview supplied with the repository, not a recreated product screen. Numerical claims embedded in the image are not treated as validated project outcomes."] },
    }),
  },
  {
    id: "supremo-barber", index: "02", title: "Supremo Barber", category: "Booking and management", group: "products",
    summary: "Appointment booking and management across customer, barber, and administrator experiences.",
    context: "An appointment booking and management system with customer, barber, and administrator experiences.",
    techStack: [], accent: "#E0D7C4", image: null,
    imageAlt: "Illustrative typographic cover for Supremo Barber. Product screenshot not supplied.", imageCaption: null,
    projectRole: null, liveUrl: "https://supremobarber.vercel.app/", githubUrl: null,
    caseStudy: chapters({
      overview: brief("Supremo Barber is an appointment booking and management system with customer, barber, and administrator experiences."),
      "problem-context": brief("The project scope brings booking and management into a system serving three named roles. Original research about their current workflows is not available."),
      "target-users": brief("The supplied brief identifies customers, barbers, and administrators. No interview findings or validated personas have been supplied."),
      "goals-constraints": brief("The stated focus is appointment booking and management across the three roles. The verified technology stack, delivery constraints, and success criteria are still to be supplied."),
    }),
  },
  {
    id: "daddy-bons-kitchen", index: "03", title: "Daddy Bons Kitchen", category: "Ordering and reservations", group: "products",
    summary: "A food ordering experience with scheduled reservations at its core.",
    context: "A food ordering and scheduled reservation platform.",
    techStack: [], accent: "#DAB9A6", image: null,
    imageAlt: "Illustrative typographic cover for Daddy Bons Kitchen. Product screenshot not supplied.", imageCaption: null,
    projectRole: null, liveUrl: null, githubUrl: null,
    caseStudy: chapters({
      overview: brief("Daddy Bons Kitchen is a food ordering and scheduled reservation platform."),
      "problem-context": brief("The project combines food ordering and scheduled reservations. Specific user pain points and discovery findings have not been supplied."),
      "goals-constraints": brief("The stated focus is food ordering and scheduled reservations. Technical scope, delivery constraints, and success criteria are not yet documented."),
    }),
  },
  {
    id: "lucent", index: "04", title: "Lucent", category: "Trading journal and analytics", group: "ai-data",
    summary: "A trading journal that brings trade organization, market context, and analytics into focus.",
    context: "A trading journal platform focused on trade organization, market context, and analytics.",
    techStack: [], accent: "#CCC5E8", image: null,
    imageAlt: "Illustrative typographic cover for Lucent. Product screenshot not supplied.", imageCaption: null,
    projectRole: null, liveUrl: null, githubUrl: null,
    caseStudy: chapters({
      overview: brief("Lucent is a trading journal platform focused on trade organization, market context, and analytics."),
      "problem-context": brief("The project centers on organizing trades with market context and analytics. No research findings or trading-performance outcomes have been supplied."),
      "goals-constraints": brief("The stated product focus is trade organization, market context, and analytics. Further goals, platform constraints, and evaluation criteria are not documented."),
    }),
  },
];

export const skillGroups = [
  { id: "design", title: "UI/UX and design", description: "Clarity before decoration.", documentedSkills: ["Interface design", "Responsive design", "Visual hierarchy"], evidenceLabel: "Demonstrated in this portfolio", skills: ["Interaction design", "Wireframing", "Prototyping", "Design systems"] },
  { id: "frontend", title: "Frontend", description: "The part people see and feel.", documentedSkills: ["React", "Next.js", "TypeScript", "JavaScript", "HTML", "CSS", "Tailwind CSS"], evidenceLabel: "Used in this portfolio", skills: [] },
  { id: "backend", title: "Backend and database", description: "The systems behind the screen.", documentedSkills: ["Supabase"], evidenceLabel: "Listed in Foodcast repository notes", skills: ["Node.js", "Express", "PostgreSQL", "MongoDB"] },
  { id: "ai", title: "AI and machine learning", description: "Exploring more useful intelligence.", documentedSkills: ["Python", "LightGBM", "LSTM"], evidenceLabel: "Listed in Foodcast repository notes", skills: ["Predictive modeling", "AI integrations"] },
  { id: "tools", title: "Development tools", description: "A considered working toolkit.", documentedSkills: ["Git"], evidenceLabel: "This project is version controlled", skills: ["GitHub", "VS Code"] },
];

export const processSteps = [
  { id: "discover", number: "01", title: "Discover", question: "What do people actually need?", description: "Start with the people, their context, and the task. Ask useful questions before reaching for a solution.", outputs: ["User needs", "Problem context", "Open questions"] },
  { id: "define", number: "02", title: "Define", question: "What matters most?", description: "Turn what is known into a clear problem, an achievable scope, and decisions that can be checked rather than assumed.", outputs: ["Problem statement", "Priorities", "Constraints"] },
  { id: "design", number: "03", title: "Design", question: "How should this feel to use?", description: "Map the journey, explore the hierarchy, and shape the interactions. Make the important decisions visible before building around them.", outputs: ["User flows", "Wireframes", "Interface direction"] },
  { id: "develop", number: "04", title: "Develop", question: "How does the whole thing work?", description: "Connect the interface to application logic and data. Build reusable pieces and keep accessibility and responsiveness part of the implementation.", outputs: ["Reusable components", "Working software", "Accessible interactions"] },
  { id: "refine", number: "05", title: "Refine", question: "What could be clearer?", description: "Check real layouts, keyboard paths, loading states, and performance. Use what those checks reveal to improve the next version.", outputs: ["Quality checks", "Resolved friction", "Next iteration"] },
];
