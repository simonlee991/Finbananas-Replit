import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

const BOT_AGENTS = ['twitterbot', 'facebookexternalhit', 'linkedinbot', 'whatsapp', 'telegrambot', 'slackbot', 'discordbot', 'googlebot', 'bingbot', 'applebot', 'pinterest'];

Deno.serve(async (req) => {
    const { slug } = await req.json().catch(() => ({}));

    if (!slug) {
        return Response.json({ error: 'slug is required' }, { status: 400 });
    }

    const base44 = createClientFromRequest(req);
    const articles = await base44.asServiceRole.entities.Article.filter({ slug, is_published: true });
    const article = articles[0];

    if (!article) {
        return Response.json({ error: 'Article not found' }, { status: 404 });
    }

    const url = `https://www.finbananas.com/Article/${article.slug}`;
    const image = article.cover_image || 'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/69a002fd07319414f5436caf/f273d908f_06417a74a_logo.png';
    const title = article.title.length > 90 ? article.title.substring(0, 87) + '...' : article.title;
    const description = article.excerpt;

    const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <title>${title} | FinBananas</title>
  <meta name="description" content="${description}" />
  <meta property="og:type" content="article" />
  <meta property="og:url" content="${url}" />
  <meta property="og:title" content="${title}" />
  <meta property="og:description" content="${description}" />
  <meta property="og:image" content="${image}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:site_name" content="FinBananas" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${title}" />
  <meta name="twitter:description" content="${description}" />
  <meta name="twitter:image" content="${image}" />
  <meta name="twitter:site" content="@finbananas" />
  <meta property="article:published_time" content="${article.published_date}" />
  <link rel="canonical" href="${url}" />
  <meta http-equiv="refresh" content="0; url=${url}" />
</head>
<body>
  <p>Redirecting to <a href="${url}">${title}</a>...</p>
</body>
</html>`;

    return new Response(html, {
        status: 200,
        headers: { 'Content-Type': 'text/html; charset=utf-8' }
    });
});