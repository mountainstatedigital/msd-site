// Saves contact form requests from mountainstate.digital into D1 (binding LEADS_DB).
// A scheduled check reads rows where seen = 0 and posts them to Nic.

const LIMITS = { name: 120, business: 160, town: 120, email: 200, phone: 40, details: 2000, page: 200 };
const PER_IP_WINDOW_MIN = 10;
const PER_IP_MAX = 3;
const GLOBAL_HOUR_MAX = 40;
const SPAM_HOUR_MAX = 60;
const MIN_FILL_MS = 3000;
const BLOCKED_EMAILS = ["axiyozoloci051@gmail.com", "aveyekoha655@gmail.com", "katnisshig@gmail.com"];
const BLOCKED_NAMES = ["robertnop", "robertcoend"];

// Requests that look like bots are kept with spam = 1 and seen = 1, so the
// lead check and the email alert skip them but nothing real is ever lost.
function spamReason(data, lead) {
  if (BLOCKED_EMAILS.indexOf(lead.email.toLowerCase()) !== -1) return "blocked_sender";
  if (BLOCKED_NAMES.indexOf(lead.name.toLowerCase().replace(/\s+/g, "")) !== -1) return "blocked_sender";
  if (data.via !== "js") return "no_script";
  const fill = Number(data.fill_ms);
  if (!isFinite(fill) || fill < MIN_FILL_MS) return "too_fast";
  return null;
}

function clean(value, max) {
  return String(value == null ? "" : value).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim().slice(0, max);
}

function wantsHtml(request) {
  const type = request.headers.get("content-type") || "";
  return !type.includes("application/json");
}

function reply(request, status, body) {
  if (!wantsHtml(request)) {
    return new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });
  }
  const ok = body.ok;
  const title = ok ? "Thanks, we got your request" : "Sorry, that didn't go through";
  const text = ok
    ? "We'll reply by email within one business day, usually sooner."
    : "Please email us at <a href=\"mailto:sales@mountainstate.digital\">sales@mountainstate.digital</a> and we'll get right back to you.";
  const html = "<!doctype html><html lang=\"en\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width, initial-scale=1\"><meta name=\"robots\" content=\"noindex\"><title>" + title + "</title><link rel=\"stylesheet\" href=\"/styles.css\"></head><body><main class=\"wrap\" style=\"padding:4rem 0\"><h1>" + title + "</h1><p>" + text + "</p><p><a href=\"/\">Back to Mountain State Digital</a></p></main></body></html>";
  return new Response(html, { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
}

async function sha256(text) {
  const bytes = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function onRequestPost(context) {
  const { request, env } = context;

  const origin = request.headers.get("origin");
  if (origin) {
    const host = new URL(request.url).host;
    let originHost = "";
    try { originHost = new URL(origin).host; } catch (e) { originHost = ""; }
    if (originHost !== host) return reply(request, 403, { ok: false, error: "origin" });
  }

  let data = {};
  try {
    const type = request.headers.get("content-type") || "";
    if (type.includes("application/json")) {
      data = await request.json();
    } else {
      const form = await request.formData();
      for (const [k, v] of form.entries()) data[k] = typeof v === "string" ? v : "";
    }
  } catch (e) {
    return reply(request, 400, { ok: false, error: "bad_request" });
  }

  if (clean(data.website, 200) !== "") {
    return reply(request, 200, { ok: true });
  }

  const lead = {
    name: clean(data.name, LIMITS.name),
    business: clean(data.business, LIMITS.business),
    town: clean(data.town, LIMITS.town),
    email: clean(data.email, LIMITS.email),
    phone: clean(data.phone, LIMITS.phone),
    details: clean(data.details, LIMITS.details),
    sms: data.sms_consent === true || data.sms_consent === "yes" ? 1 : 0,
    page: clean(data.page, LIMITS.page)
  };

  if (!lead.name || !lead.business || !lead.town || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email)) {
    return reply(request, 400, { ok: false, error: "missing_fields" });
  }

  if (!env.LEADS_DB) return reply(request, 500, { ok: false, error: "storage" });

  try {
    const ip = request.headers.get("cf-connecting-ip") || "";
    const ipHash = ip ? (await sha256((env.IP_SALT || "") + ip)).slice(0, 32) : null;
    const now = new Date();
    const windowStart = new Date(now.getTime() - PER_IP_WINDOW_MIN * 60000).toISOString();
    const hourStart = new Date(now.getTime() - 3600000).toISOString();

    if (ipHash) {
      const recent = await env.LEADS_DB.prepare("SELECT COUNT(*) AS n FROM submissions WHERE ip_hash = ?1 AND created_at > ?2").bind(ipHash, windowStart).first();
      if (recent && recent.n >= PER_IP_MAX) return reply(request, 429, { ok: false, error: "rate_limited" });
    }
    const createdAt = now.toISOString();
    const reason = spamReason(data, lead);

    if (reason) {
      const spamHour = await env.LEADS_DB.prepare("SELECT COUNT(*) AS n FROM submissions WHERE spam = 1 AND created_at > ?1").bind(hourStart).first();
      if (!spamHour || spamHour.n < SPAM_HOUR_MAX) {
        await env.LEADS_DB.prepare(
          "INSERT INTO submissions (created_at, name, business, town, email, phone, details, sms_consent, page, ip_hash, seen, seen_at, spam, spam_reason) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, 1, ?1, 1, ?11)"
        ).bind(createdAt, lead.name, lead.business, lead.town, lead.email, lead.phone || null, lead.details || null, lead.sms, lead.page || null, ipHash, reason).run();
      }
      return reply(request, 200, { ok: true });
    }

    const hour = await env.LEADS_DB.prepare("SELECT COUNT(*) AS n FROM submissions WHERE spam = 0 AND created_at > ?1").bind(hourStart).first();
    if (hour && hour.n >= GLOBAL_HOUR_MAX) return reply(request, 429, { ok: false, error: "rate_limited" });

    const row = await env.LEADS_DB.prepare(
      "INSERT INTO submissions (created_at, name, business, town, email, phone, details, sms_consent, page, ip_hash) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10) RETURNING id"
    ).bind(createdAt, lead.name, lead.business, lead.town, lead.email, lead.phone || null, lead.details || null, lead.sms, lead.page || null, ipHash).first();
    if (env.LEAD_NOTIFY) {
      const alert = { id: row ? row.id : null, created_at: createdAt, name: lead.name, business: lead.business, town: lead.town, email: lead.email, phone: lead.phone, details: lead.details, sms_consent: lead.sms, page: lead.page };
      context.waitUntil(
        env.LEAD_NOTIFY.fetch("https://notify/", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(alert)
        }).catch(function () {})
      );
    }
  } catch (e) {
    return reply(request, 500, { ok: false, error: "storage" });
  }

  return reply(request, 200, { ok: true });
}

export function onRequest() {
  return new Response("Method not allowed", { status: 405, headers: { allow: "POST" } });
}
