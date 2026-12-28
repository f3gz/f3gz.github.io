// F3GZ Finder — Cloudflare D1 public listings route
// Merge this route into the existing f3gz-api Worker fetch() handler.
// Keep the existing /, /test, and protected /import routes unchanged.
//
// Add this block after creating `url` from the request:
if (url.pathname === "/listings" && request.method === "GET") {
  try {
    const result = await env.DB.prepare(
      "SELECT id, data, title, description, category, url, image, verified, views FROM listings ORDER BY created_at DESC"
    ).all();

    const listings = (result.results || []).map(row => {
      let item = {};
      try {
        item = row.data ? JSON.parse(row.data) : {};
      } catch {
        item = {};
      }

      return {
        ...item,
        id: row.id,
        name: item.name || row.title || "",
        description: item.description ?? row.description ?? "",
        category: item.category || row.category || "",
        url: item.url || row.url || "",
        image: item.image || row.image || "",
        verified: item.verified ?? Boolean(row.verified),
        visits: Number(row.views ?? item.visits ?? 0)
      };
    });

    return new Response(JSON.stringify({ listings }), {
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Access-Control-Allow-Origin": "https://f3gz.github.io",
        "Cache-Control": "no-store"
      }
    });
  } catch (error) {
    return new Response(JSON.stringify({
      error: "Could not load listings",
      message: error.message
    }), {
      status: 500,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Access-Control-Allow-Origin": "https://f3gz.github.io"
      }
    });
  }
}
