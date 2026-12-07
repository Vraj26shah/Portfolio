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

    // Hits the Vercel serverless function at /api/contact, which holds the
    // Gmail App Password server-side and sends both the owner notification
    // and the visitor confirmation. Only works when deployed on Vercel (or
    // running `vercel dev` locally) — a plain `vite` dev server has no /api.
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 15000);
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message, company: trap }),
        signal: ctrl.signal,
      }).finally(() => clearTimeout(timer));

      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.error ?? "Request failed");
      }

      setStatus("success");
    } catch (err) {
      setStatus("error");
      const why = err instanceof Error && err.name !== "AbortError" && err.message !== "Failed to fetch" && err.message !== "Request failed" ? err.message : "The form couldn’t reach the server.";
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
