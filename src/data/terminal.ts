import { backgroundSections, contactLinks, education, featuredProjects, portfolioOwner } from "@/data/portfolio";
import { experience } from "@/data/experience";

export const terminalCommands = [
  { name: "about", question: "Who is Kenneth?", answer: `${portfolioOwner.name}\n${portfolioOwner.roles.join(" | ")}\n\n${portfolioOwner.introduction}` },
  { name: "projects", question: "What have you built?", answer: featuredProjects.map(project => `${project.title}\n  ${project.summary}`).join("\n\n") },
  { name: "experience", question: "What is your development experience?", answer: experience.map(entry => `${entry.title} — ${entry.type}\n${entry.period}${entry.location ? `\n${entry.location}` : ""}\n${entry.description}\n${entry.highlights.map(line => `  - ${line}`).join("\n")}`).join("\n\n") },
  { name: "stack", question: "What technologies do you use?", answer: `FOODCAST core stack:\n${featuredProjects[0].techStack.join(", ")}\n\nSee the Stack section for my broader tools and technologies.` },
  { name: "education", question: "Where do you study?", answer: `${education.institution}\n${education.program}\n${education.period}` },
  { name: "achievements", question: "What are your academic and competition achievements?", answer: [...education.honors.map(honor => `${honor.title} — ${honor.period}`), ...education.achievements.map(entry => `${entry.title} — ${entry.date.trim()}\n  ${entry.description}`)].join("\n\n") },
  { name: "certifications", question: "What certificates have you earned?", answer: backgroundSections.certifications.entries.map(entry => `${entry.title}\n  ${entry.organization} — ${entry.period}\n  ${entry.description}`).join("\n\n") },
  { name: "contact", question: "How can I contact you?", answer: contactLinks.map(link => `${link.label}: ${link.href.replace(/^mailto:/, "")}`).join("\n") },
  { name: "game", question: "Can I take a quick game break?", answer: "" },
  { name: "clear", question: "Clear the console (also: cls).", answer: "" },
  { name: "exit", question: "Close the terminal.", answer: "" },
  { name: "help", question: "List all commands.", answer: "" },
];

export const terminalHelp = `${terminalCommands.map(command => `/${command.name.padEnd(16)} ${command.question}`).join("\n")}\n\nEnter to run. Up/Down to recall commands.\nCommands also work without the leading /.\nThis portfolio console only reads local content; it is not a system shell.`;
