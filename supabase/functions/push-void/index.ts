// push-void: phone notifications to shop owners when staff cancel (void) a sale.
// Called by the database trigger trg_sale_voided_alert with {sale_id}. Anyone can call it, so it trusts nothing in
// the request: void_alert_targets only answers for a sale that a non-owner voided in the last 10 minutes, once.
// GET ?key=1 returns the public notification key (created on first use; the private key never leaves the server).
// POST {test:true} with the person's login token sends a test notification to their own phones.
import { createClient } from "npm:@supabase/supabase-js@2.45.4";
import * as webpush from "jsr:@negrel/webpush@0.5.0";

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const CORS = { "Access-Control-Allow-Origin": "https://dukaapp.co.ke", "Access-Control-Allow-Headers": "authorization, content-type, apikey, x-client-info", "Access-Control-Allow-Methods": "GET, POST, OPTIONS" };
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...CORS, "Content-Type": "application/json" } });

let server: webpush.ApplicationServer | null = null, publicKey = "";
async function appServer() {
  if (server) return server;
  let { data } = await db.rpc("push_keys_get");
  if (!data) {
    const keys = await webpush.generateVapidKeys({ extractable: true });
    const exported = await webpush.exportVapidKeys(keys), pub = await webpush.exportApplicationServerKey(keys);
    ({ data } = await db.rpc("push_keys_save", { p_exported: exported, p_public: pub }));
  }
  const keys = await webpush.importVapidKeys(data.exported, { extractable: false });
  publicKey = data.public_key;
  server = await webpush.ApplicationServer.new({ contactInformation: "mailto:support@dukaapp.co.ke", vapidKeys: keys });
  return server;
}
// "2547…@phone.duka.invalid" logins are phone numbers: show them as 07…
const who = (e: string) => { const m = String(e || "").match(/^254(\d{9})@phone\.duka\.invalid$/i); return m ? "0" + m[1] : (String(e || "Staff").split("@")[0] || "Staff"); };
const kes = (n: number) => "KES " + Number(n || 0).toLocaleString("en-KE", { maximumFractionDigits: 2 });
const hm = (t: string) => new Date(t).toLocaleTimeString("en-KE", { timeZone: "Africa/Nairobi", hour: "numeric", minute: "2-digit" });

async function send(rows: { endpoint: string; p256dh: string; auth: string }[], payload: Record<string, unknown>) {
  const srv = await appServer(); let sent = 0;
  for (const r of rows) {
    try { await srv.subscribe({ endpoint: r.endpoint, keys: { p256dh: r.p256dh, auth: r.auth } }).pushTextMessage(JSON.stringify(payload), { ttl: 86400, urgency: webpush.Urgency.High }); sent++; }
    catch (e) { if (e instanceof webpush.PushMessageError && (e.isGone() || e.response.status === 404)) await db.rpc("push_forget", { p_endpoint: r.endpoint }); else console.error("push failed", String(e)); }
  }
  return sent;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
  try {
    if (req.method === "GET") { await appServer(); return json({ public_key: publicKey }); }
    const body = await req.json().catch(() => ({}));
    if (body.test) {
      const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
      const { data: u } = await db.auth.getUser(token);
      if (!u || !u.user) return json({ error: "Log in first" }, 401);
      const { data: subs } = await db.from("push_subscriptions").select("endpoint,p256dh,auth").eq("user_id", u.user.id);
      const sent = await send(subs || [], { title: "🔔 Duka alerts are on", body: "You will get a notification here when staff cancel a sale.", url: "/" });
      return json({ sent });
    }
    if (typeof body.sale_id !== "string" || !/^[0-9a-f-]{36}$/i.test(body.sale_id)) return json({ error: "sale_id" }, 400);
    const { data: rows, error } = await db.rpc("void_alert_targets", { p_sale: body.sale_id });
    if (error) throw error;
    if (!rows || !rows.length) return json({ sent: 0 });
    const r = rows[0];
    const payload = { title: `⚠ Sale cancelled · ${r.shop_name}`, body: `${who(r.staff)} cancelled ${kes(r.amount)} at ${hm(r.voided_at)}${r.items ? ": " + r.items : ""}`, url: "/?tab=today", tag: "void-" + body.sale_id };
    return json({ sent: await send(rows, payload) });
  } catch (e) { console.error(e); return json({ error: "failed" }, 500); }
});
