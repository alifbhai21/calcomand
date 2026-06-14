'use strict';

/**
 * Sitemap Generator Script
 *
 * Usage: npm run generate-sitemap
 *
 * This script:
 *   1. Connects to MongoDB
 *   2. Fetches all live + indexable tool slugs
 *   3. Generates sitemap.xml
 *   4. Writes the file to ../../frontend/sitemap.xml (relative to this script)
 *   5. Also prints the sitemap XML to stdout
 */

require('dotenv').config({ path: require('path').join(__dirname, '../.env') });

const fs   = require('fs');
const path = require('path');

const { connectDB, disconnectDB } = require('../config/db');
const Tool = require('../models/Tool');

async function generateSitemap() {
  console.log('🗺️  Generating sitemap.xml...\n');

  try {
    await connectDB();

    const baseUrl = (process.env.SITE_BASE_URL || 'https://yourdomain.com').replace(/\/$/, '');
    const today   = new Date().toISOString().slice(0, 10);

    // Fetch all live + indexable tools
    const tools = await Tool.find(
      { isLive: true, isIndexable: true },
      { slug: 1, _id: 0 }
    ).lean();

    console.log(`📦 Found ${tools.length} live tools to include\n`);

    // Static pages
    const staticPages = [
      { url: `${baseUrl}/`,                   priority: '1.0', changefreq: 'weekly'  },
      { url: `${baseUrl}/about.html`,          priority: '0.5', changefreq: 'monthly' },
      { url: `${baseUrl}/privacy-policy.html`, priority: '0.3', changefreq: 'yearly'  },
      { url: `${baseUrl}/contact.html`,        priority: '0.4', changefreq: 'monthly' },
    ];

    // Dynamic tool pages
    const toolPages = tools.map((tool) => ({
      url:        `${baseUrl}/tools/${tool.slug}.html`,
      priority:   tool.slug === 'mortgage-calculator' ? '0.9' : '0.8',
      changefreq: 'monthly',
    }));

    const allPages = [...staticPages, ...toolPages];

    const urlEntries = allPages
      .map(
        (page) => `  <url>
    <loc>${escapeXML(page.url)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
  </url>`
      )
      .join('\n');

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlEntries}
</urlset>`;

    // ── Write to frontend/sitemap.xml ────────────────────────────────────
    // Adjust this path to match your actual frontend directory location
    const outputPath = path.join(__dirname, '../../frontend/sitemap.xml');
    const outputDir  = path.dirname(outputPath);

    // Create frontend/ directory if it doesn't exist
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
      console.log(`📁 Created directory: ${outputDir}`);
    }

    fs.writeFileSync(outputPath, xml, 'utf8');
    console.log(`✅ Sitemap written to: ${outputPath}`);
    console.log(`📄 Total URLs: ${allPages.length}`);
    console.log(`   Static pages: ${staticPages.length}`);
    console.log(`   Tool pages:   ${toolPages.length}\n`);

    // Also print to stdout for reference
    console.log('── Sitemap Preview ──────────────────────────────────');
    console.log(xml.slice(0, 800) + '\n... (truncated)\n');
    console.log('─────────────────────────────────────────────────────\n');

    return xml;
  } catch (err) {
    console.error('❌ Sitemap generation failed:', err.message);
    process.exit(1);
  } finally {
    await disconnectDB();
  }
}

function escapeXML(str) {
  return str
    .replace(/&/g,  '&amp;')
    .replace(/</g,  '&lt;')
    .replace(/>/g,  '&gt;')
    .replace(/"/g,  '&quot;')
    .replace(/'/g,  '&apos;');
}

generateSitemap();
