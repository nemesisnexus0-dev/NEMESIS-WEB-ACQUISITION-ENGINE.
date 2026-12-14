// Replace this value with the deployed Cloudflare Worker URL.
const API_BASE_URL = "https://YOUR-WORKER.YOUR-SUBDOMAIN.workers.dev";
const $ = (id) => document.getElementById(id);
const configured = !API_BASE_URL.includes("YOUR-WORKER");

function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}

async function loadProspects() {
  if (!configured) {
    $("notice").textContent = "Dashboard is in setup mode. Configure API_BASE_URL after deploying the Worker.";
    return;
  }
  try {
    const response = await fetch(API_BASE_URL + "/api/prospects");
    if (!response.ok) throw new Error("API returned " + response.status);
    const data = await response.json();
    const prospects = data.prospects || [];
    $("total").textContent = prospects.length;
    $("qualified").textContent = prospects.filter(p => p.status === "qualified").length;
    $("previewed").textContent = prospects.filter(p => p.status === "previewed").length;
    $("rows").innerHTML = prospects.length ? prospects.map(p =>
      `<tr><td>${esc(p.business_name)}</td><td>${esc(p.location)}</td><td>${p.website_url ? esc(p.website_url) : "Not listed"}</td><td>${esc(p.status)}</td><td>${esc(p.website_need_score)}</td></tr>`
    ).join("") : '<tr><td colspan="5">No prospects yet.</td></tr>';
    $("notice").textContent = "Connected. Loaded " + prospects.length + " prospects.";
  } catch (error) {
    $("notice").textContent = "Connection error: " + error.message;
  }
}

$("prospect-form").addEventListener("submit", async event => {
  event.preventDefault();
  if (!configured) {
    $("notice").textContent = "Cannot save yet: configure and deploy the Worker first.";
    return;
  }
  const form = new FormData(event.currentTarget);
  const payload = Object.fromEntries(form.entries());
  try {
    const response = await fetch(API_BASE_URL + "/api/prospects", {
      method: "POST",
      headers: {"Content-Type":"application/json"},
      body: JSON.stringify(payload)
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Save failed");
    event.currentTarget.reset();
    $("notice").textContent = "Prospect saved.";
    loadProspects();
  } catch (error) {
    $("notice").textContent = "Save error: " + error.message;
  }
});
$("refresh").addEventListener("click", loadProspects);
loadProspects();
