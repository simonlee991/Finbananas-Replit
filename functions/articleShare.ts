import { createClientFromRequest } from 'npm:@base44/sdk@0.8.21';

Deno.serve(async (req) => {
    // Only allow GET
    if (req.method !== 'GET') {
        return new Response('Method Not Allowed', { status: 405 });
    }

    const url = new URL(req.url);
    const slug = url.searchParams.get('slug');

    if (!slug) {
        return Response.redirect('https://www.finbananas.com/Articles', 302);
    }

    try {
        const base44 = createClientFromRequest(req);
        const articles = await base44.asServiceRole.entities.Article.filter({ slug, is_published: true });
        const article = articles[0];

        if (!article) {
            return Response.redirect('https://www.finbananas.com/Articles', 302);
        }

        const articleUrl = `https://www.finbananas.com/Article/${article.slug}`;
        const image = article.cover_image || 'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/69a002fd07319414f5436caf/f273d908f_06417a74a_logo.png';
        const title = article.title;
        const description = article.excerpt || '';

        const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <title>${title} - FinBananas</title>

  <!-- Primary Meta Tags -->
  <meta name="title" content="${title} - FinBananas" />
  <meta name="description" content="${description}" />

  <!-- Open Graph / Facebook -->
  <meta property="og:type" content="article" />
  <meta property="og:url" content="${articleUrl}" />
  <meta property="og:title" content="${title}" />
  <meta property="og:description" content="${description}" />
  <meta property="og:image" content="${image}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:site_name" content="FinBananas" />

  <!-- Twitter -->
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:url" content="${articleUrl}" />
  <meta name="twitter:title" content="${title}" />
  <meta name="twitter:description" content="${description}" />
  <meta name="twitter:image" content="${image}" />

  <!-- LinkedIn -->
  <meta property="og:locale" content="en_US" />

  <meta http-equiv="refresh" content="0; url=${articleUrl}" />
  <link rel="canonical" href="${articleUrl}" />
</head>
<body>
  <p>Redirecting... <a href="${articleUrl}">Click here if not redirected</a></p>
  <script>window.location.href = "${articleUrl}";</script>
</body>
</html>`;

        return new Response(html, {
            status: 200,
            headers: { 'Content-Type': 'text/html; charset=utf-8' }
        });
    } catch (error) {
        return Response.redirect('https://www.finbananas.com/Articles', 302);
    }
});