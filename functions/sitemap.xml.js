// Cloudflare Pages Function: serves /sitemap.xml
export async function onRequest(context) {
  const { request, env, url } = context;
  
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Cache-Control': 'public, max-age=3600'
  };
  
  const baseUrl = new URL(request.url).origin;
  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';
  
  xml += `<url><loc>${baseUrl}/</loc><changefreq>daily</changefreq><priority>1.0</priority></url>\n`;
  
  try {
    const products = await env.DB.prepare(
      'SELECT id FROM products WHERE active = 1 ORDER BY id'
    ).all();
    
    for (const p of products.results) {
      xml += `<url><loc>${baseUrl}/?p=${p.id}</loc><changefreq>weekly</changefreq><priority>0.8</priority></url>\n`;
    }
    
    const categories = await env.DB.prepare(
      'SELECT DISTINCT name FROM categories ORDER BY name'
    ).all();
    
    for (const c of categories.results) {
      xml += `<url><loc>${baseUrl}/?c=${encodeURIComponent(c.name)}</loc><changefreq>weekly</changefreq><priority>0.7</priority></url>\n`;
    }
  } catch {}
  
  xml += '</urlset>';
  
  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml;charset=utf-8', ...corsHeaders }
  });
}
