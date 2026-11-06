interface ExperienceEntry {
  id: string;
  title: string;
  period: string;
  type: string;
  location?: string;
  description: string;
  highlights: string[];
  tech: string[];
}

export const experience: ExperienceEntry[] = [
  {
    id: "flyrank-ai",
    title: "AI Intern",
    period: "Nov 2026 – Present",
    type: "FlyRank AI · Internship",
    location: "Philippines · Remote",
    description: "Currently interning at FlyRank AI as an AI intern, focusing on General AI Fluency.",
    highlights: [],
    tech: [],
  },
  {
    id: "foodcast",
    title: "Lead Developer",
    period: "March 15 – Present",
    type: "FOODCAST · Thesis Project",
    description: "Designed and built FOODCAST, a full-stack food-price forecasting platform, from end to end.",
    highlights: [
      "Developed the web interface for exploring food-price forecasts.",
      "Built the machine-learning forecasting workflows.",
      "Integrated application data storage with the platform.",
    ],
    tech: ["Python", "PyTorch", "Next.js", "TypeScript", "Supabase", "LSTM", "LightGBM"],
  },
];
