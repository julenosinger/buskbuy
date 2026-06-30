export async function onRequest(context) {
  const baseUrl = new URL(context.request.url).origin;
  return new Response(
    `User-agent: *\nAllow: /\n\nSitemap: ${baseUrl}/sitemap.xml`,
    { headers: { 'Content-Type': 'text/plain;charset=utf-8' } }
  );
}
