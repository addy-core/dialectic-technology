import type { APIRoute } from "astro";
import { validate } from "../lib/enquiry";


const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const MAX_BYTES = 20_000;
// Per process. Behind several instances, put a shared limit at the proxy too.
const hits = new Map<string, number[]>();

function limited(key: string): boolean {
  const now = Date.now();
  if (hits.size > 5000) for (const [k, v] of hits) if ((v.at(-1) ?? 0) < now - WINDOW_MS) hits.delete(k);
  const recent = (hits.get(key) ?? []).filter((t) => t > now - WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) return true;
  recent.push(now);
  hits.set(key, recent);
  return false;
}

const reply = (status: number, body: object) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

export const POST: APIRoute = async ({ request }) => {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? new URL(request.url).host;
  let sameOrigin = false;
  try {
    sameOrigin = origin !== null && new URL(origin).host === host;
  } catch {
    sameOrigin = false;
  }
  if (!sameOrigin) return reply(403, { error: "origin" });
  if (!request.headers.get("content-type")?.startsWith("application/json")) return reply(415, { error: "type" });

  const text = await request.text();
  if (text.length > MAX_BYTES) return reply(413, { error: "size" });
  let input: unknown;
  try {
    input = JSON.parse(text);
  } catch {
    return reply(400, { error: "json" });
  }
  if (typeof input !== "object" || input === null || Array.isArray(input)) return reply(400, { error: "json" });
  const fields = input as Record<string, unknown>;

  // People never see this field. Answer as normal so a bot learns nothing.
  if (typeof fields.website === "string" && fields.website !== "") return reply(200, { ok: true });

  const { value, errors } = validate(fields);
  if (Object.keys(errors).length > 0) return reply(422, { errors });

  // The last hop is the address our own proxy saw; earlier ones can be forged.
  const ip = (process.env["NETLIFY"] || process.env["AWS_LAMBDA_FUNCTION_NAME"] ? request.headers.get("x-nf-client-connection-ip") : null) ?? request.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() ?? "local";
  if (limited(ip)) return reply(429, { error: "rate" });

  const { RESEND_API_KEY, CONTACT_TO, CONTACT_FROM, CONTACT_WEBHOOK_URL } = process.env;
  const signal = AbortSignal.timeout(10_000);
  try {
    let sent: Response;
    if (RESEND_API_KEY && CONTACT_TO && CONTACT_FROM) {
      sent = await fetch("https://api.resend.com/emails", {
        method: "POST",
        signal,
        headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: CONTACT_FROM,
          to: [CONTACT_TO],
          reply_to: value.email,
          subject: `Website enquiry: ${value.topic}`,
          text: `Name: ${value.name}\nEmail: ${value.email}\nCompany: ${value.firm || "Not given"}\nAbout: ${value.topic}\n\n${value.message}`,
        }),
      });
    } else if (CONTACT_WEBHOOK_URL) {
      sent = await fetch(CONTACT_WEBHOOK_URL, {
        method: "POST",
        signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(value),
      });
    } else {
      return reply(503, { error: "not-configured" });
    }
    if (!sent.ok) {
      console.error("contact: delivery refused with status", sent.status);
      return reply(502, { error: "delivery" });
    }
    return reply(200, { ok: true });
  } catch (e) {
    console.error("contact: delivery failed:", e instanceof Error ? e.name : "unknown");
    return reply(502, { error: "delivery" });
  }
};

export const prerender = false;
