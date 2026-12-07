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
  const sentAt = new Date(), tz = "Asia/Kolkata";
  const when = `${new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: tz }).format(sentAt)}, ${new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: tz }).format(sentAt)}`;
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
            ${row("Email", `<a href="mailto:${esc(email)}" class="e-link" style="color:${RUST};text-decoration:underline">${esc(email)}</a>`)}
            ${row("Sent", `${when} IST`)}
          </table>
          ${quote(safeMessage, true)}
          <table role="presentation" cellpadding="0" cellspacing="0" style="margin:24px 0 0"><tr>
            <td>${button(`mailto:${esc(email)}?subject=${encodeURIComponent("Re: your message on my portfolio")}`, `Reply to ${esc(first)}`, ORANGE, INK)}</td>
          </tr></table>`,
        footer: `Sent from the contact form on <a href="${SITE}" class="e-muted" style="color:${MUTED}">portfolio-vraj-shah.vercel.app</a>. Replying goes straight to ${esc(first)}.`,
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
          <p class="e-ink" style="margin:0 0 18px;font:15px/1.65 ${SANS};color:${INK}">Your message reached my inbox. I’ll read it properly and reply to you personally, usually within a day or two. If it’s urgent, just reply to this email.</p>
          <p class="e-muted" style="margin:0 0 8px;font:12px/1.5 ${MONO};letter-spacing:.06em;text-transform:uppercase;color:${MUTED}">What you sent · ${when} IST</p>
          ${quote(safeMessage, false)}
          <p class="e-ink" style="margin:26px 0 0;font:15px/1.5 ${SANS};color:${INK}"><b>Vraj Shah</b><br><span class="e-muted" style="color:${MUTED}">Software, full-stack, mobile and AI engineer · VIT Bhopal ’27</span></p>
          <p class="e-muted" style="margin:22px 0 10px;font:12px/1.5 ${MONO};letter-spacing:.06em;text-transform:uppercase;color:${MUTED}">While you wait</p>
          <div style="line-height:1">${[
            button(`${SITE}/#work`, "Projects", ORANGE, INK),
            button(`${SITE}/Vraj_Shah_Resume.pdf`, "Résumé", INK, "#ffffff", "e-btn-ink"),
            button("https://github.com/Vraj26shah", "GitHub", SOFT, INK, "e-btn-soft"),
            button("https://www.linkedin.com/in/vraj1", "LinkedIn", SOFT, INK, "e-btn-soft"),
          ].map((btn) => `<span style="display:inline-block;margin:0 8px 8px 0">${btn}</span>`).join("")}</div>`,
        footer: `You’re getting this because you wrote to me through <a href="${SITE}" class="e-muted" style="color:${MUTED}">my portfolio</a>. Nothing else will be sent unless you reply.`,
      }),
    });

    res.status(200).json({ ok: true });
  } catch (err) {
    console.error("Contact form email failed:", err);
    res.status(502).json({ error: "Couldn't send that just now — please email me directly instead." });
  }
}

const SITE = "https://portfolio-vraj-shah.vercel.app";
const INK = "#141412", MUTED = "#6b685f", ORANGE = "#ff5a1f", RUST = "#c2321b";
// light: warm paper, not white. Dark mode (system setting) is handled by the classes in shell().
const CARD = "#fbf8f2", OUTER = "#ece6da", QUOTE = "#f1ebdf", LINE = "#e6dfd1", FOOT = "#f4efe5", SOFT = "#e9e2d4";
const SANS = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const MONO = "ui-monospace,SFMono-Regular,Menlo,Consolas,monospace";

function esc(s: string) {
  return s.replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]!);
}

const h1 = (t: string) => `<h1 class="e-ink" style="margin:0 0 18px;font:800 26px/1.2 ${SANS};letter-spacing:-.02em;color:${INK}">${t}</h1>`;

const row = (k: string, v: string) =>
  `<tr><td width="72" class="e-muted e-line" style="padding:7px 0;border-bottom:1px solid ${LINE};color:${MUTED};vertical-align:top">${k}</td><td class="e-ink e-line" style="padding:7px 0;border-bottom:1px solid ${LINE};color:${INK}">${v}</td></tr>`;

const quote = (m: string, accent: boolean) =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:separate"><tr><td class="e-quote" style="padding:18px 20px;background:${QUOTE};border-radius:10px;${accent ? `border-left:4px solid ${ORANGE};` : ""}font:15px/1.65 ${SANS};color:${INK};white-space:pre-wrap">${esc(m)}</td></tr></table>`;

