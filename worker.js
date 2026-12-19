export default {
 async fetch(request, env) {
  const url = new URL(request.url);
  if (url.pathname === "/api/translate") {
   if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders(request) });
   }
   if (request.method !== "POST") {
    return json({ error: "Method not allowed." }, 405, request);
   }
   try {
    const body = await request.json();
    const text = String(body.text || "").trim();
    const from = body.from === "ar" ? "ar" : body.from === "en" ? "en" : "";
    const to = body.to === "ar" ? "ar" : body.to === "en" ? "en" : "";
    if (!text || text.length > 5000 || !from || !to || from === to) {
     return json({ error: "Please provide a valid description and language pair." }, 400, request);
    }
    const upstreamUrl = "https://api.mymemory.translated.net/get?q=" +
      encodeURIComponent(text) + "&langpair=" + from + "|" + to;
    const upstream = await fetch(upstreamUrl, {
     headers: { "Accept": "application/json" },
     signal: AbortSignal.timeout(12000)
    });
    if (!upstream.ok) {
     return json({ error: "The translation service is temporarily unavailable. Please try again." }, 502, request);
    }
    const data = await upstream.json();
    const translatedText = data?.responseData?.translatedText;
    if (data?.responseStatus !== 200 || !translatedText) {
     return json({ error: "The translation service could not translate this description. Please try again." }, 502, request);
    }
    return json({ translatedText }, 200, request);
   } catch (error) {
    return json({ error: error?.name === "TimeoutError"
      ? "Translation took too long. Please try again."
      : "Could not reach the translation service. Please try again." }, 502, request);
   }
  }
  return env.ASSETS.fetch(request);
 }
};
function corsHeaders(request) {
 const origin = request.headers.get("Origin") || "";
 return {
  "Access-Control-Allow-Origin": origin,
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Vary": "Origin"
 };
}
function json(data, status, request) {
 return new Response(JSON.stringify(data), {
  status,
  headers: { "Content-Type": "application/json; charset=utf-8", ...corsHeaders(request) }
 });
}
