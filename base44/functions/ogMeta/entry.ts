import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
    // Accept slug from query param (GET) for social crawlers
    const url = new URL(req.url);
    const slug = url.searchParams.get('slug');

    if (!slug) {
        return Response.json({ error: 'slug is required' }, { status: 400 });
    }

    const base44 = createClientFromRequest(req);
    const articles = await base44.asServiceRole.entities.Article.filter({ slug, is_published: true });
    const article = articles[0];

    if (!article) {
        return new Response(`<!DOCTYPE html><html><head><title>Not Found | FinBananas</title></head><body><p>Article not found.</p></body></html>`, {
            status: 404,
            headers: { 'Content-Type': 'text/html; charset=utf-8' }
        });
    }

    const articleUrl = `https://www.finbananas.com/Article/${article.slug}`;
    const image = article.cover_image || 'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/69a002fd07319414f5436caf/f273d908f_06417a74a_logo.png';
    const title = article.title.length > 90 ? article.title.substring(0, 87) + '...' : article.title;
    const description = article.excerpt;

    // Escape HTML special characters to prevent XSS in meta tags
    const esc = (str) => str ? str.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;') : '';

    const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <title>${esc(title)} | FinBananas</title>
  <meta name="description" content="${esc(description)}" />
  <meta property="og:type" content="article" />
  <meta property="og:url" content="${esc(articleUrl)}" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(description)}" />
  <meta property="og:image" content="${esc(image)}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:site_name" content="FinBananas" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(title)}" />
  <meta name="twitter:description" content="${esc(description)}" />
  <meta name="twitter:image" content="${esc(image)}" />
  <meta property="article:published_time" content="${article.published_date || ''}" />
  <link rel="canonical" href="${esc(articleUrl)}" />
  <meta http-equiv="refresh" content="0; url=${esc(articleUrl)}" />
</head>
<body>
  <p>Redirecting to <a href="${esc(articleUrl)}">${esc(title)}</a>...</p>
</body>
</html>`;

    return new Response(html, {
        status: 200,
        headers: {
            'Content-Type': 'text/html; charset=utf-8',
            'Cache-Control': 'public, max-age=3600'
        }
    });
});