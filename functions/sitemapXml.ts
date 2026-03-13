// Backend function to serve sitemap.xml
// Lists all public pages for search engine indexing

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.20';

Deno.serve(async (req) => {
    const baseUrl = "https://www.finbananas.com";
    const currentDate = new Date().toISOString().split('T')[0];

    // Fetch published articles for dynamic sitemap
    const base44 = createClientFromRequest(req);
    let articles = [];
    try {
        articles = await base44.asServiceRole.entities.Article.filter({ is_published: true });
    } catch (error) {
        console.error('Error fetching articles for sitemap:', error);
    }

    // Build article URLs
    const articleUrls = articles.map(article => {
        const lastmod = article.published_date || article.updated_date || currentDate;
        return `    <url>
        <loc>${baseUrl}/Article/${article.slug}</loc>
        <lastmod>${lastmod}</lastmod>
        <changefreq>monthly</changefreq>
        <priority>0.7</priority>
    </url>`;
    }).join('\n');

    const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
    <url>
        <loc>${baseUrl}/</loc>
        <lastmod>${currentDate}</lastmod>
        <changefreq>weekly</changefreq>
        <priority>1.0</priority>
    </url>
    <url>
        <loc>${baseUrl}/Calculator</loc>
        <lastmod>${currentDate}</lastmod>
        <changefreq>weekly</changefreq>
        <priority>0.9</priority>
    </url>
    <url>
        <loc>${baseUrl}/Articles</loc>
        <lastmod>${currentDate}</lastmod>
        <changefreq>weekly</changefreq>
        <priority>0.8</priority>
    </url>
    <url>
        <loc>${baseUrl}/AboutUs</loc>
        <lastmod>${currentDate}</lastmod>
        <changefreq>monthly</changefreq>
        <priority>0.8</priority>
    </url>
    <url>
        <loc>${baseUrl}/PrivacyPolicy</loc>
        <lastmod>${currentDate}</lastmod>
        <changefreq>monthly</changefreq>
        <priority>0.5</priority>
    </url>
    <url>
        <loc>${baseUrl}/TermsOfService</loc>
        <lastmod>${currentDate}</lastmod>
        <changefreq>monthly</changefreq>
        <priority>0.5</priority>
    </url>
${articleUrls}
</urlset>`;

    return new Response(sitemapXml, {
        status: 200,
        headers: {
            'Content-Type': 'application/xml',
            'Cache-Control': 'public, max-age=86400' // Cache for 24 hours
        }
    });
});