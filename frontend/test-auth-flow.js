/**
 * Diagnostic script: traces the full auth cookie flow.
 * Run: node test-auth-flow.js
 * Requires backend on :5000, frontend on :3000
 */

const BACKEND = 'http://localhost:5000';
const FRONTEND = 'http://localhost:3000';

function parseCookies(setCookieHeaders) {
  if (!setCookieHeaders) return {};
  const headers = Array.isArray(setCookieHeaders) ? setCookieHeaders : [setCookieHeaders];
  const cookies = {};
  for (const h of headers) {
    const parts = h.split(';')[0].split('=');
    const name = parts[0].trim();
    const value = parts.slice(1).join('=').trim();
    cookies[name] = value;
  }
  return cookies;
}

function cookieString(cookies) {
  return Object.entries(cookies).map(([k, v]) => `${k}=${v}`).join('; ');
}

async function test() {
  const email = 'diagnostictest@example.com';
  const password = 'Test1234!';

  console.log('=== STEP 0: Register test user (backend direct) ===');
  const regRes = await fetch(`${BACKEND}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fullName: 'Diagnostic Test', email, password }),
  });
  const regData = await regRes.json();
  console.log('  Status:', regRes.status, regData.message || regData.error?.message || '');
  console.log();

  console.log('=== STEP 1: Login via BACKEND DIRECTLY ===');
  const loginRes = await fetch(`${BACKEND}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const allHeaders = {};
  loginRes.headers.forEach((v, k) => { allHeaders[k] = v; });
  const loginSetCookie = loginRes.headers.getSetCookie?.() || [];
  const loginCookies = parseCookies(loginSetCookie);
  console.log('  Status:', loginRes.status);
  console.log('  ALL response headers:', Object.keys(allHeaders));
  console.log('  getSetCookie() count:', loginSetCookie.length);
  console.log('  Parsed cookies:', Object.keys(loginCookies));
  console.log('  accessToken present:', !!loginCookies.accessToken);
  console.log('  refreshToken present:', !!loginCookies.refreshToken);
  console.log();

  if (!loginCookies.accessToken) {
    console.log('FATAL: No cookies from backend login. Dumping raw headers:');
    console.log(JSON.stringify(allHeaders, null, 2));
    return;
  }

  console.log('=== STEP 2: GET /auth/me via BACKEND DIRECTLY ===');
  const meRes = await fetch(`${BACKEND}/api/auth/me`, {
    headers: { 'Cookie': cookieString(loginCookies) },
  });
  const meData = await meRes.json();
  console.log('  Status:', meRes.status);
  console.log('  Response:', JSON.stringify(meData).slice(0, 200));
  console.log();

  console.log('=== STEP 3: Login via FRONTEND PROXY ===');
  const feLoginRes = await fetch(`${FRONTEND}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const feAllHeaders = {};
  feLoginRes.headers.forEach((v, k) => { feAllHeaders[k] = v; });
  const feSetCookie = feLoginRes.headers.getSetCookie?.() || [];
  const feCookies = parseCookies(feSetCookie);
  console.log('  Status:', feLoginRes.status);
  console.log('  ALL response headers:', Object.keys(feAllHeaders));
  console.log('  getSetCookie() count:', feSetCookie.length);
  console.log('  Parsed cookies:', Object.keys(feCookies));
  console.log('  accessToken present:', !!feCookies.accessToken);
  console.log('  refreshToken present:', !!feCookies.refreshToken);
  console.log();

  if (!feCookies.accessToken) {
    console.log('FATAL: No cookies from frontend proxy login.');
    console.log('Raw Set-Cookie:', feAllHeaders['set-cookie'] || 'NONE');
    return;
  }

  console.log('=== STEP 4: GET /auth/me via FRONTEND PROXY ===');
  const feMeRes = await fetch(`${FRONTEND}/api/auth/me`, {
    headers: { 'Cookie': cookieString(feCookies) },
  });
  const feMeData = await feMeRes.json();
  console.log('  Status:', feMeRes.status);
  console.log('  Response:', JSON.stringify(feMeData).slice(0, 200));
  console.log();

  console.log('=== STEP 5: POST /auth/refresh via FRONTEND PROXY ===');
  const feRefreshRes = await fetch(`${FRONTEND}/api/auth/refresh`, {
    method: 'POST',
    headers: { 'Cookie': cookieString(feCookies) },
  });
  const feRefreshSetCookie = feRefreshRes.headers.getSetCookie?.() || [];
  const feRefreshCookies = parseCookies(feRefreshSetCookie);
  const feRefreshData = await feRefreshRes.json();
  console.log('  Status:', feRefreshRes.status);
  console.log('  Response:', JSON.stringify(feRefreshData).slice(0, 200));
  console.log('  New cookies from refresh:', Object.keys(feRefreshCookies));
  console.log();

  console.log('=== STEP 6: Compare Set-Cookie raw values ===');
  console.log('  Backend login Set-Cookie count:', loginSetCookie.length);
  loginSetCookie.forEach((h, i) => console.log(`    [${i}]:`, h.slice(0, 100)));
  console.log('  Proxy login Set-Cookie count:', feSetCookie.length);
  feSetCookie.forEach((h, i) => console.log(`    [${i}]:`, h.slice(0, 100)));
  console.log('  Proxy refresh Set-Cookie count:', feRefreshSetCookie.length);
  feRefreshSetCookie.forEach((h, i) => console.log(`    [${i}]:`, h.slice(0, 100)));
}

test().catch(console.error);
