import React, { useState } from "react";
import { track } from "../lib/track";

const ENV = (import.meta.env ?? {}) as Record<string, string | undefined>;
/** The Kit form id. Without it the signup is hidden everywhere. */
export const SIGNUP_ON = Boolean(ENV.VITE_KIT_FORM_ID);
export const X_URL = "https://x.com/0xsaint_";

type Source = "copy" | "footer" | "search" | "effect-page" | "landing-updates";

/** "Get new effects by email". Kit sends a confirmation email; nothing is stored in the browser. */
export function Signup({ source, title, compact = false, hideTitle = false }: { source: Source; title?: string; compact?: boolean; hideTitle?: boolean }) {
  const [email, setEmail] = useState("");
  const [trap, setTrap] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");
  if (!SIGNUP_ON) return null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (state === "busy") return;
    setState("busy");
    try {
      const r = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, source, website: trap }),
      });
      const b = (await r.json().catch(() => ({}))) as { message?: string };
      if (r.ok) {
        setState("done");
        track("signup_submit", { source });
      } else {
        setState("error");
        setMsg(b.message ?? "Signup failed. Please try again later.");
      }
    } catch {
      setState("error");
      setMsg("Signup failed. Please try again later.");
    }
  };

  if (state === "done") {
    return (
      <div className={"signup" + (compact ? " compact" : "")} role="status">
        <b>Check your inbox.</b> <span className="muted">Confirm the email and you're on the list.</span>
      </div>
    );
  }
  return (
    <form className={"signup" + (compact ? " compact" : "")} onSubmit={submit} onMouseDown={(e) => e.stopPropagation()}>
      {!hideTitle && (
        <div className="signup-t">
          <b>{title ?? "Get new effects by email"}</b>
          {!compact && <span className="muted">A short note when new effects land. No spam, unsubscribe any time.</span>}
        </div>
      )}
      <div className="signup-row">
        <input type="email" required placeholder="you@example.com" aria-label="Email address" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        <input className="signup-trap" tabIndex={-1} aria-hidden="true" autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} name="website" />
        <button className="btn primary" type="submit" disabled={state === "busy"}>
          {state === "busy" ? "Sending…" : "Subscribe"}
        </button>
      </div>
      {state === "error" && <span className="signup-err" role="alert">{msg}</span>}
    </form>
  );
}

export function ContactLink({ surface, className, children }: { surface: string; className?: string; children: React.ReactNode }) {
  return (
    <a className={className} href={X_URL} target="_blank" rel="noopener noreferrer"
      onClick={() => track("talk_click", { surface, path: location.pathname })}>
      {children}
    </a>
  );
}

/** Soft contact line for custom work. No prices. */
export function TalkToMe({ surface }: { surface: string }) {
  return (
    <p className="talk">
      Have an idea or need a custom effect?{" "}
      <ContactLink surface={surface}>Talk to me</ContactLink>
    </p>
  );
}
