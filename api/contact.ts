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
    auth: { user: GMAIL_USER, pass: GMAIL_APP_PASSWORD.replace(/\s+/g, "") },
  });

  const first = safeName.split(" ")[0];
  const when = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" }).format(new Date());
  const preview = safeMessage.replace(/\s+/g, " ").slice(0, 110);

  try {
    // 1. To me: who wrote, what they said, and Reply goes straight back to them.
    await transporter.sendMail({
      from: `"Portfolio contact" <${GMAIL_USER}>`,
      to: GMAIL_USER,
      replyTo: { name: safeName, address: email },
      subject: `New message from ${safeName} via your portfolio`,
      text: `${safeName} <${email}> wrote on ${when} IST:\n\n${safeMessage}\n\nHit Reply to answer them directly.`,
      html: shell({
        preheader: `${safeName}: ${preview}`,
        kicker: "New message",
        body: `
          ${h1(`${esc(safeName)} wants to talk`)}
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 20px;border-collapse:collapse;font:14px/1.5 ${SANS};color:${INK}">
            ${row("From", `<b>${esc(safeName)}</b>`)}
            ${row("Email", `<a href="mailto:${esc(email)}" style="color:${RUST};text-decoration:underline">${esc(email)}</a>`)}
            ${row("Sent", `${when} IST`)}
          </table>
          ${quote(safeMessage, true)}
          <table role="presentation" cellpadding="0" cellspacing="0" style="margin:24px 0 0"><tr>
            <td>${button(`mailto:${esc(email)}?subject=${encodeURIComponent("Re: your message on my portfolio")}`, `Reply to ${esc(first)}`, INK, "#ffffff")}</td>
          </tr></table>`,
        footer: `Sent from the contact form on <a href="${SITE}" style="color:${MUTED}">portfolio-vraj-shah.vercel.app</a>. Replying goes straight to ${esc(first)}.`,
      }),
    });

    // 2. To the sender: a receipt so they know it landed and what happens next.
    await transporter.sendMail({
      from: `"Vraj Shah" <${GMAIL_USER}>`,
      to: { name: safeName, address: email },
      replyTo: GMAIL_USER,
      subject: "Got your message, I’ll get back to you soon",
      text: `Hi ${first},\n\nThanks for reaching out through my portfolio. Your message reached me, and I'll read it properly and reply personally, usually within a day or two.\n\nWhat you sent:\n\n${safeMessage}\n\nIf it's urgent, just reply to this email.\n\nVraj Shah\n${SITE}`,
      html: shell({
        preheader: "Your message reached me. I’ll reply personally, usually within a day or two.",
        kicker: "Message received",
        body: `
          ${h1(`Thanks, ${esc(first)}. It’s with me.`)}
          <p style="margin:0 0 18px;font:15px/1.65 ${SANS};color:${INK}">Your message reached my inbox. I’ll read it properly and reply to you personally, usually within a day or two. If it’s urgent, just reply to this email.</p>
          <p style="margin:0 0 8px;font:12px/1.5 ${MONO};letter-spacing:.06em;text-transform:uppercase;color:${MUTED}">What you sent · ${when} IST</p>
          ${quote(safeMessage, false)}
          <p style="margin:26px 0 0;font:15px/1.5 ${SANS};color:${INK}"><b>Vraj Shah</b><br><span style="color:${MUTED}">Software, full-stack, mobile and AI engineer · VIT Bhopal ’27</span></p>
          <p style="margin:22px 0 10px;font:12px/1.5 ${MONO};letter-spacing:.06em;text-transform:uppercase;color:${MUTED}">While you wait</p>
          <div style="line-height:1">${[
            button(`${SITE}/#work`, "Projects", ORANGE, INK),
            button(`${SITE}/Vraj_Shah_Resume.pdf`, "Résumé", INK, "#ffffff"),
            button("https://github.com/Vraj26shah", "GitHub", "#ece7dc", INK),
            button("https://www.linkedin.com/in/vraj1", "LinkedIn", "#ece7dc", INK),
          ].map((btn) => `<span style="display:inline-block;margin:0 8px 8px 0">${btn}</span>`).join("")}</div>`,
        footer: `You’re getting this because you wrote to me through <a href="${SITE}" style="color:${MUTED}">my portfolio</a>. Nothing else will be sent unless you reply.`,
      }),
    });

    res.status(200).json({ ok: true });
  } catch (err) {
    console.error("Contact form email failed:", err);
    res.status(502).json({ error: "Couldn't send that just now — please email me directly instead." });
  }
}

const SITE = "https://portfolio-vraj-shah.vercel.app";
const INK = "#141412", MUTED = "#6b685f", ORANGE = "#ff5a1f", RUST = "#c2321b", PAPER = "#f4f1ea";
const SANS = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const MONO = "ui-monospace,SFMono-Regular,Menlo,Consolas,monospace";

function esc(s: string) {
  return s.replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]!);
}

const h1 = (t: string) => `<h1 style="margin:0 0 18px;font:800 26px/1.2 ${SANS};letter-spacing:-.02em;color:${INK}">${t}</h1>`;

const row = (k: string, v: string) =>
  `<tr><td width="72" style="padding:7px 0;border-bottom:1px solid #eee9df;color:${MUTED};vertical-align:top">${k}</td><td style="padding:7px 0;border-bottom:1px solid #eee9df">${v}</td></tr>`;

const quote = (m: string, accent: boolean) =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:separate"><tr><td style="padding:18px 20px;background:${PAPER};border-radius:10px;${accent ? `border-left:4px solid ${ORANGE};` : ""}font:15px/1.65 ${SANS};color:${INK};white-space:pre-wrap">${esc(m)}</td></tr></table>`;

const button = (href: string, label: string, bg: string, fg: string) =>
  `<a href="${href}" style="display:inline-block;padding:12px 20px;background:${bg};color:${fg};border-radius:999px;font:700 14px/1 ${SANS};text-decoration:none;white-space:nowrap">${label}</a>`;

// One email-client-safe layout (tables, inline styles) used by both emails.
function shell({ preheader, kicker, body, footer }: { preheader: string; kicker: string; body: string; footer: string }) {
  return `<!doctype html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"></head>
<body style="margin:0;padding:0;background:#0e0e0c">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">${esc(preheader)}&#8199;&#65279;&#847;&#8199;&#65279;&#847;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#0e0e0c"><tr><td align="center" style="padding:32px 12px">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:580px;background:#ffffff;border-radius:18px;overflow:hidden">
    <tr><td style="padding:20px 30px;background:${INK}">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
        <td style="font:900 16px/1 ${SANS};letter-spacing:.04em;color:#ffffff">VRAJ <span style="color:${ORANGE}">SHAH</span></td>
        <td align="right" style="font:600 11px/1 ${MONO};letter-spacing:.12em;text-transform:uppercase;color:${ORANGE}">${esc(kicker)}</td>
      </tr></table>
    </td></tr>
    <tr><td style="height:4px;background:${ORANGE};font-size:0;line-height:0">&nbsp;</td></tr>
    <tr><td style="padding:30px 30px 32px">${body}</td></tr>
    <tr><td style="padding:16px 30px 20px;background:#faf8f3;border-top:1px solid #eee9df;font:12px/1.6 ${SANS};color:${MUTED}">${footer}</td></tr>
  </table>
</td></tr></table>
</body></html>`;
}
