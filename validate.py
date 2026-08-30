import urllib.request, urllib.error, json, sys

results = {}

def test_endpoint(name, url, method='GET', data=None):
    try:
        req = urllib.request.Request(url, method=method)
        if data:
            req.data = json.dumps(data).encode()
            req.add_header('Content-Type', 'application/json')
        resp = urllib.request.urlopen(req, timeout=5)
        body = resp.read().decode()
        try:
            body_json = json.loads(body)
        except:
            body_json = None
        results[name] = {
            'status': resp.status,
            'ok': True,
            'body_preview': body[:200] if not body_json else json.dumps(body_json)[:200],
        }
    except urllib.error.HTTPError as e:
        body = e.read().decode() if e.fp else ''
        results[name] = {
            'status': e.code,
            'ok': e.code < 400,
            'error': body[:200],
        }
    except Exception as e:
        results[name] = {
            'status': 0,
            'ok': False,
            'error': str(e)[:200],
        }

# Backend health
test_endpoint('GET /health', 'http://localhost:5000/health')
test_endpoint('GET /ready', 'http://localhost:5000/ready')
test_endpoint('GET /', 'http://localhost:5000/')

# Auth
test_endpoint('POST /api/auth/register', 'http://localhost:5000/api/auth/register', 'POST', {'email': 'testvalidate@test.com', 'password': 'Test1234!', 'name': 'Test User'})
test_endpoint('POST /api/auth/login', 'http://localhost:5000/api/auth/login', 'POST', {'email': 'testvalidate@test.com', 'password': 'Test1234!'})
test_endpoint('GET /api/auth/me', 'http://localhost:5000/api/auth/me')

# User
test_endpoint('GET /api/user/settings', 'http://localhost:5000/api/user/settings')
test_endpoint('PUT /api/user/settings', 'http://localhost:5000/api/user/settings', 'PUT', {})

# History
test_endpoint('GET /api/history', 'http://localhost:5000/api/history')

# Calculations
test_endpoint('GET /api/calculations', 'http://localhost:5000/api/calculations')

# Favorites
test_endpoint('GET /api/favorites', 'http://localhost:5000/api/favorites')

# Tools
test_endpoint('GET /api/tools', 'http://localhost:5000/api/tools')

# Analytics
test_endpoint('POST /api/analytics/event', 'http://localhost:5000/api/analytics/event', 'POST', {'event': 'test'})

# Contact
test_endpoint('POST /api/contact', 'http://localhost:5000/api/contact', 'POST', {'name': 'Test', 'email': 'test@test.com', 'message': 'Test'})

# Leads
test_endpoint('POST /api/leads/subscribe', 'http://localhost:5000/api/leads/subscribe', 'POST', {'email': 'testvalidate@test.com'})

# Sitemap
test_endpoint('GET /api/sitemap/generate', 'http://localhost:5000/api/sitemap/generate')

# Admin
test_endpoint('GET /api/admin/dashboard', 'http://localhost:5000/api/admin/dashboard')
test_endpoint('GET /api/admin/users', 'http://localhost:5000/api/admin/users')

# Search
test_endpoint('GET /api/search', 'http://localhost:5000/api/search?q=mortgage')

# Export
test_endpoint('GET /api/export', 'http://localhost:5000/api/export')

# Payment
test_endpoint('GET /api/payment/plans', 'http://localhost:5000/api/payment/plans')

# Subscription
test_endpoint('GET /api/subscription', 'http://localhost:5000/api/subscription')

# Email
test_endpoint('POST /api/email/verify-otp', 'http://localhost:5000/api/email/verify-otp', 'POST', {'email': 'testvalidate@test.com', 'otp': '123456'})

# Frontend
test_endpoint('GET / (frontend)', 'http://localhost:3000/')

# Print results
print('=' * 80)
print('VALIDATION REPORT - API ENDPOINTS')
print('=' * 80)
ok_count = 0
fail_count = 0
for name in sorted(results.keys()):
    r = results[name]
    status = 'OK' if r['ok'] else 'FAIL'
    if r['ok']:
        ok_count += 1
    else:
        fail_count += 1
    print(f'  [{status}] {name}: {r["status"]}')
    if not r['ok']:
        err = r.get('error', '')
        print(f'       Error: {err[:120]}')
    else:
        body = r.get('body_preview', '')
        print(f'       Body: {body[:120]}')
    print()

print(f'Total: {ok_count} OK, {fail_count} FAIL out of {len(results)}')