const button = (href: string, label: string, bg: string, fg: string, cls = "") =>
  `<a href="${href}" class="${cls}" style="display:inline-block;padding:12px 20px;background:${bg};color:${fg};border-radius:999px;font:700 14px/1 ${SANS};text-decoration:none;white-space:nowrap">${label}</a>`;

// One email-client-safe layout (tables, inline styles) used by both emails. Light by default, in the
// site's warm paper tones; a dark version follows the reader's system theme where the mail app allows it.
const DARK = `
  :root { color-scheme: light dark; supported-color-schemes: light dark; }
  @media (prefers-color-scheme: dark) {
    .e-outer { background: #0b0b0a !important; }
    .e-card { background: #171614 !important; }
    .e-ink { color: #f4f1ea !important; }
    .e-muted { color: #a29d91 !important; }
    .e-link { color: #ff7a45 !important; }
    .e-line { border-color: #2b2925 !important; }
    .e-quote { background: #222019 !important; color: #f4f1ea !important; }
    .e-foot { background: #121110 !important; border-color: #2b2925 !important; color: #a29d91 !important; }
    .e-btn-ink { background: #f4f1ea !important; color: #141412 !important; }
    .e-btn-soft { background: #2b2925 !important; color: #f4f1ea !important; }
  }
  [data-ogsc] .e-outer { background: #0b0b0a !important; }
  [data-ogsc] .e-card { background: #171614 !important; }
  [data-ogsc] .e-ink, [data-ogsc] .e-quote { color: #f4f1ea !important; }
  [data-ogsc] .e-muted, [data-ogsc] .e-foot { color: #a29d91 !important; }
  [data-ogsb] .e-quote { background: #222019 !important; }
  [data-ogsb] .e-foot { background: #121110 !important; }
  @media (max-width: 480px) { .e-pad { padding-left: 20px !important; padding-right: 20px !important; } }
`;

function shell({ preheader, kicker, body, footer }: { preheader: string; kicker: string; body: string; footer: string }) {
  return `<!doctype html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light dark"><meta name="supported-color-schemes" content="light dark">
<style>${DARK}</style></head>
<body class="e-outer" style="margin:0;padding:0;background:${OUTER}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">${esc(preheader)}&#8199;&#65279;&#847;&#8199;&#65279;&#847;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="e-outer" style="background:${OUTER}"><tr><td align="center" style="padding:28px 12px">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="e-card" style="max-width:580px;background:${CARD};border-radius:18px;overflow:hidden;box-shadow:0 1px 0 rgba(0,0,0,.04),0 18px 40px -24px rgba(20,20,18,.35)">
    <tr><td class="e-pad" style="padding:20px 30px;background:${INK}">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
        <td style="font:900 16px/1 ${SANS};letter-spacing:.04em;color:#ffffff">VRAJ <span style="color:${ORANGE}">SHAH</span></td>
        <td align="right" style="font:600 11px/1 ${MONO};letter-spacing:.12em;text-transform:uppercase;color:${ORANGE}">${esc(kicker)}</td>
      </tr></table>
    </td></tr>
    <tr><td style="height:4px;background:${ORANGE};font-size:0;line-height:0">&nbsp;</td></tr>
    <tr><td class="e-pad" style="padding:30px 30px 32px">${body}</td></tr>
    <tr><td class="e-pad e-foot" style="padding:16px 30px 20px;background:${FOOT};border-top:1px solid ${LINE};font:12px/1.6 ${SANS};color:${MUTED}">${footer}</td></tr>
  </table>
</td></tr></table>
</body></html>`;
}
