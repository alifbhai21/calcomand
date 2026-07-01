'use strict';

const express = require('express');
const router  = express.Router();
const Tool    = require('../models/Tool');

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/sitemap/generate
// Generates sitemap.xml content dynamically from the tools collection.
// All live + indexable tools are included.
// Run via: npm run generate-sitemap  (scripts/generateSitemap.js writes to file)
// ─────────────────────────────────────────────────────────────────────────────
router.get('/generate', async (req, res) => {
  try {
    const baseUrl = (process.env.SITE_BASE_URL || 'https://yourdomain.com').replace(/\/$/, '');
    const today   = new Date().toISOString().slice(0, 10);

    // Fetch all live + indexable tools
    const tools = await Tool.find(
      { isLive: true, isIndexable: true },
      { slug: 1, _id: 0 }
    ).lean();

    // Static pages — always included
    const staticPages = [
      { url: `${baseUrl}/`,                   priority: '1.0', changefreq: 'weekly' },
      { url: `${baseUrl}/about.html`,          priority: '0.5', changefreq: 'monthly' },
      { url: `${baseUrl}/privacy-policy.html`, priority: '0.3', changefreq: 'yearly' },
      { url: `${baseUrl}/contact.html`,        priority: '0.4', changefreq: 'monthly' },
    ];

    // Dynamic tool pages
    const toolPages = tools.map((tool) => {
      // Mortgage calculator gets highest tool priority — 8M+ searches
      const priority = tool.slug === 'mortgage-calculator' ? '0.9' : '0.8';
      return {
        url:        `${baseUrl}/tools/${tool.slug}.html`,
        priority,
        changefreq: 'monthly',
      };
    });

    const allPages = [...staticPages, ...toolPages];

    // Build XML
    const urlEntries = allPages
      .map(
        (page) => `
  <url>
    <loc>${escapeXML(page.url)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
  </url>`
      )
      .join('');

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlEntries}
</urlset>`;

    res.set('Content-Type', 'application/xml; charset=utf-8');
    return res.status(200).send(xml);
  } catch (err) {
    console.error('GET /api/sitemap/generate error:', err);
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to generate sitemap' },
    });
  }
});

/**
 * Escape special XML characters to prevent malformed XML.
 */
function escapeXML(str) {
  return str
    .replace(/&/g,  '&amp;')
    .replace(/</g,  '&lt;')
    .replace(/>/g,  '&gt;')
    .replace(/"/g,  '&quot;')
    .replace(/'/g,  '&apos;');
}

module.exports = router;
