// Backend function to serve robots.txt
// This helps search engines understand which pages to crawl and index

Deno.serve(async (req) => {
    const robotsTxt = `# robots.txt for FinBananas
User-agent: *
Allow: /
Allow: /Home
Allow: /Calculator
Allow: /Articles
Allow: /Article/
Allow: /AboutUs
Allow: /PrivacyPolicy
Allow: /TermsOfService

# Disallow authenticated pages (require login)
Disallow: /Dashboard
Disallow: /Transactions
Disallow: /NetWorth
Disallow: /Investments
Disallow: /Advisor
Disallow: /Settings
Disallow: /AdminConfig

# Sitemap location
Sitemap: https://www.finbananas.com/sitemap.xml

# Crawl-delay for courtesy
Crawl-delay: 1
`;

    return new Response(robotsTxt, {
        status: 200,
        headers: {
            'Content-Type': 'text/plain',
            'Cache-Control': 'public, max-age=86400' // Cache for 24 hours
        }
    });
});