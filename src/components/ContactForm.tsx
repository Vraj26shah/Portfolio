import { useState } from "react";
import { EMAIL } from "../data";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
import { FiAlertCircle, FiCheckCircle, FiLoader, FiMail, FiSend, FiUser } from "react-icons/fi";

type Status = "idle" | "loading" | "success" | "error";

export default function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [trap, setTrap] = useState(""); // hidden field: people never fill it, bots do

  // If sending fails for any reason, this opens the visitor's own mail app with everything already written.
  const mailto = `mailto:${EMAIL}?subject=${encodeURIComponent(`Portfolio message from ${name || "a visitor"}`)}&body=${encodeURIComponent(`${message}

— ${name}${email ? ` (${email})` : ""}`)}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === "loading") return;

    if (!name.trim() || !EMAIL_RE.test(email) || !message.trim()) {
      setStatus("error");
      setErrorMsg(!name.trim() ? "Please add your name." : !EMAIL_RE.test(email) ? "That email address doesn’t look right." : "Please write a message.");
      return;
    }

    setStatus("loading");
    setErrorMsg("");

    // 1. The site's own mail function (Gmail, sends me the message and the visitor a receipt).
    // 2. If that isn't available (not configured, or down), FormSubmit delivers the same two emails.
    // 3. If both fail, the error shows a ready-written mailto link.
    try {
      const own = await post("/api/contact", { name, email, message, company: trap });
      if (own.ok) { setStatus("success"); return; }
      if (own.status === 400 || own.status === 429) throw new Error(own.error);

      const relay = await post(`https://formsubmit.co/ajax/${EMAIL}`, {
        name, email, message,
        _subject: `New message from ${name.trim()} via your portfolio`,
        _template: "table",
        _captcha: "false",
        _honey: trap,
        _autoresponse: `Hi ${name.trim().split(" ")[0]}, thanks for reaching out through my portfolio. Your message reached me, and I'll read it properly and reply to you personally, usually within a day or two. If it's urgent, just reply to this email. Vraj Shah`,
      });
      if (relay.ok) { setStatus("success"); return; }
      throw new Error("");
    } catch (err) {
      setStatus("error");
      const why = err instanceof Error && err.message ? err.message : "The form couldn’t send just now.";
      setErrorMsg(why);
    }
  };

  if (status === "success") {
    return (
      <div className="contact-form__done" role="status">
        <FiCheckCircle className="contact-form__done-icon" />
        <p>
          Thanks{name ? `, ${name}` : ""} — your message is on its way.
          {email && (
            <>
              {" "}Check <strong>{email}</strong> for a confirmation — I'll reply from there soon.
            </>
          )}
        </p>
      </div>
    );
  }

  return (
    <form className="contact-form" onSubmit={handleSubmit} noValidate>
      <div className="contact-form__row">
        <label className="contact-form__field">
          <span><FiUser /> Name</span>
          <input
            type="text"
            name="name"
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            required
          />
        </label>
        <label className="contact-form__field">
          <span><FiMail /> Your email</span>
          <input
            type="email"
            name="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@email.com"
            required
          />
        </label>
      </div>

      <label className="contact-form__field contact-form__field--message">
        <span>Message</span>
        <textarea
          name="message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="What are you building, or what role are you hiring for?"
          rows={4}
          required
        />
      </label>

      <label className="contact-form__trap" aria-hidden="true">
        Company <input tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} />
      </label>

      {status === "error" && (
        <p className="contact-form__error" role="alert">
          <FiAlertCircle /> {errorMsg}{" "}
          {errorMsg.startsWith("Please") || errorMsg.startsWith("That email") ? null : (
            <a href={mailto}>Send it from your mail app instead →</a>
          )}
        </p>
      )}

      <button className="btn btn--solid contact-form__submit" type="submit" disabled={status === "loading"}>
        {status === "loading" ? (
          <>
            <FiLoader className="contact-form__spinner" /> Sending…
          </>
        ) : (
          <>
            <FiSend /> Send message
          </>
        )}
      </button>
    </form>
  );
}

// POST JSON with a 15 s timeout; never throws, reports ok, status and any server message.
async function post(url: string, body: Record<string, string>) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 15000);
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(body),
      signal: ctrl.signal,
    });
    const data = await res.json().catch(() => null);
    // FormSubmit answers 200 with success "false" when it refuses
    const ok = res.ok && data?.success !== "false" && data?.success !== false;
    return { ok, status: res.status, error: (data?.error as string) ?? "" };
  } catch {
    return { ok: false, status: 0, error: "" };
  } finally {
    clearTimeout(timer);
  }
}
