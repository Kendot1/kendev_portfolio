import { education, featuredProjects, portfolioOwner } from "@/data/portfolio";

export async function POST(request: Request) {
  let body: unknown;
  try { body = await request.json(); } catch { return Response.json({ error: "Please enter a question." }, { status: 400 }); }
  const question = (body as { question?: unknown } | null)?.question;
  if (typeof question !== "string" || !question.trim() || question.length > 500) return Response.json({ error: "Please enter a question of up to 500 characters." }, { status: 400 });
  const text = question.toLowerCase();
  if (/foodcast/.test(text)) {
    const project = featuredProjects.find(item => item.id === "foodcast")!;
    if (/\b(why|how|when|accuracy|accurate|decision|choose|chose|result|results)\b/.test(text)) return Response.json({ answer: "I don't have a verified answer to that question in my quick portfolio notes.", source: "/#projects", label: "View projects" });
    return Response.json({ answer: `${project.context} Its published stack includes ${project.techStack.join(", ")}.`, source: project.liveUrl, label: "View FOODCAST" });
  }
  if (/education|study|school|university/.test(text)) return Response.json({ answer: `${education.program} at ${education.institution}, ${education.period}.`, source: "/#education", label: "View education" });
  if (/contact|email|reach/.test(text)) return Response.json({ answer: "You can contact Kenneth through the Connect section.", source: "/#connect", label: "View contact" });
  if (/project|built|work/.test(text)) return Response.json({ answer: `Kenneth’s portfolio includes ${new Intl.ListFormat("en").format(featuredProjects.map(project => project.title))}. The Projects section has a summary of each one.`, source: "/#projects", label: "View projects" });
  if (/kenneth|who are you|about/.test(text)) return Response.json({ answer: `${portfolioOwner.name} is a ${portfolioOwner.roles.join(", ")}. ${portfolioOwner.introduction}`, source: "/#home", label: "View introduction" });
  return Response.json({ answer: "I can answer simple questions about Kenneth's projects, education, and contact details. That detail isn't available in my published portfolio notes." });
}
