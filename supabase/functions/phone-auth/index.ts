// Phone-number accounts for people without email.
// A phone account is an ordinary Supabase user whose login is "<254…>@phone.duka.invalid".
// The ".invalid" domain can never receive mail, and the account is created already confirmed,
// so no email or SMS is ever sent. The app turns a typed phone number into that login.
// Because the number is not proven, a phone login never claims staff invites automatically:
// staff with a phone login join with the owner's 6-digit join code (public.join_shop).
//
//   POST {action:"signup", phone, password}            → anyone (rate-limited per IP)
//   POST {action:"reset",  phone, password}  + admin JWT → platform admin sets a new password
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const env = (k: string) => Deno.env.get(k) ?? "";
const DOMAIN = "phone.duka.invalid";
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

// Kenyan mobile numbers: 07xx/01xx, 7xx/1xx, 2547xx/2541xx, +254… → 2547XXXXXXXX
export function msisdn(v: unknown): string | null {
  const d = String(v ?? "").replace(/[\s\-()]/g, "").replace(/^\+/, "");
  if (/^254[17]\d{8}$/.test(d)) return d;
  if (/^0[17]\d{8}$/.test(d)) return "254" + d.slice(1);
  if (/^[17]\d{8}$/.test(d)) return "254" + d;
  return null;
}

// Simple per-instance limit: at most 5 sign-ups per IP per hour.
const hits = new Map<string, number[]>();
function limited(ip: string): boolean {
  const now = Date.now(), list = (hits.get(ip) ?? []).filter((t) => now - t < 3600_000);
  if (list.length >= 5) { hits.set(ip, list); return true; }
  list.push(now); hits.set(ip, list); return false;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  let body: { action?: string; phone?: string; password?: string };
  try { body = await req.json(); } catch { return json({ error: "Bad request" }, 400); }
  const m = msisdn(body.phone), pw = String(body.password ?? "");
  if (!m) return json({ error: "Enter a Kenyan mobile number, like 0712 345 678" }, 400);
  if (pw.length < 8 || pw.length > 72) return json({ error: "Password must be 8 or more characters" }, 400);
  const email = `${m}@${DOMAIN}`;
  const admin = createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), { auth: { persistSession: false } });

  if (body.action === "signup") {
    const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
    if (limited(ip)) return json({ error: "Too many new accounts from this network. Try again in an hour." }, 429);
    // Shared limit across all instances: at most 60 new phone accounts per hour.
    const { data: recent } = await admin.rpc("svc_phone_signups_last_hour");
    if ((recent as number) >= 60) return json({ error: "Many people are signing up right now. Please try again in a few minutes." }, 429);
    const { error } = await admin.auth.admin.createUser({
      email, password: pw, email_confirm: true, user_metadata: { phone: "0" + m.slice(3), login: "phone" },
    });
    if (error) {
      if (/already|registered|exists/i.test(error.message)) return json({ error: "This phone number already has an account. Tap Log in.", code: "exists" }, 409);
      return json({ error: error.message }, 400);
    }
    return json({ ok: true });
  }

  if (body.action === "reset") {
    const jwt = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
    const asCaller = createClient(env("SUPABASE_URL"), env("SUPABASE_ANON_KEY"), {
      auth: { persistSession: false }, global: { headers: { Authorization: `Bearer ${jwt}` } },
    });
    const { data: isAdmin } = await asCaller.rpc("am_i_admin");
    if (isAdmin !== true) return json({ error: "Only the Duka admin can reset passwords" }, 403);
    const { data: id, error: findErr } = await admin.rpc("svc_user_by_email", { p_email: email });
    if (findErr) return json({ error: findErr.message }, 400);
    if (!id) return json({ error: "No account with that phone number" }, 404);
    const { error } = await admin.auth.admin.updateUserById(id as string, { password: pw });
    if (error) return json({ error: error.message }, 400);
    return json({ ok: true });
  }

  return json({ error: "Unknown action" }, 400);
});
