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
  preview?: string;
  title: string;
  organization: string;
  period: string | null;
  description: string;
  href: string | null;
}

export const education = {
  institution: "Our Lady of Fatima University",
  program: "Computer Science Student",
  period: "2023–2027 (Expected)",
  honors: [{ title: "Consistent Dean’s Lister", period: "1st–3rd year" }],
  achievements: [
    { title: "CodeChum Season 1 — Grand Finalist, 4th Place", date: " November 2024", description: "Reached the grand finals and finished fourth in CodeChum Season 1." },
    { title: "CodeChum Season 2 — Semifinalist", date: " November 2025", description: "Advanced to the semifinals in CodeChum Season 2." },
    { title: "CodeFest Database — Champion", date: "March 2026", description: "Won the championship in the CodeFest Database competition." },
  ],
};

export const backgroundSections = {
  certifications: { entries: [
    {
      title: "Introduction to Cybersecurity",
      organization: "Cisco Networking Academy",
      period: "April 15, 2026",
      description: "Completed through Our Lady of Fatima University.",
      href: "/certifications/Introduction-to-Cybersecurity.pdf",
      preview: "/certifications/Introduction-to-Cybersecurity-preview.png",
    },
    {
      title: "Networking Basics",
      organization: "Cisco Networking Academy",
      period: "December 12, 2025",
      description: "Completed through Our Lady of Fatima University.",
      href: "/certifications/Networking-Basics.pdf",
      preview: "/certifications/Networking-Basics-preview.png",
    },
    {
      title: "Networking Devices and Initial Configuration",
      organization: "Cisco Networking Academy",
      period: "October 30, 2025",
      description: "Completed through Our Lady of Fatima University.",
      href: "/certifications/Networking-Devices-and-Initial-Configuration.pdf",
      preview: "/certifications/Networking-Devices-and-Initial-Configuration-preview.png",
    },
    {
      title: "Network Addressing and Basic Troubleshooting",
      organization: "Cisco Networking Academy",
      period: "September 19, 2025",
      description: "Completed through Our Lady of Fatima University.",
      href: "/certifications/Network-Addressing-and-Basic-Troubleshooting.pdf",
      preview: "/certifications/Network-Addressing-and-Basic-Troubleshooting-preview.png",
    },
    {
      title: "CodeChum National Programming Challenge 2024",
      organization: "CodeChum",
      period: "November 27, 2024",
      description: "Certificate for 4th place in Group Stage 3.",
      href: "/certifications/CodeChum-National-Programming-Challenge-2024.pdf",
      preview: "/certifications/CodeChum-National-Programming-Challenge-2024-preview.png",
    },
  ] as Certification[] },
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

