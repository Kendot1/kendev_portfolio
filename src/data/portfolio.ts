// Canonical published portfolio content. Keep project IDs stable for legacy redirects.

export const portfolioOwner = {
  "name": "Kenneth Bitun",
  "roles": [
    "Computer Science Student",
    "AI Engineer",
    "Full-Stack Developer"
  ],
  "headlineLines": [
    "I design experiences.",
    "I build what matters."
  ],
  "introduction": "I bring thoughtful interface design and reliable software engineering together. For digital experiences that feel as good as they work."
};

export const portfolioContacts = {
  "email": "kennethbitun344@gmail.com",
  "github": "https://github.com/Kendot1",
  "linkedin": "https://www.linkedin.com/in/kennethbitun/",
  "resume": null,
  "other": [
    {
      "label": "Facebook",
      "href": "https://www.facebook.com/kendotxz"
    },
    {
      "label": "Instagram",
      "href": "https://www.instagram.com/kendotxz/?hl=en"
    }
  ]
};

export const contactLinks = [
  { label: "Email", href: `mailto:${portfolioContacts.email}` },
  { label: "GitHub", href: portfolioContacts.github },
  { label: "LinkedIn", href: portfolioContacts.linkedin },
  ...portfolioContacts.other,
];

interface Certification {
  title: string;
  organization: string;
  period: string | null;
  description: string;
  href: string | null;
}

export const backgroundSections = {
  certifications: { entries: [] as Certification[] },
};

export const featuredProjects = [
  {
    "id": "foodcast",
    "index": "01",
    "title": "Foodcast",
    "category": "AI-powered forecasting",
    "group": "ai-data",
    "summary": "Making food price forecasts easier to explore through machine learning and historical market data.",
    "context": "An AI-powered food price forecasting platform using machine learning and historical market data.",
    "techStack": [
      "Python",
      "LSTM / PyTorch",
      "LightGBM",
      "Next.js",
      "React",
      "TypeScript",
      "Supabase / PostgreSQL",
      "Tailwind CSS"
    ],
    "accent": "#BDD8BD",
    "image": "/projects/foodcastt.png",
    "imageAlt": "Supplied Foodcast desktop preview showing food price search, navigation, and a market pulse panel.",
    "imageCaption": "Supplied project screen. Embedded figures are not independently verified.",
    "projectRole": null,
    "liveUrl": "https://foodcastt.vercel.app/",
    "githubUrl": null
  },
  {
    "id": "supremo-barber",
    "index": "02",
    "title": "Supremo Barber",
    "category": "Booking and management",
    "group": "products",
    "summary": "Appointment booking and management across customer, barber, and administrator experiences.",
    "context": "An appointment booking and management system with customer, barber, and administrator experiences.",
    "techStack": [],
    "accent": "#E0D7C4",
    "image": null,
    "imageAlt": "Illustrative typographic cover for Supremo Barber. Product screenshot not supplied.",
    "imageCaption": null,
    "projectRole": null,
    "liveUrl": "https://supremobarber.vercel.app/",
    "githubUrl": null
  },
  {
    "id": "daddy-bons-kitchen",
    "index": "03",
    "title": "Daddy Bons Kitchen",
    "category": "Ordering and reservations",
    "group": "products",
    "summary": "A food ordering experience with scheduled reservations at its core.",
    "context": "A food ordering and scheduled reservation platform.",
    "techStack": [],
    "accent": "#DAB9A6",
    "image": null,
    "imageAlt": "Illustrative typographic cover for Daddy Bons Kitchen. Product screenshot not supplied.",
    "imageCaption": null,
    "projectRole": null,
    "liveUrl": null,
    "githubUrl": null
  },
  {
    "id": "lucent",
    "index": "04",
    "title": "Lucent",
    "category": "Trading journal and analytics",
    "group": "ai-data",
    "summary": "A trading journal that brings trade organization, market context, and analytics into focus.",
    "context": "A trading journal platform focused on trade organization, market context, and analytics.",
    "techStack": [],
    "accent": "#CCC5E8",
    "image": null,
    "imageAlt": "Illustrative typographic cover for Lucent. Product screenshot not supplied.",
    "imageCaption": null,
    "projectRole": null,
    "liveUrl": null,
    "githubUrl": null
  }
];

