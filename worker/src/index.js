const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type,Authorization"
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" }
  });
}

async function supabaseRequest(env, path, options = {}) {
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error("Worker Supabase configuration is incomplete");
  }
  const response = await fetch(`${env.SUPABASE_URL}/rest/v1/${path}`, {
    ...options,
    headers: {
      apikey: env.SUPABASE_SERVICE_ROLE_KEY,
      Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
      "Content-Type": "application/json",
      Prefer: options.method === "POST" ? "return=representation" : "count=none",
      ...(options.headers || {})
    }
  });
  const body = await response.text();
  if (!response.ok) throw new Error(`Supabase error ${response.status}: ${body}`);
  return body ? JSON.parse(body) : null;
}

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    const url = new URL(request.url);
    try {
      if (url.pathname === "/health" && request.method === "GET") {
        return json({ ok: true, service: "nemesis-web-acquisition-api" });
      }

      if (url.pathname === "/api/prospects" && request.method === "GET") {
        const rows = await supabaseRequest(
          env,
          "prospects?select=*&order=created_at.desc&limit=100"
        );
        return json({ prospects: rows || [] });
      }

      if (url.pathname === "/api/prospects" && request.method === "POST") {
        const input = await request.json();
        if (!input.business_name || !String(input.business_name).trim()) {
          return json({ error: "business_name is required" }, 400);
        }
        const payload = {
          business_name: String(input.business_name).trim(),
          category: input.category || null,
          location: input.location || "Uganda",
          website_url: input.website_url || null,
          contact_name: input.contact_name || null,
          contact_email: input.contact_email || null,
          phone: input.phone || null,
          source_url: input.source_url || null,
          online_presence_notes: input.online_presence_notes || null,
          website_need_score: Math.max(0, Math.min(100, Number(input.website_need_score) || 0))
        };
        const rows = await supabaseRequest(env, "prospects", {
          method: "POST",
          body: JSON.stringify(payload)
        });
        return json({ prospect: rows?.[0] || null }, 201);
      }

      return json({ error: "Not found" }, 404);
    } catch (error) {
      return json({ error: error.message || "Internal error" }, 500);
    }
  }
};
