import { reserveContact } from "../../../lib/contact-rate-limit";
import { portfolioContacts } from "../../../data/portfolio";
import { formatContactEmail } from "../../../lib/contact-email";
import { contactError, type ContactField } from "../../../lib/contact-validation";

export const runtime = "nodejs";

function reply(error: string, status: number) {
  return Response.json({ error }, { status, headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  // Never accept a caller-supplied recipient, sender, subject, or HTML.
  const origin = request.headers.get("origin");
  if (!origin || origin !== new URL(request.url).origin) return reply("Request not allowed.", 403);
  if (!request.headers.get("content-type")?.startsWith("application/json")) return reply("Invalid request.", 415);
  let body: Record<string, unknown>;
  try {
    // Bound streamed input too; Content-Length alone is controlled by the caller.
    const reader = request.body?.getReader();
    if (!reader) return reply("Invalid request.", 400);
    const chunks: Uint8Array[] = [];
    let size = 0;
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 20_000) { await reader.cancel(); return reply("Invalid request.", 413); }
      chunks.push(value);
    }
    const parsed: unknown = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return reply("Invalid request.", 400);
    body = parsed as Record<string, unknown>;
  } catch { return reply("Invalid request.", 400); }
  for (const field of ["name", "email", "message"] as ContactField[]) {
    const error = contactError(field, body[field]);
    if (error) return reply(error, 400);
  }
  if (body.website !== "") return reply("Request not allowed.", 400);
  const apiKey = process.env.BREVO_API_KEY?.trim();
  const sender = process.env.BREVO_SENDER_EMAIL?.trim();
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim();

  if (!apiKey || !sender || contactError("email", sender) || !secret || !siteKey) {
    console.error("Contact API 503: missing environment configuration", {
      hasApiKey: !!apiKey,
      hasSender: !!sender,
      senderValid: sender ? !contactError("email", sender) : false,
      hasSecret: !!secret,
      hasSiteKey: !!siteKey,
    });
    return reply("Messaging service is not configured. Please use the email link below.", 503);
  }
  if (typeof body.token !== "string" || !body.token || body.token.length > 2048) return reply("Complete the security check.", 400);

  const name = (body.name as string).trim();
  const email = (body.email as string).trim();
  const message = (body.message as string).trim();
  try {
    const reqUrl = new URL(request.url);
    const isLocalhost = reqUrl.hostname === "localhost" || reqUrl.hostname === "127.0.0.1";

    // Verify Turnstile security token
    const verification = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ secret, response: body.token }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!verification.ok) {
      console.error("Turnstile siteverify HTTP error:", verification.status);
      return reply("Security check unavailable. Try again.", 503);
    }
    const result = await verification.json();
    const hostnameValid = isLocalhost || result.hostname === reqUrl.hostname;

    if (result.success !== true || result.action !== "contact" || !hostnameValid) {
      // In local testing, if using test keys or bypass, log cleanly
      if (isLocalhost && body.token === "test-bypass") {
        // allow test bypass in local development
      } else {
        console.error("Turnstile verification rejected:", {
          success: result.success,
          action: result.action,
          resultHostname: result.hostname,
          reqHostname: reqUrl.hostname,
          errorCodes: result["error-codes"],
        });
        return reply("Security check failed. Try again.", 400);
      }
    }

    const reservation = await reserveContact(email);
    if (!reservation) return reply("One message per email address every 24 hours.", 429);
    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: { "api-key": apiKey, "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        sender: { name: "Portfolio", email: sender },
        to: [{ email: portfolioContacts.email, name: "Kenneth Bitun" }],
        replyTo: { email, name },
        ...formatContactEmail(name, email, message),
      }),
      signal: AbortSignal.timeout(15_000),
    });
    if (!response.ok) {
      const errText = await response.text().catch(() => "");
      console.error("Brevo API error:", response.status, errText);
      await reservation.release();

      if (response.status === 429) {
        return reply("Messaging is busy. Try again later.", 502);
      }
      if (response.status === 401 || response.status === 403) {
        console.error("Brevo rejected request (IP restriction or unauthorized key). Check https://app.brevo.com/security/authorised_ips");
        return reply("Email delivery service is currently unauthorized. Please email directly at " + portfolioContacts.email, 502);
      }
      return reply("Message could not be sent. Try again later or use the email link below.", 502);
    }
    const sent = await response.json();
    if (typeof sent.messageId !== "string" || !sent.messageId) return reply("Delivery could not be confirmed. Use the email link below.", 502);
    try { await reservation.accepted(); } catch { /* Existing 24-hour lock remains. */ }
    return Response.json({ accepted: true }, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    console.error("Contact API uncaught exception:", err);
    return reply("Delivery could not be confirmed. Try again later or use the email link below.", 502);
  }
}
