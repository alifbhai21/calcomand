'use strict';

/**
 * CalcCommand API Test Runner & DB Verification Script
 * 
 * This script runs comprehensive test cases for all API endpoints of the backend
 * and verifies that the database is correctly updated, deleted, or unchanged.
 */

require('dotenv').config();
const mongoose = require('mongoose');
const { connectDB, disconnectDB } = require('../config/db');

// Import Mongoose Models for direct DB verification
const User = require('../models/User');
const Lead = require('../models/Lead');
const Contact = require('../models/Contact');
const Analytics = require('../models/Analytics');
const ToolStats = require('../models/ToolStats');
const Favorite = require('../models/Favorite');
const CalculationHistory = require('../models/CalculationHistory');
const SavedCalculation = require('../models/SavedCalculation');
const Subscription = require('../models/Subscription');
const Payment = require('../models/Payment');
const Tool = require('../models/Tool');

const BASE_URL = 'http://localhost:5000';
const ADMIN_SECRET = process.env.ADMIN_SECRET || 'cdd130c3ae8a664b';

// Test state variables
let testCookie = '';
let testUser = null;
let testContactId = null;
let testCalculationId = null;
let testFavoriteId = null;

// Track summary results
const results = [];

function logTestResult(name, category, endpoint, scenario, pass, details) {
  results.push({ name, category, endpoint, scenario, pass, details });
  const statusIcon = pass ? '✅ PASS' : '❌ FAIL';
  console.log(`[${category}] ${statusIcon} - ${name}\n   Endpoint: ${endpoint}\n   Scenario: ${scenario}\n   Details: ${details}\n`);
}

async function request(path, options = {}) {
  const url = `${BASE_URL}${path}`;
  
  // Attach content type by default
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  // Attach session cookies if available
  if (testCookie) {
    headers['Cookie'] = testCookie;
  }

  const response = await fetch(url, {
    ...options,
    headers
  });

  let body = null;
  const contentType = response.headers.get('content-type');
  if (contentType && contentType.includes('application/json')) {
    body = await response.json();
  } else {
    body = await response.text();
  }

  return {
    status: response.status,
    headers: response.headers,
    body
  };
}

// Helper to extract cookie from response headers
function extractCookies(headers) {
  if (typeof headers.getSetCookie === 'function') {
    return headers.getSetCookie().map(c => c.split(';')[0]).join('; ');
  } else {
    const setCookie = headers.get('set-cookie');
    if (setCookie) {
      return setCookie.split(',').map(c => c.split(';')[0].trim()).join('; ');
    }
  }
  return '';
}

