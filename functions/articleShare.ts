import { createClientFromRequest } from 'npm:@base44/sdk@0.8.21';

function escapeHtml(str) {
    if (!str) return '';
    return str
        .replace(/&/g, '&amp;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
}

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
        // Filter by slug only, check is_published in code (safer)
        const articles = await base44.asServiceRole.entities.Article.filter({ slug });
        const article = articles.find(a => a.is_published);

        if (!article) {
            return Response.redirect('https://www.finbananas.com/Articles', 302);
        }

        const articleUrl = `https://www.finbananas.com/Article/${article.slug}`;
        // Allow overriding image/title via query params (passed directly from the frontend)
        const imageOverride = url.searchParams.get('image');
        const titleOverride = url.searchParams.get('title');
        const descOverride = url.searchParams.get('desc');
        const image = imageOverride || article.cover_image || "https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/69a002fd07319414f5436caf/f273d908f_06417a74a_logo.png";
        const title = escapeHtml(titleOverride || article.title);
        const description = escapeHtml(descOverride || article.excerpt || '');
        const imageUrl = escapeHtml(image);
        const safeArticleUrl = escapeHtml(articleUrl);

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
  <meta property="og:url" content="${safeArticleUrl}" />
  <meta property="og:title" content="${title}" />
  <meta property="og:description" content="${description}" />
  <meta property="og:image" content="${imageUrl}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:site_name" content="FinBananas" />

  <!-- Twitter -->
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:url" content="${safeArticleUrl}" />
  <meta name="twitter:title" content="${title}" />
  <meta name="twitter:description" content="${description}" />
  <meta name="twitter:image" content="${imageUrl}" />

  <!-- LinkedIn -->
  <meta property="og:locale" content="en_US" />

  <meta http-equiv="refresh" content="0; url=${safeArticleUrl}" />
  <link rel="canonical" href="${safeArticleUrl}" />
</head>
<body>
  <p>Redirecting to article... <a href="${safeArticleUrl}">Click here if not redirected</a></p>
  <script>window.location.href = "${safeArticleUrl}";</script>
</body>
</html>`;

        return new Response(html, {
            status: 200,
            headers: {
                'Content-Type': 'text/html; charset=utf-8',
                'Cache-Control': 'public, max-age=3600'
            }
        });
    } catch (error) {
        return Response.redirect('https://www.finbananas.com/Articles', 302);
    }
});