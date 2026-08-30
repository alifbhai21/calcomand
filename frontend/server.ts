import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { exec } from 'child_process';
import dotenv from 'dotenv';
import dns from 'dns';

dotenv.config();

if (typeof dns.setDefaultResultOrder === 'function') {
  dns.setDefaultResultOrder('ipv4first');
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;
const BACKEND_URL = 'http://localhost:5000';

app.use(express.json());

// 1. SIGN IN ENDPOINT (POST /api/admin/login)
app.post('/api/admin/login', (req, res) => {
  const { secret } = req.body;
  if (secret === 'Asif@4568') {
    res.json({ success: true, token: 'Asif@4568' });
  } else {
    res.status(401).json({ success: false, error: 'Invalid secret admin code' });
  }
});

// USER AUTHENTICATION ENDPOINTS
app.post('/api/auth/register', async (req, res) => {
  const { fullName, email, password } = req.body;
  if (!fullName || !email || !password) {
    return res.status(400).json({ success: false, error: 'Full name, email address, and password are required' });
  }

  // Split fullName into firstName and lastName
  const nameParts = fullName.trim().split(/\s+/);
  const firstName = nameParts[0] || '';
  const lastName = nameParts.slice(1).join(' ') || '';

  try {
    const response = await fetch(`${BACKEND_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, firstName, lastName })
    });
    
    const data = await response.json();
    res.status(response.status).json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: 'Failed to communicate with backend auth service' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const response = await fetch(`${BACKEND_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    
    const data = await response.json();
    
    // Forward Set-Cookie headers — getSetCookie() returns each cookie as a separate array entry
    // Fallback: use get('set-cookie') which returns a single comma-joined string (works in all Node versions)
    let setCookies: string[] = [];
    try {
      setCookies = (response.headers as any).getSetCookie?.() || [];
    } catch {}
    if (setCookies.length === 0) {
      const raw = response.headers.get('set-cookie');
      if (raw) setCookies = raw.split(',').map((c: string) => c.trim());
    }
    if (setCookies.length > 0) {
      res.setHeader('Set-Cookie', setCookies);
    }
    
    res.status(response.status).json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: 'Failed to communicate with backend auth service' });
  }
});

// Proxy helper for forwarding authenticated requests to the backend API
async function proxyToBackend(req: express.Request, res: express.Response, backendPath: string) {
  const method = req.method;
  const url = new URL(`${BACKEND_URL}${backendPath}`);

  if (Object.keys(req.query).length > 0) {
    for (const key in req.query) {
      url.searchParams.append(key, String(req.query[key]));
    }
  }

  const headers: Record<string, string> = {};
  if (req.headers['content-type']) {
    headers['Content-Type'] = req.headers['content-type'] as string;
  }
  if (req.headers.cookie) {
    headers['Cookie'] = req.headers.cookie;
  }
  if (req.headers.authorization) {
    headers['Authorization'] = req.headers.authorization;
  }

  try {
    const response = await fetch(url.toString(), {
      method,
      headers,
      ...(method !== 'GET' && method !== 'HEAD' && { body: JSON.stringify(req.body) })
    });

    const setCookieRaw = response.headers.get('set-cookie');
    if (setCookieRaw) {
      // Split comma-joined Set-Cookie into individual headers
      const cookies = setCookieRaw.split(',').map((c: string) => c.trim()).filter(Boolean);
      res.setHeader('Set-Cookie', cookies);
    }

    const data = await response.json();
    res.status(response.status).json(data);
  } catch (err: any) {
    console.error(`Proxy error for ${method} ${backendPath}:`, err.message || err);
    res.status(500).json({ success: false, error: 'Failed to communicate with backend service' });
  }
}

// SECURE USER ENDPOINTS
app.get('/api/auth/me', (req, res) => proxyToBackend(req, res, '/api/auth/me'));
app.post('/api/auth/refresh', (req, res) => proxyToBackend(req, res, '/api/auth/refresh'));
app.post('/api/auth/logout', (req, res) => proxyToBackend(req, res, '/api/auth/logout'));
app.get('/api/user/dashboard-overview', (req, res) => proxyToBackend(req, res, '/api/user/dashboard-overview'));
app.get('/api/user/profile', (req, res) => proxyToBackend(req, res, '/api/user/profile'));
app.put('/api/user/profile', (req, res) => proxyToBackend(req, res, '/api/user/profile'));
app.get('/api/history', (req, res) => proxyToBackend(req, res, '/api/history'));
app.post('/api/history/save', (req, res) => proxyToBackend(req, res, '/api/history/save'));
app.delete('/api/history/:id', (req, res) => proxyToBackend(req, res, `/api/history/${req.params.id}`));
app.get('/api/favorites', (req, res) => proxyToBackend(req, res, '/api/favorites'));
app.post('/api/favorites', (req, res) => proxyToBackend(req, res, '/api/favorites'));
app.delete('/api/favorites/:id', (req, res) => proxyToBackend(req, res, `/api/favorites/${req.params.id}`));
app.get('/api/calculations', (req, res) => proxyToBackend(req, res, '/api/calculations'));
app.post('/api/calculations/save', (req, res) => proxyToBackend(req, res, '/api/calculations/save'));
app.delete('/api/calculations/:id', (req, res) => proxyToBackend(req, res, `/api/calculations/${req.params.id}`));
app.get('/api/settings', (req, res) => proxyToBackend(req, res, '/api/settings'));
app.put('/api/settings', (req, res) => proxyToBackend(req, res, '/api/settings'));
app.put('/api/settings/account', (req, res) => proxyToBackend(req, res, '/api/settings/account'));
app.put('/api/settings/appearance', (req, res) => proxyToBackend(req, res, '/api/settings/appearance'));
app.put('/api/settings/calculator-prefs', (req, res) => proxyToBackend(req, res, '/api/settings/calculator-prefs'));
app.put('/api/settings/notifications', (req, res) => proxyToBackend(req, res, '/api/settings/notifications'));
app.put('/api/settings/privacy', (req, res) => proxyToBackend(req, res, '/api/settings/privacy'));
app.put('/api/settings/security', (req, res) => proxyToBackend(req, res, '/api/settings/security'));
app.put('/api/settings/security/password', (req, res) => proxyToBackend(req, res, '/api/settings/security/password'));
app.put('/api/settings/security/2fa', (req, res) => proxyToBackend(req, res, '/api/settings/security/2fa'));
app.get('/api/settings/security/sessions', (req, res) => proxyToBackend(req, res, '/api/settings/security/sessions'));
app.post('/api/settings/security/logout-all', (req, res) => proxyToBackend(req, res, '/api/settings/security/logout-all'));
app.post('/api/settings/api-key/regenerate', (req, res) => proxyToBackend(req, res, '/api/settings/api-key/regenerate'));
app.put('/api/settings/api', (req, res) => proxyToBackend(req, res, '/api/settings/api'));
app.put('/api/settings/backup', (req, res) => proxyToBackend(req, res, '/api/settings/backup'));
app.post('/api/settings/backup/export', (req, res) => proxyToBackend(req, res, '/api/settings/backup/export'));
app.post('/api/settings/danger/delete-history', (req, res) => proxyToBackend(req, res, '/api/settings/danger/delete-history'));
app.post('/api/settings/danger/remove-favorites', (req, res) => proxyToBackend(req, res, '/api/settings/danger/remove-favorites'));
app.post('/api/settings/danger/reset-settings', (req, res) => proxyToBackend(req, res, '/api/settings/danger/reset-settings'));
app.post('/api/settings/danger/delete-account', (req, res) => proxyToBackend(req, res, '/api/settings/danger/delete-account'));
app.get('/api/settings/subscription', (req, res) => proxyToBackend(req, res, '/api/settings/subscription'));

// 2. SUMMARY STATS (GET /api/analytics/summary)
app.get('/api/analytics/summary', async (req, res) => {
  try {
    const response = await fetch(`${BACKEND_URL}/api/admin/dashboard`, {
      headers: {
        'x-admin-secret': 'Asif@4568'
      }
    });
    
    const data = await response.json();
    if (!response.ok) {
      return res.status(response.status).json(data);
    }
    
    const traffic = data.traffic || {};
    const leads = data.leads || {};
    const topPerforming = data.topTools?.[0]?._id || 'Mortgage Calculator';
    const conversionRate = traffic.totalPageViews > 0 
      ? `${((traffic.totalCalculations / traffic.totalPageViews) * 100).toFixed(1)}%` 
      : '0.0%';

    res.json({
      pageViews: traffic.totalPageViews || 0,
      calculations: traffic.totalCalculations || 0,
      leadsCount: leads.total || 0,
      activeTools: data.tools?.live || 30,
      topPerforming: topPerforming.split('-').map((w: string) => w.charAt(0).toUpperCase() + w.slice(1)).join(' '),
      conversionRate
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: 'Failed to fetch analytics summary' });
  }
});

// 3. RETRIEVE ALL LEADS (GET /api/leads)
app.get('/api/leads', async (req, res) => {
  try {
    const response = await fetch(`${BACKEND_URL}/api/admin/leads`, {
      headers: {
        'x-admin-secret': 'Asif@4568'
      }
    });
    const data = await response.json();
    if (!response.ok) {
      return res.status(response.status).json(data);
    }
    const leads = data.leads || [];
    const mapped = leads.map((l: any) => ({
      email: l.email,
      sourceTool: l.sourceTool || 'Newsletter Link',
      date: l.createdAt
    }));
    res.json(mapped);
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: 'Failed to retrieve leads' });
  }
});