async function runAllTests() {
  console.log('🚀 Starting Comprehensive API Endpoint & DB Verification Tests...\n');

  // Verify server is running
  try {
    await request('/health');
  } catch (err) {
    console.error('❌ Error: The backend server is not running on http://localhost:5000. Please start it using "npm run dev".');
    process.exit(1);
  }

  // Connect to DB
  try {
    await connectDB();
  } catch (err) {
    console.error('❌ Failed to connect to MongoDB:', err.message);
    process.exit(1);
  }

  // Cleanup before starting to avoid conflicts
  console.log('🧹 Performing pre-test cleanup...');
  await User.deleteMany({ email: 'test_runner_user@example.com' });
  await User.deleteMany({ email: 'test_runner_dup@example.com' });
  await User.deleteMany({ email: 'webhook_test@example.com' });
  await Lead.deleteMany({ email: 'test_runner_lead@example.com' });
  await Lead.deleteMany({ email: 'test_runner_bot_lead@example.com' });
  await Contact.deleteMany({ email: 'test_runner_contact@example.com' });
  await Contact.deleteMany({ email: 'test_runner_bot_contact@example.com' });
  await Analytics.deleteMany({ sessionId: 'test-runner-session-1234' });
  console.log('🧹 Cleanup complete. Running tests...\n');

  try {
    // ==========================================
    // CATEGORY 1: Public & Health Check Routes
    // ==========================================
    console.log('--- CATEGORY 1: Public & Health Check Routes ---');
    
    // 1. GET /health
    {
      const res = await request('/health');
      const pass = res.status === 200 && res.body?.status === 'ok';
      logTestResult(
        'Health Check status is OK',
        'Health',
        'GET /health',
        'Check service status',
        pass,
        `HTTP Status: ${res.status}, Status property: ${res.body?.status}`
      );
    }

    // 2. GET /ready
    {
      const res = await request('/ready');
      const pass = res.status === 200 && res.body?.status === 'ready' && res.body?.db === 'connected';
      logTestResult(
        'Database Readiness Check is ready',
        'Health',
        'GET /ready',
        'Check DB connection status',
        pass,
        `HTTP Status: ${res.status}, db: ${res.body?.db}`
      );
    }

    // 3. GET / (Root route)
    {
      const res = await request('/');
      const pass = res.status === 200 && res.body?.name === 'FinCalc Pro API';
      logTestResult(
        'API Root endpoint returns API metadata',
        'Public',
        'GET /',
        'Check root info',
        pass,
        `HTTP Status: ${res.status}, API Name: ${res.body?.name}`
      );
    }

    // 4. GET /api/tools (Get all tools)
    {
      const res = await request('/api/tools');
      const pass = res.status === 200 && res.body?.success === true && Array.isArray(res.body?.tools);
      logTestResult(
        'Get all tools returns live tools array',
        'Tools',
        'GET /api/tools',
        'Retrieve tools list',
        pass,
        `HTTP Status: ${res.status}, Total tools returned: ${res.body?.tools?.length}`
      );
    }

    // 5. GET /api/tools/:slug (Get single tool)
    {
      const res = await request('/api/tools/loan-emi-calculator');
      const pass = res.status === 200 && res.body?.success === true && res.body?.tool?.toolId === 'loan-emi-calculator';
      logTestResult(
        'Get single tool details (Success)',
        'Tools',
        'GET /api/tools/:slug',
        'Retrieve existing tool slug',
        pass,
        `HTTP Status: ${res.status}, Tool found: ${res.body?.tool?.name}`
      );
    }

    // 6. GET /api/tools/:slug (Not found scenario)
    {
      const res = await request('/api/tools/non-existent-tool-slug-abc');
      const pass = res.status === 404 && res.body?.success === false && res.body?.error?.code === 'NOT_FOUND';
      logTestResult(
        'Get single tool details (Not Found)',
        'Tools',
        'GET /api/tools/:slug',
        'Retrieve invalid tool slug',
        pass,
        `HTTP Status: ${res.status}, Error Code: ${res.body?.error?.code}`
      );
    }

    // 7. GET /api/search (Search tools)
    {
      const res = await request('/api/search?q=loan');
      const pass = res.status === 200 && res.body?.success === true && Array.isArray(res.body?.tools);
      logTestResult(
        'Search tools returns match results',
        'Tools',
        'GET /api/search',
        'Search with valid query "loan"',
        pass,
        `HTTP Status: ${res.status}, Results count: ${res.body?.tools?.length}`
      );
    }

    // 8. GET /api/currency (Proxy rate fetcher)
    {
      const res = await request('/api/currency');
      const pass = res.status === 200 && res.body?.success === true && res.body?.data?.rates;
      logTestResult(
        'Proxy Currency returns exchange rates',
        'Proxy',
        'GET /api/currency',
        'Fetch current exchange rates',
        pass,
        `HTTP Status: ${res.status}, Rates payload available: ${!!res.body?.data?.rates}`
      );
    }

    // 9. GET /api/inflation (Proxy inflation fetcher)
    {
      const res = await request('/api/inflation');
      const pass = res.status === 200 && res.body?.success === true && Array.isArray(res.body?.data);
      logTestResult(
        'Proxy Inflation returns CPI data',
        'Proxy',
        'GET /api/inflation',
        'Fetch inflation values',
        pass,
        `HTTP Status: ${res.status}, Inflation values count: ${res.body?.data?.length}`
      );
    }

    // ==========================================
    // CATEGORY 2: Authentication Endpoints
    // ==========================================
    console.log('\n--- CATEGORY 2: Authentication Endpoints ---');

    // 10. POST /api/auth/register (Success)
    {
      const preCount = await User.countDocuments({ email: 'test_runner_user@example.com' });
      const res = await request('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          email: 'test_runner_user@example.com',
          password: 'TestPassword123!',
          firstName: 'Test',
          lastName: 'Runner'
        })
      });
      const postCount = await User.countDocuments({ email: 'test_runner_user@example.com' });
      
      const pass = res.status === 201 && res.body?.success === true && (postCount - preCount === 1);
      logTestResult(
        'Register new user updates database',
        'Auth',
        'POST /api/auth/register',
        'Valid details registration',
        pass,
        `HTTP Status: ${res.status}, DB User Count before: ${preCount}, after: ${postCount}`
      );
    }

    // 11. POST /api/auth/register (Duplicate Email check)
    {
      const preCount = await User.countDocuments({ email: 'test_runner_user@example.com' });
      const res = await request('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          email: 'test_runner_user@example.com',
          password: 'AnotherPassword456!',
          firstName: 'Fake',
          lastName: 'Runner'
        })
      });
      const postCount = await User.countDocuments({ email: 'test_runner_user@example.com' });

      const pass = res.status === 400 && res.body?.success === false && res.body?.error?.code === 'VALIDATION_ERROR' && (postCount === preCount);
      logTestResult(
        'Register duplicate email fails validation without altering DB',
        'Auth',
        'POST /api/auth/register',
        'Duplicate registration',
        pass,
        `HTTP Status: ${res.status}, DB User Count before: ${preCount}, after: ${postCount} (remained same)`
      );
    }

    // 12. POST /api/auth/register (Validation failure check - missing email)
    {
      const preCount = await User.countDocuments({});
      const res = await request('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          password: 'AnotherPassword456!',
          firstName: 'NoEmail',
          lastName: 'Runner'
        })
      });
      const postCount = await User.countDocuments({});

      const pass = res.status === 400 && res.body?.success === false && (postCount === preCount);
      logTestResult(
        'Register without email fails validation and does not affect DB',
        'Auth',
        'POST /api/auth/register',
        'Invalid payload registration',
        pass,
        `HTTP Status: ${res.status}, Total DB Users before: ${preCount}, after: ${postCount}`
      );
    }

    // 13. POST /api/auth/login (Success & Cookie capture)
    {
      const res = await request('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          email: 'test_runner_user@example.com',
          password: 'TestPassword123!'
        })
      });
      testCookie = extractCookies(res.headers);
      testUser = res.body?.user;

      const pass = res.status === 200 && res.body?.success === true && testCookie.includes('accessToken');
      logTestResult(
        'Login authenticates and sets session cookies',
        'Auth',
        'POST /api/auth/login',
        'Correct password login',
        pass,
        `HTTP Status: ${res.status}, Cookies set: ${!!testCookie}`
      );
    }

    // 14. POST /api/auth/login (Invalid credentials)
    {
      const res = await request('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          email: 'test_runner_user@example.com',
          password: 'WrongPassword!'
        })
      });

      const pass = res.status === 401 && res.body?.success === false && res.body?.error?.code === 'UNAUTHORIZED';
      logTestResult(
        'Login with wrong password fails',
        'Auth',
        'POST /api/auth/login',
        'Wrong password login',
        pass,
        `HTTP Status: ${res.status}, Error Code: ${res.body?.error?.code}`
      );
    }

    // 15. GET /api/auth/me (Authenticated Session Check)
    {
      const res = await request('/api/auth/me');
      const pass = res.status === 200 && res.body?.success === true && res.body?.user?.email === 'test_runner_user@example.com';
      logTestResult(
        'Retrieve logged-in user profile context',
        'Auth',
        'GET /api/auth/me',
        'Get session details',
        pass,
        `HTTP Status: ${res.status}, Logged email: ${res.body?.user?.email}`
      );
    }

    // 16. GET /api/auth/me (Unauthenticated Check)
    {
      // Temporarily clear test cookie
      const tempCookie = testCookie;
      testCookie = '';
      const res = await request('/api/auth/me');
      testCookie = tempCookie; // restore

      const pass = res.status === 401 && res.body?.success === false && res.body?.error?.code === 'UNAUTHORIZED';
      logTestResult(
        'Retrieve context without cookie fails',
        'Auth',
        'GET /api/auth/me',
        'Unauthenticated retrieval',
        pass,
        `HTTP Status: ${res.status}, Error Code: ${res.body?.error?.code}`
      );
    }


    // ==========================================
    // CATEGORY 3: User Profile Endpoints
    // ==========================================
    console.log('\n--- CATEGORY 3: User Profile Endpoints ---');

    // 17. GET /api/user/profile
    {
      const res = await request('/api/user/profile');
      const pass = res.status === 200 && res.body?.success === true && res.body?.user?.email === 'test_runner_user@example.com';
      logTestResult(
        'Get profile returns complete details of authenticated user',
        'User',
        'GET /api/user/profile',
        'Get profile info',
        pass,
        `HTTP Status: ${res.status}, firstName: ${res.body?.user?.firstName}`
      );
    }

    // 18. PUT /api/user/profile (Success & DB Verification)
    {
      const res = await request('/api/user/profile', {
        method: 'PUT',
        body: JSON.stringify({
          firstName: 'UpdatedName',
          lastName: 'UpdatedLastName'
        })
      });
      
      const dbUser = await User.findOne({ email: 'test_runner_user@example.com' });
      const pass = res.status === 200 && res.body?.success === true && dbUser.firstName === 'UpdatedName' && dbUser.lastName === 'UpdatedLastName';
      
      logTestResult(
        'Update profile changes properties in the database',
        'User',
        'PUT /api/user/profile',
        'Update name details',
        pass,
        `HTTP Status: ${res.status}, DB verified firstName: ${dbUser.firstName}`
      );
    }

    // 19. PUT /api/user/profile (Validation Error - Duplicate Email does not change DB)
    {
      // Create a duplicate email user directly in DB
      await User.create({
        email: 'test_runner_dup@example.com',
        password: 'Password123!',
        firstName: 'Dup',
        lastName: 'User'
      });

      // Attempt to update email to the duplicate address
      const res = await request('/api/user/profile', {
        method: 'PUT',
        body: JSON.stringify({
          email: 'test_runner_dup@example.com'
        })
      });

      const dbUser = await User.findOne({ email: 'test_runner_user@example.com' });
      const pass = res.status === 400 && res.body?.success === false && dbUser !== null && dbUser.email === 'test_runner_user@example.com';
      
      logTestResult(
        'Update profile with duplicate email fails without affecting DB',
        'User',
        'PUT /api/user/profile',
        'Duplicate email edit',
        pass,
        `HTTP Status: ${res.status}, DB verified email: ${dbUser ? dbUser.email : 'null'}`
      );

      // Clean up the duplicate user
      await User.deleteOne({ email: 'test_runner_dup@example.com' });
    }


    // ==========================================
    // CATEGORY 4: Leads & Contact Endpoints (Honeypot Checks)
    // ==========================================
    console.log('\n--- CATEGORY 4: Leads & Contact Endpoints ---');

    // 20. POST /api/leads/subscribe (Success & DB Verification)
    {
      const preCount = await Lead.countDocuments({ email: 'test_runner_lead@example.com' });
      const res = await request('/api/leads/subscribe', {
        method: 'POST',
        body: JSON.stringify({
          email: 'test_runner_lead@example.com',
          consentGiven: true,
          sourceTool: 'loan-emi-calculator',
          sourceUrl: 'http://localhost:3000/tools/loan-emi-calculator',
          honeypot: ''
        })
      });
      const postCount = await Lead.countDocuments({ email: 'test_runner_lead@example.com' });

      const pass = res.status === 200 && res.body?.success === true && (postCount - preCount === 1);
      logTestResult(
        'Subscribe Lead successfully updates leads collection',
        'Leads',
        'POST /api/leads/subscribe',
        'Valid Lead subscribe',
        pass,
        `HTTP Status: ${res.status}, DB Leads before: ${preCount}, after: ${postCount}`
      );
    }

    // 21. POST /api/leads/subscribe (Honeypot filled scenario)
    {
      const preCount = await Lead.countDocuments({ email: 'test_runner_bot_lead@example.com' });
      const res = await request('/api/leads/subscribe', {
        method: 'POST',
        body: JSON.stringify({
          email: 'test_runner_bot_lead@example.com',
          consentGiven: true,
          sourceTool: 'loan-emi-calculator',
          sourceUrl: 'http://localhost:3000/tools/loan-emi-calculator',
          honeypot: 'i-am-a-bot' // bot fills honeypot
        })
      });
      const postCount = await Lead.countDocuments({ email: 'test_runner_bot_lead@example.com' });

      const pass = res.status === 200 && res.body?.success === true && (postCount === preCount);
      logTestResult(
        'Lead Subscription with Honeypot returns 200 but ignores DB persistence',
        'Leads',
        'POST /api/leads/subscribe',
        'Spam bot subscribe',
        pass,
        `HTTP Status: ${res.status}, DB Leads before: ${preCount}, after: ${postCount} (remained same)`
      );
    }

    // 22. POST /api/contact (Success & DB Verification)
    {
      const preCount = await Contact.countDocuments({ email: 'test_runner_contact@example.com' });
      const res = await request('/api/contact', {
        method: 'POST',
        body: JSON.stringify({
          name: 'Test Runner',
          email: 'test_runner_contact@example.com',
          subject: 'general',
          message: 'This is a test message from the automated runner.',
          toolId: 'income-tax-calculator',
          honeypot: ''
        })
      });
      const postCount = await Contact.countDocuments({ email: 'test_runner_contact@example.com' });
      
      if (res.body?.id) {
        testContactId = res.body.id;
      } else {
        // Find it directly
        const c = await Contact.findOne({ email: 'test_runner_contact@example.com' });
        if (c) testContactId = c._id.toString();
      }

      const pass = res.status === 201 && res.body?.success === true && (postCount - preCount === 1) && testContactId !== null;
      logTestResult(
        'Submit Contact Form successfully updates contacts collection',
        'Contact',
        'POST /api/contact',
        'Valid contact form submission',
        pass,
        `HTTP Status: ${res.status}, DB Contact Count before: ${preCount}, after: ${postCount}`
      );
    }

    // 23. POST /api/contact (Honeypot filled scenario)
    {
      const preCount = await Contact.countDocuments({ email: 'test_runner_bot_contact@example.com' });
      const res = await request('/api/contact', {
        method: 'POST',
        body: JSON.stringify({
          name: 'Spam Bot',
          email: 'test_runner_bot_contact@example.com',
          subject: 'Spam',
          message: 'Buy our products.',
          toolId: 'income-tax-calculator',
          honeypot: 'bot-fill-value'
        })
      });
      const postCount = await Contact.countDocuments({ email: 'test_runner_bot_contact@example.com' });

      const pass = res.status === 200 && res.body?.success === true && (postCount === preCount);
      logTestResult(
        'Submit Contact Form with Honeypot returns 200 but ignores DB persistence',
        'Contact',
        'POST /api/contact',
        'Spam bot contact submission',
        pass,
        `HTTP Status: ${res.status}, DB Contact Count before: ${preCount}, after: ${postCount} (remained same)`
      );
    }


    // ==========================================
    // CATEGORY 5: Analytics Endpoints
    // ==========================================
    console.log('\n--- CATEGORY 5: Analytics Endpoints ---');

    // 24. POST /api/analytics/event (Success & DB Verification)
    {
      const dateStr = new Date().toISOString().slice(0, 10);
      const preCount = await Analytics.countDocuments({ sessionId: 'test-runner-session-1234' });
      
      // Get baseline calculations stats for tools
      const toolStatsBefore = await ToolStats.findOne({ toolId: 'loan-emi-calculator', date: dateStr });
      const viewsBefore = toolStatsBefore ? toolStatsBefore.pageViews : 0;

      const res = await request('/api/analytics/event', {
        method: 'POST',
        body: JSON.stringify({
          eventType: 'page_view',
          toolId: 'loan-emi-calculator',
          sessionId: 'test-runner-session-1234',
          pageUrl: 'http://localhost:3000/tools/loan-emi-calculator',
          pageTitle: 'Free Loan Calculator'
        })
      });

      // Wait a brief moment for async analytics processing
      await new Promise(resolve => setTimeout(resolve, 500));

      const postCount = await Analytics.countDocuments({ sessionId: 'test-runner-session-1234' });
      const toolStatsAfter = await ToolStats.findOne({ toolId: 'loan-emi-calculator', date: dateStr });
      const viewsAfter = toolStatsAfter ? toolStatsAfter.pageViews : 0;

      const pass = res.status === 200 && res.body?.success === true && (postCount - preCount === 1) && (viewsAfter - viewsBefore === 1);
      logTestResult(
        'Log Analytics Event updates both analytics and toolstats collections',
        'Analytics',
        'POST /api/analytics/event',
        'Page view event',
        pass,
        `HTTP Status: ${res.status}, DB event inserted: ${postCount - preCount === 1}, DB tool pageViews before: ${viewsBefore}, after: ${viewsAfter}`
      );
    }

    // 25. POST /api/analytics/event (Validation Failure check)
    {
      const preCount = await Analytics.countDocuments({});
      const res = await request('/api/analytics/event', {
        method: 'POST',
        body: JSON.stringify({
          toolId: 'loan-emi-calculator',
          sessionId: 'test-runner-session-1234'
          // missing eventType
        })
      });
      const postCount = await Analytics.countDocuments({});

      const pass = res.status === 200 && res.body?.success === true && (postCount === preCount);
      logTestResult(
        'Log Analytics Event fails on validation without affecting DB',
        'Analytics',
        'POST /api/analytics/event',
        'Missing eventType payload',
        pass,
        `HTTP Status: ${res.status}, DB count before: ${preCount}, after: ${postCount}`
      );
    }


    // ==========================================
    // CATEGORY 6: Calculations & History Endpoints
    // ==========================================
    console.log('\n--- CATEGORY 6: Calculations & History Endpoints ---');

    // 26. POST /api/history/save (Success & DB Verification)
    {
      const preCount = await CalculationHistory.countDocuments({ userId: testUser.id });
      const res = await request('/api/history/save', {
        method: 'POST',
        body: JSON.stringify({
          toolName: 'Loan EMI Calculator',
          inputs: { principal: 250000, rate: 7.5 },
          outputs: { emi: 4890 }
        })
      });
      const postCount = await CalculationHistory.countDocuments({ userId: testUser.id });

      const pass = res.status === 201 && res.body?.success === true && (postCount - preCount === 1);
      logTestResult(
        'Save Calculation History updates calculationhistories collection',
        'History',
        'POST /api/history/save',
        'Save calculation feed item',
        pass,
        `HTTP Status: ${res.status}, History entries before: ${preCount}, after: ${postCount}`
      );
    }

    // 27. GET /api/history
    {
      const res = await request('/api/history');
      const pass = res.status === 200 && res.body?.success === true && Array.isArray(res.body?.history) && res.body?.history?.length > 0;
      logTestResult(
        'Get History Feed retrieves user calculation feed',
        'History',
        'GET /api/history',
        'Fetch history feeds',
        pass,
        `HTTP Status: ${res.status}, Feed length returned: ${res.body?.history?.length}`
      );
    }

    // 28. POST /api/calculations/save (Share Calculation - Success & DB Verification)
    {
      const preCount = await SavedCalculation.countDocuments({ userId: testUser.id });
      const res = await request('/api/calculations/save', {
        method: 'POST',
        body: JSON.stringify({
          toolId: 'loan-emi-calculator',
          title: 'Runner Share Loan',
          inputs: { principal: 500000 },
          outputs: { emi: 10234 }
        })
      });
      if (res.body?.calculation?._id) {
        testCalculationId = res.body.calculation._id;
      }
      const postCount = await SavedCalculation.countDocuments({ userId: testUser.id });

      const pass = res.status === 201 && res.body?.success === true && (postCount - preCount === 1) && testCalculationId !== null;
      logTestResult(
        'Share Calculation permanently saves calculation outputs to DB',
        'Calculations',
        'POST /api/calculations/save',
        'Save permanent calculation for share link',
        pass,
        `HTTP Status: ${res.status}, Saved entries before: ${preCount}, after: ${postCount}`
      );
    }

    // 29. GET /api/calculations
    {
      const res = await request('/api/calculations');
      const pass = res.status === 200 && res.body?.success === true && Array.isArray(res.body?.calculations) && res.body?.calculations?.length > 0;
      logTestResult(
        'List Shared Calculations returns all saved calculations',
        'Calculations',
        'GET /api/calculations',
        'Fetch all user shared calculations',
        pass,
        `HTTP Status: ${res.status}, Shared count: ${res.body?.calculations?.length}`
      );
    }

    // 30. DELETE /api/calculations/:id (Delete saved calculation & DB Verification)
    {
      const preCount = await SavedCalculation.countDocuments({ userId: testUser.id });
      const res = await request(`/api/calculations/${testCalculationId}`, {
        method: 'DELETE'
      });
      const postCount = await SavedCalculation.countDocuments({ userId: testUser.id });

      const pass = res.status === 200 && res.body?.success === true && (preCount - postCount === 1);
      logTestResult(
        'Delete Shared Calculation removes the entry from the database',
        'Calculations',
        'DELETE /api/calculations/:id',
        'Delete specific calculation',
        pass,
        `HTTP Status: ${res.status}, DB counts before: ${preCount}, after: ${postCount}`
      );
    }


    // ==========================================
    // CATEGORY 7: Favorites Endpoints
    // ==========================================
    console.log('\n--- CATEGORY 7: Favorites Endpoints ---');

    // 31. POST /api/favorites (Add Favorite & DB Verification)
    {
      const preCount = await Favorite.countDocuments({ userId: testUser.id });
      const res = await request('/api/favorites', {
        method: 'POST',
        body: JSON.stringify({
          toolId: 'loan-emi-calculator'
        })
      });
      if (res.body?.favorite?._id) {
        testFavoriteId = res.body.favorite._id;
      }
      const postCount = await Favorite.countDocuments({ userId: testUser.id });

      const pass = res.status === 201 && res.body?.success === true && (postCount - preCount === 1) && testFavoriteId !== null;
      logTestResult(
        'Add Favorite saves favorite mapping to database',
        'Favorites',
        'POST /api/favorites',
        'Favorite a tool',
        pass,
        `HTTP Status: ${res.status}, Favorites count before: ${preCount}, after: ${postCount}`
      );
    }

    // 32. GET /api/favorites
    {
      const res = await request('/api/favorites');
      const pass = res.status === 200 && res.body?.success === true && Array.isArray(res.body?.favorites) && res.body?.favorites?.length > 0;
      logTestResult(
        'List Favorites returns all favorited items',
        'Favorites',
        'GET /api/favorites',
        'Get all favorites',
        pass,
        `HTTP Status: ${res.status}, Favorites count: ${res.body?.favorites?.length}`
      );
    }

    // 33. DELETE /api/favorites/:id (Remove favorite & DB Verification)
    {
      const preCount = await Favorite.countDocuments({ userId: testUser.id });
      // Delete using toolId slug or object id
      const res = await request(`/api/favorites/loan-emi-calculator`, {
        method: 'DELETE'
      });
      const postCount = await Favorite.countDocuments({ userId: testUser.id });

      const pass = res.status === 200 && res.body?.success === true && (preCount - postCount === 1);
      logTestResult(
        'Delete Favorite removes mapping from database',
        'Favorites',
        'DELETE /api/favorites/:id',
        'Remove tool from favorites',
        pass,
        `HTTP Status: ${res.status}, Favorites in DB before: ${preCount}, after: ${postCount}`
      );
    }


    // ==========================================
    // CATEGORY 8: Subscription & Payment Endpoints
    // ==========================================
    console.log('\n--- CATEGORY 8: Subscription & Payment Endpoints ---');

    // 34. POST /api/payment/create-checkout (Mock Checkout check)
    {
      const res = await request('/api/payment/create-checkout', {
        method: 'POST',
        body: JSON.stringify({
          plan: 'monthly'
        })
      });

      const pass = res.status === 200 && res.body?.success === true && res.body?.sessionId;
      logTestResult(
        'Create Checkout Session returns mock or live Stripe redirection URL',
        'Subscription',
        'POST /api/payment/create-checkout',
        'Create checkout session',
        pass,
        `HTTP Status: ${res.status}, Checkout session ID: ${res.body?.sessionId}`
      );
    }

    // 35. POST /api/subscription (Dev Override to Premium & DB Verification)
    {
      const res = await request('/api/subscription', {
        method: 'POST',
        body: JSON.stringify({
          plan: 'premium',
          durationDays: 30
        })
      });

      const dbSub = await Subscription.findOne({ userId: testUser.id });
      const dbUser = await User.findById(testUser.id);
      
      const pass = res.status === 200 && res.body?.success === true && dbSub?.plan === 'premium' && dbUser?.role === 'premium';
      logTestResult(
        'Update Subscription dev override upgrades user to premium in DB',
        'Subscription',
        'POST /api/subscription',
        'Dev override active plan to premium',
        pass,
        `HTTP Status: ${res.status}, DB subscription plan: ${dbSub?.plan}, DB user role: ${dbUser?.role}`
      );
    }

    // 36. GET /api/subscription/premium-access
    {
      const res = await request('/api/subscription/premium-access');
      const pass = res.status === 200 && res.body?.success === true && res.body?.premiumAccess === true;
      logTestResult(
        'Verify Premium Access returns true for upgraded users',
        'Subscription',
        'GET /api/subscription/premium-access',
        'Check premium validity status',
        pass,
        `HTTP Status: ${res.status}, Premium access check: ${res.body?.premiumAccess}`
      );
    }

    // 37. POST /api/payment/webhook (Mock checkout webhook event & DB Verification)
    {
      // Create a test user for webhook check so we don't disrupt current login
      const whUser = await User.create({
        email: 'webhook_test@example.com',
        password: 'WebhookPass1!',
        firstName: 'Webhook',
        lastName: 'Test',
        role: 'user'
      });

      const mockSessionId = 'wh_session_' + Math.random().toString(36).substring(7);
      
      // Post mock Stripe webhook event checkout.session.completed
      const res = await request('/api/payment/webhook', {
        method: 'POST',
        body: JSON.stringify({
          type: 'checkout.session.completed',
          data: {
            object: {
              id: mockSessionId,
              client_reference_id: whUser._id.toString(),
              customer: 'cus_test123',
              subscription: 'sub_test123',
              amount_total: 1900,
              currency: 'usd'
            }
          }
        })
      });

      const dbPayment = await Payment.findOne({ stripeSessionId: mockSessionId });
      const dbSub = await Subscription.findOne({ userId: whUser._id });
      const dbUserUpdated = await User.findById(whUser._id);

      const pass = res.status === 200 && dbPayment !== null && dbPayment.amount === 19 && dbSub !== null && dbSub.plan === 'premium' && dbUserUpdated.role === 'premium';
      logTestResult(
        'Webhook checkout.session.completed inserts payment, creates subscription and upgrades user role in DB',
        'Subscription',
        'POST /api/payment/webhook',
        'Stripe webhook session complete event',
        pass,
        `HTTP Status: ${res.status}, Payment inserted: ${dbPayment !== null}, Sub plan: ${dbSub?.plan}, User upgraded: ${dbUserUpdated?.role === 'premium'}`
      );

      // Clean up webhook test user & subscription
      await Payment.deleteOne({ stripeSessionId: mockSessionId });
      await Subscription.deleteOne({ userId: whUser._id });
      await User.deleteOne({ _id: whUser._id });
    }


    // ==========================================
    // CATEGORY 9: Admin Endpoints
    // ==========================================
    console.log('\n--- CATEGORY 9: Admin Endpoints ---');

    // Headers for admin endpoints
    const adminHeaders = {
      'x-admin-secret': ADMIN_SECRET
    };

    // 38. GET /api/admin/dashboard
    {
      const res = await request('/api/admin/dashboard', {
        headers: adminHeaders
      });

      const pass = res.status === 200 && res.body?.success === true && res.body?.db && res.body?.tools && res.body?.leads;
      logTestResult(
        'Admin Dashboard Overview returns system stats',
        'Admin',
        'GET /api/admin/dashboard',
        'Authenticated dashboard statistics',
        pass,
        `HTTP Status: ${res.status}, DB connected status: ${res.body?.db?.status}`
      );
    }

    // 39. GET /api/admin/tools
    {
      const res = await request('/api/admin/tools', {
        headers: adminHeaders
      });

      const pass = res.status === 200 && res.body?.success === true && Array.isArray(res.body?.tools);
      logTestResult(
        'Admin Tools List returns all tools in system',
        'Admin',
        'GET /api/admin/tools',
        'Authenticated tools list retrieval',
        pass,
        `HTTP Status: ${res.status}, Total tools returned: ${res.body?.tools?.length}`
      );
    }

    // 40. PATCH /api/admin/tools/:toolId/toggle (Toggle Live status & DB Verification)
    {
      // Find a tool to toggle
      const sampleTool = await Tool.findOne({ toolId: 'loan-emi-calculator' });
      const originalIsLive = sampleTool.isLive;

      const res = await request(`/api/admin/tools/loan-emi-calculator/toggle`, {
        method: 'PATCH',
        headers: adminHeaders
      });

      const dbToolToggled = await Tool.findOne({ toolId: 'loan-emi-calculator' });
      const pass = res.status === 200 && res.body?.success === true && dbToolToggled.isLive === !originalIsLive;

      logTestResult(
        'Admin Toggle Tool Live status updates the tool in DB',
        'Admin',
        'PATCH /api/admin/tools/:toolId/toggle',
        'Toggle tool isLive state',
        pass,
        `HTTP Status: ${res.status}, Original live status: ${originalIsLive}, New live status: ${dbToolToggled.isLive}`
      );

      // Restore original state
      await Tool.findOneAndUpdate({ toolId: 'loan-emi-calculator' }, { isLive: originalIsLive });
    }

    // 41. GET /api/admin/leads
    {
      const res = await request('/api/admin/leads', {
        headers: adminHeaders
      });

      const pass = res.status === 200 && res.body?.success === true && Array.isArray(res.body?.leads);
      logTestResult(
        'Admin Leads List returns paginated email lists',
        'Admin',
        'GET /api/admin/leads',
        'Authenticated leads query',
        pass,
        `HTTP Status: ${res.status}, Leads returned: ${res.body?.leads?.length}`
      );
    }

    // 42. GET /api/admin/contacts
    {
      const res = await request('/api/admin/contacts', {
        headers: adminHeaders
      });

      const pass = res.status === 200 && res.body?.success === true && Array.isArray(res.body?.contacts);
      logTestResult(
        'Admin Contacts List returns paginated forms list',
        'Admin',
        'GET /api/admin/contacts',
        'Authenticated contacts query',
        pass,
        `HTTP Status: ${res.status}, Contacts returned: ${res.body?.contacts?.length}`
      );
    }

    // 43. PATCH /api/admin/contacts/:id/status (Contact status transitions & DB Verification)
    {
      if (testContactId) {
        const preContact = await Contact.findById(testContactId);
        const originalStatus = preContact.status; // 'new'

        const res = await request(`/api/admin/contacts/${testContactId}/status`, {
          method: 'PATCH',
          headers: adminHeaders,
          body: JSON.stringify({
            status: 'read'
          })
        });

        const postContact = await Contact.findById(testContactId);
        const pass = res.status === 200 && res.body?.success === true && postContact.status === 'read';
        
        logTestResult(
          'Admin Update Contact Status transitions support ticket status in DB',
          'Admin',
          'PATCH /api/admin/contacts/:id/status',
          'Transition contact status to "read"',
          pass,
          `HTTP Status: ${res.status}, Original status: ${originalStatus}, New status in DB: ${postContact.status}`
        );
      } else {
        logTestResult(
          'Admin Update Contact Status transitions support ticket status in DB',
          'Admin',
          'PATCH /api/admin/contacts/:id/status',
          'Transition contact status to "read"',
          false,
          'Test contact ID was not generated in preceding tests.'
        );
      }
    }

    // 44. GET /api/admin/raw-events
    {
      const res = await request('/api/admin/raw-events', {
        headers: adminHeaders
      });

      const pass = res.status === 200 && res.body?.success === true && Array.isArray(res.body?.events);
      logTestResult(
        'Admin Raw Events returns event analytics logs',
        'Admin',
        'GET /api/admin/raw-events',
        'Authenticated raw events logs',
        pass,
        `HTTP Status: ${res.status}, Events returned: ${res.body?.events?.length}`
      );
    }

  } catch (err) {
    console.error('💥 Test execution crashed with error:', err);
  } finally {
    // ==========================================
    // TEARDOWN & CLEANUP PHASE
    // ==========================================
    console.log('\n🧹 Performing Teardown & Post-test Cleanup...');

    try {
      if (testUser?.id) {
        const userId = testUser.id;
        
        // Delete all data created for the test runner user
        const delUserRes = await User.deleteOne({ _id: userId });
        const delHistRes = await CalculationHistory.deleteMany({ userId });
        const delCalcRes = await SavedCalculation.deleteMany({ userId });
        const delFavRes = await Favorite.deleteMany({ userId });
        const delSubRes = await Subscription.deleteOne({ userId });
        const delPayRes = await Payment.deleteMany({ userId });

        console.log(`   - Deleted user, subscriptions, payments, histories, favorites, calculations associated with userId: ${userId}`);
      }

      if (testContactId) {
        await Contact.deleteOne({ _id: testContactId });
        console.log(`   - Deleted contact with ID: ${testContactId}`);
      }

      // Delete other test-runner matching records
      await Lead.deleteMany({ email: 'test_runner_lead@example.com' });
      await Lead.deleteMany({ email: 'test_runner_bot_lead@example.com' });
      await Contact.deleteMany({ email: 'test_runner_bot_contact@example.com' });
      await Analytics.deleteMany({ sessionId: 'test-runner-session-1234' });
      console.log('   - Deleted temporary leads, contacts, and analytics sessions.');

      console.log('✅ Teardown complete.');
    } catch (cleanErr) {
      console.error('⚠️ Warning: Error during test data cleanup:', cleanErr.message);
    }

    // Disconnect from MongoDB
    await disconnectDB();

    // Summary report
    console.log('\n================================================================');
    console.log('📊 FINAL TEST SUMMARY REPORT');
    console.log('================================================================');
    const totalTests = results.length;
    const passedTests = results.filter(r => r.pass).length;
    const failedTests = totalTests - passedTests;

    console.log(`Total Scenarios Tested: ${totalTests}`);
    console.log(`Passed:                 ${passedTests} ✅`);
    console.log(`Failed:                 ${failedTests} ${failedTests > 0 ? '❌' : '🎉'}`);
    console.log('================================================================\n');

    if (failedTests > 0) {
      console.log('❌ One or more tests failed. Check logs above.');
      process.exit(1);
    } else {
      console.log('🎉 All API endpoints and database integrity checks passed successfully!');
      process.exit(0);
    }
  }
}

// Run the suite
runAllTests();
