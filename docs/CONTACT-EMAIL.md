# Contact email delivery

The Connect form posts to `/api/contact`. The server sends HTML with a plain-text fallback through Brevo under the sender name Portfolio. The email uses an unboxed white layout with a compact Portfolio / Connect header, sender block, spacious message, and manual Draft reply action. No automatic replies are sent. Visitor email is Reply-To, never the sender or recipient. Brevo processes email content; Cloudflare processes verification. Upstash stores only HMAC-derived email keys and random reservation identifiers, never message bodies or raw addresses.

## Setup

1. Create a Brevo transactional API key and verify a sender (authenticate its domain where available). Ensure transactional sending is enabled for the account.
2. Create a Cloudflare Turnstile widget with the portfolio hostname allowed. Add localhost for local testing if needed.
3. Set BREVO_API_KEY, BREVO_SENDER_EMAIL, TURNSTILE_SECRET_KEY and NEXT_PUBLIC_TURNSTILE_SITE_KEY privately in local/deployment environment settings. Use .env.example for names only; never commit values or share them in chat.
4. Create an Upstash Redis database. Set UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN (read/write), and CONTACT_RATE_LIMIT_SECRET (a private random 32-byte secret) in the server environment. Keep the same secret across deployments.
5. Set NEXT_PUBLIC_SITE_URL to the public origin. Rebuild after setting the public widget key, then restart the server.
5. Send one real enquiry and confirm it appears in Brevo transactional logs and the recipient inbox. API acceptance does not guarantee inbox delivery.

The endpoint fails closed with 503 if delivery/security settings are missing. It rejects invalid bodies, oversized requests, cross-origin submissions, obvious junk, honeypot entries, and invalid/replayed Turnstile tokens. Success requires a Brevo messageId. Duplicate clicks are blocked during a request. Atomic Upstash reservations allow one message per normalized email address per rolling 24 hours, refreshed on Brevo acceptance. Explicit provider rejection releases the reservation; ambiguous network results retain it to prevent duplicates. The limit survives restarts and multiple instances, but does not establish a unique person: another email address can bypass it. Configure deployment/WAF IP rate limits as additional protection. Missing Redis settings block delivery. Keep provider quota alerts enabled. Never disable bot checks to obtain unlimited sending.

Brevo API reference: https://developers.brevo.com/reference/send-transac-email

No live delivery is verified until real private credentials and an approved sender are configured. Automated mocked-provider tests validate request handling, not actual email delivery.
