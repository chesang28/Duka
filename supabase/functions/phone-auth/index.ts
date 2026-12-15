// Phone-number accounts for people without email.
// A phone account is an ordinary Supabase user whose login is "<254…>@phone.duka.invalid".
// The ".invalid" domain can never receive mail, and the account is created already confirmed,
// so no email or SMS is ever sent. The app turns a typed phone number into that login.
// Because the number is not proven, a phone login never claims staff invites automatically:
// staff with a phone login join with the owner's 6-digit join code (public.join_shop).
//
//   POST {action:"signup", phone, password}            → anyone (rate-limited per IP)
//   POST {action:"reset",  phone, password}  + admin JWT → platform admin sets a new password
//   POST {action:"recovery_new"}              + user JWT  → makes a new one-time recovery code (shown once)
//   POST {action:"recover", phone|email, code, password} → anyone with the right recovery code sets a new password
//   POST {action:"staff_reset", invite, password} + owner JWT → owner sets a new password for their phone-login staff
//   (only staff who joined with the join code and belong to no other owner's shop; see svc_staff_reset_target)
// Recovery codes are free (no SMS). Only a SHA-256 hash is stored; 5 wrong tries lock the code for 24 hours.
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

// Simple per-instance limits per IP per hour (sign-ups: 5, recovery tries: 10).
const hits = new Map<string, number[]>();
function limited(key: string, max = 5): boolean {
  const now = Date.now(), list = (hits.get(key) ?? []).filter((t) => now - t < 3600_000);
  if (list.length >= max) { hits.set(key, list); return true; }
  list.push(now); hits.set(key, list); return false;
}

// Recovery codes: 8 characters without look-alikes (no 0/O, 1/I/L), shown as ABCD-EFGH.
const ALPHA = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
function newCode(): string {
  // Rejection sampling: only bytes below 248 (8 × 31) are used, so every character is equally likely.
  let c = "";
  while (c.length < 8) for (const x of crypto.getRandomValues(new Uint8Array(16))) if (x < 248 && c.length < 8) c += ALPHA[x % 31];
  return c.slice(0, 4) + "-" + c.slice(4);
}
const cleanCode = (v: unknown) => String(v ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "");
async function hashCode(user: string, code: string): Promise<string> {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(user + ":" + cleanCode(code)));
  return Array.from(new Uint8Array(d), (x) => x.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  let body: { action?: string; phone?: string; email?: string; password?: string; code?: string; invite?: string };
  try { body = await req.json(); } catch { return json({ error: "Bad request" }, 400); }
  const admin = createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), { auth: { persistSession: false } });
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
  const jwt = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
  const caller = async () => { const { data } = await admin.auth.getUser(jwt); return data?.user ?? null; };
  const pw = String(body.password ?? "");
  const pwBad = pw.length < 8 || pw.length > 72;

  // ---- Logged-in user makes a new recovery code (replaces any old one). The code is returned once.
  if (body.action === "recovery_new") {
    const u = await caller();
    if (!u) return json({ error: "Not signed in" }, 401);
    const code = newCode();
    const { error } = await admin.rpc("svc_recovery_set", { p_user: u.id, p_hash: await hashCode(u.id, code) });
    if (error) return json({ error: error.message }, 400);
    return json({ ok: true, code });
  }

  // ---- Forgot password: phone number (or email) + recovery code + new password.
  if (body.action === "recover") {
    if (limited("rec:" + ip, 10)) return json({ error: "Too many tries. Wait an hour and try again." }, 429);
    if (pwBad) return json({ error: "Password must be 8 or more characters" }, 400);
    const pm = msisdn(body.phone);
    const login = pm ? `${pm}@${DOMAIN}` : String(body.email ?? body.phone ?? "").trim().toLowerCase();
    const wrong = { error: "That phone number or recovery code is not right. Check both and try again.", code: "bad" };
    if (!login || cleanCode(body.code).length !== 8) return json(wrong, 400);
    const { data: id } = await admin.rpc("svc_user_by_email", { p_email: login });
    if (!id) return json(wrong, 400);
    const { data: res, error } = await admin.rpc("svc_recovery_use", { p_user: id, p_hash: await hashCode(id as string, String(body.code)) });
    if (error) return json({ error: error.message }, 400);
    if (res === "locked") return json({ error: "Too many wrong codes. This code is locked for 24 hours, or WhatsApp the Duka team for help.", code: "locked" }, 429);
    if (res !== "ok") return json(wrong, 400);
    const { error: upErr } = await admin.auth.admin.updateUserById(id as string, { password: pw });
    if (upErr) return json({ error: upErr.message }, 400);
    return json({ ok: true });
  }

  // ---- Owner sets a new password for one of their staff (staff-only accounts; never another owner).
  if (body.action === "staff_reset") {
    const u = await caller();
    if (!u) return json({ error: "Not signed in" }, 401);
    if (pwBad) return json({ error: "Password must be 8 or more characters" }, 400);
    const { data: target, error } = await admin.rpc("svc_staff_reset_target", { p_owner: u.id, p_invite: body.invite });
    if (error) return json({ error: error.message }, 400);
    if (!target) return json({ error: "You can only reset the password of staff who joined your shop with their phone number and work only for you. Email staff can use Forgot password to get an email link." }, 403);
    const { error: upErr } = await admin.auth.admin.updateUserById(target as string, { password: pw });
    if (upErr) return json({ error: upErr.message }, 400);
    return json({ ok: true });
  }

  const m = msisdn(body.phone);
  if (!m) return json({ error: "Enter a Kenyan mobile number, like 0712 345 678" }, 400);
  if (pwBad) return json({ error: "Password must be 8 or more characters" }, 400);
  const email = `${m}@${DOMAIN}`;

  if (body.action === "signup") {
    if (limited("up:" + ip)) return json({ error: "Too many new accounts from this network. Try again in an hour." }, 429);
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