// 4. SUBMIT NEW LEAD (POST /api/leads)
app.post('/api/leads', async (req, res) => {
  const { email, sourceTool } = req.body;
  try {
    const response = await fetch(`${BACKEND_URL}/api/leads/subscribe`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email,
        sourceTool,
        consentGiven: true,
        sourceUrl: `http://localhost:3000/tools/${sourceTool}`,
        honeypot: ''
      })
    });
    const data = await response.json();
    res.status(response.status).json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: 'Failed to subscribe lead' });
  }
});

// 5. GET ALL CONTACTS (GET /api/contact)
app.get('/api/contact', async (req, res) => {
  try {
    const response = await fetch(`${BACKEND_URL}/api/admin/contacts`, {
      headers: {
        'x-admin-secret': 'Asif@4568'
      }
    });
    const data = await response.json();
    if (!response.ok) {
      return res.status(response.status).json(data);
    }
    const contacts = data.contacts || [];
    const mapped = contacts.map((c: any) => ({
      id: c._id,
      name: c.name,
      email: c.email,
      subject: c.subject === 'bug_report' ? 'Bug Report' : c.subject === 'feature_request' ? 'Feature Request' : c.subject === 'business' ? 'Business Inquiry' : 'General Question',
      message: c.message,
      date: c.createdAt,
      status: c.status === 'new' ? 'Unread' : (c.status === 'closed' ? 'Closed' : 'Reviewed')
    }));
    res.json(mapped);
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: 'Failed to retrieve contacts' });
  }
});

