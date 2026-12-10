/**
 * Email signup for new effects. Forwards the address to a Kit (ConvertKit) form, so Kit sends
 * the confirmation email and holds the list. No API key: it posts to the form's public endpoint.
 *
 * Config: VITE_KIT_FORM_ID (the number in the form's embed URL). Without it the signup is hidden
 * in the gallery and this endpoint answers 503.
 * Accepts JSON ({email, source}) from the gallery, or a plain HTML form post from the static pages,
 * which is redirected back with ?subscribed=1. Logs a `signup` event with the source only, never the address.
 */
import { waitUntil } from "@vercel/functions";

const FORM = process.env.KIT_FORM_ID ?? process.env.VITE_KIT_FORM_ID;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const SOURCES = new Set(["copy", "footer", "search", "effect-page", "landing-updates", "static"]);

function capture(event: string, props: Record<string, unknown>, request: Request) {
  const key = process.env.POSTHOG_KEY ?? process.env.VITE_POSTHOG_KEY;
  if (!key) return;
  const host = process.env.POSTHOG_HOST ?? "https://us.i.posthog.com";
  waitUntil(
    fetch(`${host}/i/v0/e/`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        api_key: key,
        event,
        distinct_id: "signup",
        properties: { ...props, country: request.headers.get("x-vercel-ip-country"), $process_person_profile: false },
      }),
    }).catch(() => undefined),
  );
}

export async function POST(request: Request): Promise<Response> {
  const isForm = !(request.headers.get("content-type") ?? "").includes("application/json");
  let email = "";
  let source = "static";
  let trap = "";
  let back = "/";
  try {
    if (isForm) {
      const f = await request.formData();
      email = String(f.get("email") ?? "");
      source = String(f.get("source") ?? "static");
      trap = String(f.get("website") ?? "");
      back = String(f.get("back") ?? "/");
    } else {
      const b = (await request.json()) as Record<string, unknown>;
      email = String(b.email ?? "");
      source = String(b.source ?? "");
      trap = String(b.website ?? "");
    }
  } catch {
    return reply(isForm, back, 400, "Bad request");
  }
  email = email.trim().toLowerCase();
  if (!SOURCES.has(source)) source = "other";
  if (!back.startsWith("/") || back.startsWith("//")) back = "/";

  // Bots fill the hidden field. Pretend it worked so they don't retry.
  if (trap) return reply(isForm, back, 200, "ok");
  if (!FORM) return reply(isForm, back, 503, "Signup is not open yet");
  if (email.length > 254 || !EMAIL.test(email)) return reply(isForm, back, 400, "That email address doesn't look right");

  let ok = false;
  try {
    const r = await fetch(`https://app.kit.com/forms/${encodeURIComponent(FORM)}/subscriptions`, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded", accept: "application/json" },
      body: new URLSearchParams({ email_address: email }).toString(),
    });
    ok = r.ok;
  } catch {
    ok = false;
  }
  capture(ok ? "signup" : "signup_error", { source }, request);
  return ok ? reply(isForm, back, 200, "ok") : reply(isForm, back, 502, "Signup failed. Please try again later.");
}

function reply(isForm: boolean, back: string, status: number, message: string): Response {
  if (isForm) {
    const url = back + (back.includes("?") ? "&" : "?") + (status === 200 ? "subscribed=1" : "subscribed=0");
    return new Response(null, { status: 303, headers: { location: url } });
  }
  return new Response(JSON.stringify({ ok: status === 200, message }), { status, headers: { "content-type": "application/json" } });
}
