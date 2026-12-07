import type { VercelRequest, VercelResponse } from "@vercel/node";
import nodemailer from "nodemailer";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Light rate limit: a warm function instance remembers recent senders for ten minutes.
const recent = new Map<string, number[]>();
const WINDOW = 10 * 60 * 1000, LIMIT = 3;

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  const { name, email, message, company } = (req.body ?? {}) as Record<string, unknown>;

  // Bots fill the hidden "company" field; pretend success and send nothing.
  if (typeof company === "string" && company.trim()) {
    res.status(200).json({ ok: true });
    return;
  }

  const ip = String(req.headers["x-forwarded-for"] ?? "").split(",")[0].trim() || "unknown";
  const now = Date.now();
  const hits = (recent.get(ip) ?? []).filter((t) => now - t < WINDOW);
  if (hits.length >= LIMIT) {
    res.status(429).json({ error: "That’s a few messages in a row. Please wait a few minutes, or email me directly." });
    return;
  }

  if (
    typeof name !== "string" || !name.trim() ||
    typeof email !== "string" || !EMAIL_RE.test(email) ||
    typeof message !== "string" || !message.trim()
  ) {
    res.status(400).json({ error: "Please provide a valid name, email, and message." });
    return;
  }

  const GMAIL_USER = process.env.GMAIL_USER;
  const GMAIL_APP_PASSWORD = process.env.GMAIL_APP_PASSWORD;

  if (!GMAIL_USER || !GMAIL_APP_PASSWORD) {
    res.status(500).json({ error: "Email isn't configured on the server yet." });
    return;
  }

  hits.push(now);
  recent.set(ip, hits);

  const safeName = name.trim().replace(/[\r\n]+/g, " ").slice(0, 200);
  const safeMessage = message.trim().slice(0, 5000);

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: { user: GMAIL_USER, pass: GMAIL_APP_PASSWORD.replace(/s+/g, "") },
  });

  const first = safeName.split(" ")[0];
  const when = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" }).format(new Date());

  try {
    // 1. To me: who wrote, what they said, and Reply goes straight back to them.
    await transporter.sendMail({
      from: `"Portfolio contact" <${GMAIL_USER}>`,
      to: GMAIL_USER,
      replyTo: { name: safeName, address: email },
      subject: `New message from ${safeName} via your portfolio`,
      text: `${safeName} <${email}> wrote on ${when} IST:

${safeMessage}

Hit Reply to answer them directly.`,
      html: shell(`
        <p style="margin:0 0 6px;font:600 12px/1 monospace;letter-spacing:.12em;text-transform:uppercase;color:#ff5a1f">New message</p>
        <h1 style="margin:0 0 18px;font:700 24px/1.25 Arial,sans-serif;color:#141412">${esc(safeName)} wants to talk</h1>
        <table role="presentation" style="width:100%;border-collapse:collapse;margin:0 0 18px;font:14px/1.5 Arial,sans-serif;color:#141412">
          <tr><td style="padding:6px 0;color:#6b685f;width:70px">From</td><td style="padding:6px 0"><b>${esc(safeName)}</b></td></tr>
          <tr><td style="padding:6px 0;color:#6b685f">Email</td><td style="padding:6px 0"><a href="mailto:${esc(email)}" style="color:#c2321b">${esc(email)}</a></td></tr>
          <tr><td style="padding:6px 0;color:#6b685f">Sent</td><td style="padding:6px 0">${when} IST</td></tr>
        </table>
        <div style="padding:18px 20px;background:#f4f1ea;border-left:3px solid #ff5a1f;border-radius:8px;font:15px/1.6 Arial,sans-serif;color:#141412;white-space:pre-wrap">${esc(safeMessage)}</div>
        <p style="margin:22px 0 0"><a href="mailto:${esc(email)}?subject=${encodeURIComponent("Re: your message on my portfolio")}" style="display:inline-block;padding:12px 20px;background:#141412;color:#fff;border-radius:999px;font:600 14px Arial,sans-serif;text-decoration:none">Reply to ${esc(first)}</a></p>`),
    });

    // 2. To the sender: a receipt so they know it landed and what happens next.
    await transporter.sendMail({
      from: `"Vraj Shah" <${GMAIL_USER}>`,
      to: { name: safeName, address: email },
      replyTo: GMAIL_USER,
      subject: "Got your message, I’ll get back to you soon",
      text: `Hi ${first},

Thanks for reaching out through my portfolio. Your message reached me, and I'll read it properly and reply personally, usually within a day or two.

What you sent:

${safeMessage}

If it's urgent, just reply to this email.

Vraj Shah
https://portfolio-vraj-shah.vercel.app`,
      html: shell(`
        <p style="margin:0 0 6px;font:600 12px/1 monospace;letter-spacing:.12em;text-transform:uppercase;color:#ff5a1f">Message received</p>
        <h1 style="margin:0 0 16px;font:700 24px/1.25 Arial,sans-serif;color:#141412">Thanks, ${esc(first)}. It’s with me.</h1>
        <p style="margin:0 0 14px;font:15px/1.65 Arial,sans-serif;color:#141412">Your message reached my inbox. I’ll read it properly and reply to you personally, usually within a day or two.</p>
        <p style="margin:0 0 8px;font:13px/1.5 Arial,sans-serif;color:#6b685f">What you sent on ${when} IST:</p>
        <div style="padding:16px 18px;background:#f4f1ea;border-radius:8px;font:14px/1.6 Arial,sans-serif;color:#3a3833;white-space:pre-wrap">${esc(safeMessage)}</div>
        <p style="margin:20px 0 0;font:15px/1.65 Arial,sans-serif;color:#141412">If it’s urgent, just reply to this email.</p>
        <p style="margin:22px 0 0;font:15px/1.5 Arial,sans-serif;color:#141412"><b>Vraj Shah</b><br><span style="color:#6b685f">Software, full-stack, mobile and AI engineer</span></p>
        <p style="margin:18px 0 0"><a href="https://portfolio-vraj-shah.vercel.app" style="display:inline-block;padding:11px 18px;background:#ff5a1f;color:#141412;border-radius:999px;font:600 14px Arial,sans-serif;text-decoration:none">See my work</a></p>`),
    });

    res.status(200).json({ ok: true });
  } catch (err) {
    console.error("Contact form email failed:", err);
    res.status(502).json({ error: "Couldn't send that just now — please email me directly instead." });
  }
}

function esc(s: string) {
  return s.replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]!);
}

// One plain, email-client-safe card used by both emails.
function shell(inner: string) {
  return `<!doctype html><html><body style="margin:0;padding:28px 12px;background:#0e0e0c">
<div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden">
  <div style="padding:18px 28px;background:#141412;font:700 15px/1 Arial,sans-serif;color:#fff;letter-spacing:.02em">VRAJ <span style="color:#ff5a1f">SHAH</span></div>
  <div style="padding:28px">${inner}</div>
</div></body></html>`;
}