// 6. POST NEW CONTACT (POST /api/contact)
app.post('/api/contact', async (req, res) => {
  const { name, email, subject, message } = req.body;
  
  // Map subject to backend enum: 'bug_report' | 'feature_request' | 'business' | 'general'
  let mappedSubject = 'general';
  if (subject === 'Bug Report') mappedSubject = 'bug_report';
  else if (subject === 'Feature Request') mappedSubject = 'feature_request';
  else if (subject === 'Business Inquiry') mappedSubject = 'business';

  try {
    const response = await fetch(`${BACKEND_URL}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name,
        email,
        subject: mappedSubject,
        message,
        honeypot: ''
      })
    });
    const data = await response.json();
    res.status(response.status).json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: 'Failed to send message' });
  }
});

// 7. LIST ALL DETAILED TOOLS PERFORMANCE (GET /api/tools)
app.get('/api/tools', async (req, res) => {
  try {
    const [toolsRes, statsRes] = await Promise.all([
      fetch(`${BACKEND_URL}/api/admin/tools`, {
        headers: { 'x-admin-secret': 'Asif@4568' }
      }),
      fetch(`${BACKEND_URL}/api/admin/analytics/summary`, {
        headers: { 'x-admin-secret': 'Asif@4568' }
      })
    ]);

    const toolsData = await toolsRes.json();
    if (!toolsRes.ok) {
      return res.status(toolsRes.status).json(toolsData);
    }

    const tools = toolsData.tools || [];
    const statsData = statsRes.ok ? await statsRes.json() : {};
    const byTool: Record<string, { views: number; calcs: number }> = {};
    if (statsData.data?.byTool) {
      for (const entry of statsData.data.byTool) {
        byTool[entry._id] = { views: entry.count, calcs: 0 };
      }
    }

    const mapped = tools.map((t: any) => {
      const stats = byTool[t.toolId] || { views: 0, calcs: 0 };
      const views = stats.views;
      const calculations = stats.calcs;
      return {
        id: t.toolId,
        name: t.name,
        views,
        calculations,
        conversionRate: views > 0 ? `${((calculations / views) * 100).toFixed(1)}%` : '0.0%'
      };
    });
    res.json(mapped);
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: 'Failed to retrieve tools' });
  }
});

// 8. UPDATE TELEMETRY INCREMENTS (POST /api/analytics/increment)
app.post('/api/analytics/increment', async (req, res) => {
  const { type, toolId } = req.body;
  
  // Map type to backend eventType: 'page_view' | 'calculation_run'
  const eventType = type === 'view' ? 'page_view' : 'calculation_run';
  
  try {
    const response = await fetch(`${BACKEND_URL}/api/analytics/event`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        eventType,
        toolId: toolId || 'general',
        sessionId: 'session-uuid-' + Date.now(),
        referrer: req.headers.referer || '',
        pageUrl: req.headers.referer || '',
        pageTitle: toolId || 'General View'
      })
    });
    const data = await response.json();
    res.status(response.status).json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: 'Failed to send increment telemetry' });
  }
});

// 9. API /api/analytics/tool/:toolId (GET)
app.get('/api/analytics/tool/:toolId', async (req, res) => {
  const { toolId } = req.params;
  try {
    const response = await fetch(`${BACKEND_URL}/api/analytics/tool/${toolId}`, {
      headers: {
        'x-admin-secret': 'Asif@4568'
      }
    });
    const data = await response.json();
    res.status(response.status).json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: 'Failed to retrieve tool analytics' });
  }
});

// Admin API proxy routes
app.get('/api/admin/stats', (req, res) => proxyToBackend(req, res, '/api/admin/stats'));
app.get('/api/admin/users', (req, res) => proxyToBackend(req, res, '/api/admin/users'));
app.get('/api/admin/users/:id', (req, res) => proxyToBackend(req, res, `/api/admin/users/${req.params.id}`));
app.patch('/api/admin/users/:id/role', (req, res) => proxyToBackend(req, res, `/api/admin/users/${req.params.id}/role`));
app.patch('/api/admin/users/:id/status', (req, res) => proxyToBackend(req, res, `/api/admin/users/${req.params.id}/status`));
app.delete('/api/admin/users/:id', (req, res) => proxyToBackend(req, res, `/api/admin/users/${req.params.id}`));
app.get('/api/admin/history', (req, res) => proxyToBackend(req, res, '/api/admin/history'));
app.delete('/api/admin/history/:id', (req, res) => proxyToBackend(req, res, `/api/admin/history/${req.params.id}`));
app.get('/api/admin/saved', (req, res) => proxyToBackend(req, res, '/api/admin/saved'));
app.get('/api/admin/favorites', (req, res) => proxyToBackend(req, res, '/api/admin/favorites'));
app.get('/api/admin/analytics', (req, res) => proxyToBackend(req, res, '/api/admin/analytics'));
app.get('/api/admin/analytics/summary', (req, res) => proxyToBackend(req, res, '/api/admin/analytics/summary'));
app.get('/api/admin/notifications', (req, res) => proxyToBackend(req, res, '/api/admin/notifications'));
app.get('/api/admin/subscriptions', (req, res) => proxyToBackend(req, res, '/api/admin/subscriptions'));
app.get('/api/admin/payments', (req, res) => proxyToBackend(req, res, '/api/admin/payments'));
app.get('/api/admin/collections', (req, res) => proxyToBackend(req, res, '/api/admin/collections'));
app.get('/api/admin/collections/:name', (req, res) => proxyToBackend(req, res, `/api/admin/collections/${req.params.name}`));
app.patch('/api/admin/contacts/:id/status', (req, res) => proxyToBackend(req, res, `/api/admin/contacts/${req.params.id}/status`));
app.get('/api/admin/search', (req, res) => proxyToBackend(req, res, '/api/admin/search'));
app.get('/api/admin/charts/user-growth', (req, res) => proxyToBackend(req, res, '/api/admin/charts/user-growth'));
app.get('/api/admin/charts/calculations', (req, res) => proxyToBackend(req, res, '/api/admin/charts/calculations'));
app.get('/api/admin/charts/calculator-popularity', (req, res) => proxyToBackend(req, res, '/api/admin/charts/calculator-popularity'));

// 10. API ADMIN QUICK ACTIONS - SITEMAP (POST /api/admin/sitemap)
app.post('/api/admin/sitemap', (req, res) => {
  exec('node d:\\CalcCommand\\backend\\scripts\\generateSitemap.js', (err, stdout, stderr) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ success: false, error: 'Sitemap generation failed' });
    }
    res.json({ success: true, message: 'XML Sitemap successfully built dynamically from database!' });
  });
});

// Vite middleware flow for developer live feedback OR production static serve
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    const url = `http://localhost:${PORT}`;
    const oscLink = `\u001b]8;;${url}\u001b\\${url}\u001b]8;;\u001b\\`;
    console.log(`Server is running at ${oscLink}`);
  });
}

startServer();
