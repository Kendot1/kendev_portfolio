function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]!);
}

export function formatContactEmail(name: string, email: string, message: string) {
  // A mailto link only prepares a draft. It never sends a reply automatically.
  const draft = `Hi ${name},\n\n[Write your reply here]\n\nBest regards,\nKenneth Bitun\nAI Engineering & Full-Stack Development`;
  const draftUrl = `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent("Re: Your portfolio enquiry")}&body=${encodeURIComponent(draft)}`;
  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safeMessage = escapeHtml(message).replace(/\r\n|\r|\n/g, "<br>");
  return {
    subject: "New portfolio enquiry",
    textContent: `PORTFOLIO — CONNECT\n\nFrom: ${name}\nEmail: ${email}\n\nMESSAGE\n-------\n${message}\n\nMANUAL REPLY\n-----------\nDraft reply: ${draftUrl}\n\nSuggested reply:\n${draft}\n\nThe draft opens in your email app. Edit it before sending. No automatic reply has been sent.`,
    htmlContent: `<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width,initial-scale=1"><meta charset="utf-8"><title>Portfolio</title></head><body style="margin:0;background:#ffffff;color:#202428;font-family:Arial,Helvetica,sans-serif"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td style="padding:32px 20px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:auto;table-layout:fixed"><tr><td style="padding-bottom:20px;border-bottom:2px solid #202428"><p style="margin:0;font-size:16px;font-weight:bold">Portfolio<span style="color:#167c70"> · </span>Connect</p></td></tr><tr><td style="padding-top:28px"><p style="margin:0 0 6px;font-size:13px;color:#646b70">A message from</p><h1 style="margin:0 0 8px;font-size:26px;line-height:1.3;overflow-wrap:anywhere">${safeName}</h1><a style="font-size:14px;color:#167c70;overflow-wrap:anywhere" href="mailto:${escapeHtml(encodeURIComponent(email))}">${safeEmail}</a></td></tr><tr><td style="padding:28px 0 32px;font-size:16px;line-height:1.8;overflow-wrap:anywhere;word-break:break-word">${safeMessage}</td></tr><tr><td style="padding-top:20px;border-top:1px solid #e1e4e5"><a href="${escapeHtml(draftUrl)}" style="display:inline-block;border:1px solid #202428;color:#202428;padding:12px 20px;text-decoration:none;font-size:14px;font-weight:bold">Draft reply</a><p style="margin:14px 0 0;font-size:12px;line-height:1.6;color:#646b70">Prepared for you to reply personally. Nothing is sent automatically.</p></td></tr></table></td></tr></table></body></html>`,
  };
}
