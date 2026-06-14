'use strict';

/**
 * CalcCommand Postman API Runner & DB Auditor
 * 
 * Act as: Senior Backend QA Engineer + Backend Developer + Database Auditor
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

// Dynamic test state
const uniqueId = Math.random().toString(36).substring(7);
const testEmail = `postman_qa_${uniqueId}@example.com`;
const testPassword = 'PostmanSecure123!';
const testLeadEmail = `lead_qa_${uniqueId}@example.com`;
const testContactEmail = `contact_qa_${uniqueId}@example.com`;

let accessToken = '';
let testCookie = '';
let testUserId = null;
let savedCalculationId = null;
let contactSubmissionId = null;

const results = [];
const dbVerifications = [];
const performanceStats = [];
const securityObservations = [];

function logTerminal(status, method, endpoint, scenario, details) {
  const icon = status ? '✓' : '✗';
  console.log(`[${icon}] ${method} ${endpoint} - ${scenario} (${details})`);
}

async function request(method, path, body = null, headers = {}) {
  const url = `${BASE_URL}${path}`;
  const defaultHeaders = {
    'Content-Type': 'application/json',
    ...headers
  };
  if (testCookie) {
    defaultHeaders['Cookie'] = testCookie;
  }
  if (accessToken) {
    defaultHeaders['Authorization'] = `Bearer ${accessToken}`;
  }

  const startTime = Date.now();
  let response;
  let responseBody = null;

  try {
    const options = {
      method,
      headers: defaultHeaders
    };
    if (body) {
      options.body = typeof body === 'string' ? body : JSON.stringify(body);
    }
    
    response = await fetch(url, options);
    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      responseBody = await response.json();
    } else {
      responseBody = await response.text();
    }
  } catch (err) {
    const latency = Date.now() - startTime;
    return { status: 500, error: err.message, body: null, latency };
  }

  const latency = Date.now() - startTime;
  
  // Extract cookies if present
  const setCookie = response.headers.get('set-cookie');
  if (setCookie) {
    const cookies = setCookie.split(',').map(c => c.split(';')[0].trim()).join('; ');
    testCookie = cookies;
  }

  return {
    status: response.status,
    headers: response.headers,
    body: responseBody,
    latency
  };
}

async function runTests() {
  console.log('================================================================');
  console.log('🚀 INITIALIZING POSTMAN END-TO-END QA SUITE & DB AUDIT');
  console.log('================================================================\n');

  // 1. DB Connection
  try {
    await connectDB();
    console.log('[✓] Connected to MongoDB Atlas successfully');
  } catch (err) {
    console.error('[✗] MongoDB connection failed:', err.message);
    process.exit(1);
  }

  // Double check server is running
  try {
    const health = await request('GET', '/health');
    if (health.status !== 200) {
      throw new Error(`Health returned status ${health.status}`);
    }
    console.log('[✓] FinCalc Pro Backend server reachable at http://localhost:5000\n');
  } catch (err) {
    console.error('[✗] Failed to reach backend server. Please verify "npm run dev" is running.');
    await disconnectDB();
    process.exit(1);
  }

  // ==========================================
  // CATEGORY 1: Auth Endpoints
  // ==========================================
  console.log('--- CATEGORY 1: Auth ---');

  // Register User
  {
    const payload = {
      email: testEmail,
      password: testPassword,
      firstName: 'Postman',
      lastName: 'QA'
    };
    const res = await request('POST', '/api/auth/register', payload);
    const passed = res.status === 201 && res.body?.success === true;
    
    // DB verification
    const dbUser = await User.findOne({ email: testEmail });
    const dbVerified = dbUser !== null && dbUser.firstName === 'Postman';
    if (dbUser) testUserId = dbUser._id;

    logTerminal(passed && dbVerified, 'POST', '/api/auth/register', 'Register User', `Status: ${res.status}, DB Verified: ${dbVerified ? 'YES' : 'NO'}`);
    results.push({ endpoint: '/api/auth/register', method: 'POST', pass: passed && dbVerified, latency: res.latency });
    dbVerifications.push({ entity: 'User', action: 'Insert', success: dbVerified });
  }

  // Login User
  {
    const payload = {
      email: testEmail,
      password: testPassword
    };
    const res = await request('POST', '/api/auth/login', payload);
    const passed = res.status === 200 && res.body?.success === true && testCookie.includes('accessToken');
    if (res.body?.accessToken) {
      accessToken = res.body.accessToken;
    }

    logTerminal(passed, 'POST', '/api/auth/login', 'Login User', `Status: ${res.status}, Session cookies set: ${!!testCookie}`);
    results.push({ endpoint: '/api/auth/login', method: 'POST', pass: passed, latency: res.latency });
  }

  // Get Current User (Me)
  {
    const res = await request('GET', '/api/auth/me');
    const passed = res.status === 200 && res.body?.success === true && res.body?.user?.email === testEmail;

    logTerminal(passed, 'GET', '/api/auth/me', 'Get Current User (Me)', `Status: ${res.status}, Email matched: ${passed}`);
    results.push({ endpoint: '/api/auth/me', method: 'GET', pass: passed, latency: res.latency });
  }

  // ==========================================
  // CATEGORY 2: User Profile Endpoints
  // ==========================================
  console.log('\n--- CATEGORY 2: User Profile ---');

  // Get Profile
  {
    const res = await request('GET', '/api/user/profile');
    const passed = res.status === 200 && res.body?.success === true && res.body?.user?.email === testEmail;
    logTerminal(passed, 'GET', '/api/user/profile', 'Get Profile', `Status: ${res.status}`);
    results.push({ endpoint: '/api/user/profile', method: 'GET', pass: passed, latency: res.latency });
  }

  // Update Profile
  {
    const payload = {
      firstName: 'PostmanUpdated',
      lastName: 'QAUpdated',
      email: testEmail
    };
    const res = await request('PUT', '/api/user/profile', payload);
    
    // DB verification
    const dbUser = await User.findOne({ email: testEmail });
    const dbVerified = dbUser !== null && dbUser.firstName === 'PostmanUpdated' && dbUser.lastName === 'QAUpdated';

    const passed = res.status === 200 && res.body?.success === true && dbVerified;
    logTerminal(passed, 'PUT', '/api/user/profile', 'Update Profile', `Status: ${res.status}, DB Verified: ${dbVerified ? 'YES' : 'NO'}`);
    results.push({ endpoint: '/api/user/profile', method: 'PUT', pass: passed, latency: res.latency });
    dbVerifications.push({ entity: 'User', action: 'Update', success: dbVerified });
  }

  // ==========================================
  // CATEGORY 3: Calculations & History
  // ==========================================
  console.log('\n--- CATEGORY 3: Calculations & History ---');

  // Save Calculation History
  {
    const payload = {
      toolName: 'loan-emi-calculator',
      inputs: { principal: 500000, rate: 8.5, tenure: 60 },
      outputs: { emi: 10234, totalInterest: 114040 }
    };
    const res = await request('POST', '/api/history/save', payload);
    
    // DB Verification
    const dbHist = await CalculationHistory.findOne({ userId: testUserId, toolName: 'loan-emi-calculator' });
    const dbVerified = dbHist !== null && dbHist.inputs.principal === 500000;

    const passed = res.status === 201 && res.body?.success === true && dbVerified;
    logTerminal(passed, 'POST', '/api/history/save', 'Save Calculation History', `Status: ${res.status}, DB Verified: ${dbVerified ? 'YES' : 'NO'}`);
    results.push({ endpoint: '/api/history/save', method: 'POST', pass: passed, latency: res.latency });
    dbVerifications.push({ entity: 'CalculationHistory', action: 'Insert', success: dbVerified });
  }

  // Get Calculation History
  {
    const res = await request('GET', '/api/history');
    const passed = res.status === 200 && res.body?.success === true && Array.isArray(res.body?.history) && res.body?.history.length > 0;
    logTerminal(passed, 'GET', '/api/history', 'Get Calculation History', `Status: ${res.status}, Total records: ${res.body?.history?.length || 0}`);
    results.push({ endpoint: '/api/history', method: 'GET', pass: passed, latency: res.latency });
  }

  // Save Calculation (Share Link)
  {
    const payload = {
      toolId: 'loan-emi-calculator',
      title: 'My House Loan',
      inputs: { principal: 500000, rate: 8.5, tenure: 60 },
      outputs: { emi: 10234, totalInterest: 114040 }
    };
    const res = await request('POST', '/api/calculations/save', payload);
    if (res.body?.calculation?._id) {
      savedCalculationId = res.body.calculation._id;
    }
    
    // DB Verification
    const dbCalc = await SavedCalculation.findOne({ userId: testUserId, toolId: 'loan-emi-calculator' });
    const dbVerified = dbCalc !== null && dbCalc.title === 'My House Loan';

    const passed = res.status === 201 && res.body?.success === true && dbVerified;
    logTerminal(passed, 'POST', '/api/calculations/save', 'Save Calculation (Share Link)', `Status: ${res.status}, DB Verified: ${dbVerified ? 'YES' : 'NO'}`);
    results.push({ endpoint: '/api/calculations/save', method: 'POST', pass: passed, latency: res.latency });
    dbVerifications.push({ entity: 'SavedCalculation', action: 'Insert', success: dbVerified });
  }

  // Get Saved Calculations
  {
    const res = await request('GET', '/api/calculations');
    const passed = res.status === 200 && res.body?.success === true && Array.isArray(res.body?.calculations) && res.body?.calculations.length > 0;
    logTerminal(passed, 'GET', '/api/calculations', 'Get Saved Calculations', `Status: ${res.status}`);
    results.push({ endpoint: '/api/calculations', method: 'GET', pass: passed, latency: res.latency });
  }

  // Delete Saved Calculation
  {
    const targetId = savedCalculationId || '6a0000000000000000000000';
    const res = await request('DELETE', `/api/calculations/${targetId}`);
    
    // DB Verification
    const dbCalc = await SavedCalculation.findById(targetId);
    const dbVerified = dbCalc === null;

    const passed = res.status === 200 && res.body?.success === true && dbVerified;
    logTerminal(passed, 'DELETE', `/api/calculations/:id`, 'Delete Saved Calculation', `Status: ${res.status}, DB Verified: ${dbVerified ? 'YES' : 'NO'}`);
    results.push({ endpoint: '/api/calculations/:id', method: 'DELETE', pass: passed, latency: res.latency });
    dbVerifications.push({ entity: 'SavedCalculation', action: 'Delete', success: dbVerified });
  }

  // ==========================================
  // CATEGORY 4: Favorites
  // ==========================================
  console.log('\n--- CATEGORY 4: Favorites ---');

  // Add Favorite
  {
    const payload = { toolId: 'loan-emi-calculator' };
    const res = await request('POST', '/api/favorites', payload);
    
    // DB Verification
    const dbFav = await Favorite.findOne({ userId: testUserId, toolId: 'loan-emi-calculator' });
    const dbVerified = dbFav !== null;

    const passed = res.status === 201 && res.body?.success === true && dbVerified;
    logTerminal(passed, 'POST', '/api/favorites', 'Add Favorite', `Status: ${res.status}, DB Verified: ${dbVerified ? 'YES' : 'NO'}`);
    results.push({ endpoint: '/api/favorites', method: 'POST', pass: passed, latency: res.latency });
    dbVerifications.push({ entity: 'Favorite', action: 'Insert', success: dbVerified });
  }

  // Get Favorites
  {
    const res = await request('GET', '/api/favorites');
    const passed = res.status === 200 && res.body?.success === true && Array.isArray(res.body?.favorites) && res.body?.favorites.length > 0;
    logTerminal(passed, 'GET', '/api/favorites', 'Get Favorites', `Status: ${res.status}`);
    results.push({ endpoint: '/api/favorites', method: 'GET', pass: passed, latency: res.latency });
  }

  // Remove Favorite
  {
    const res = await request('DELETE', '/api/favorites/loan-emi-calculator');
    
    // DB Verification
    const dbFav = await Favorite.findOne({ userId: testUserId, toolId: 'loan-emi-calculator' });
    const dbVerified = dbFav === null;

    const passed = res.status === 200 && res.body?.success === true && dbVerified;
    logTerminal(passed, 'DELETE', '/api/favorites/:toolId', 'Remove Favorite', `Status: ${res.status}, DB Verified: ${dbVerified ? 'YES' : 'NO'}`);
    results.push({ endpoint: '/api/favorites/:toolId', method: 'DELETE', pass: passed, latency: res.latency });
    dbVerifications.push({ entity: 'Favorite', action: 'Delete', success: dbVerified });
  }

  // ==========================================
  // CATEGORY 5: Subscription & Payment
  // ==========================================
  console.log('\n--- CATEGORY 5: Subscription & Payment ---');

  // Create Checkout Session
  {
    const payload = { plan: 'monthly' };
    const res = await request('POST', '/api/payment/create-checkout', payload);
    const passed = res.status === 200 && res.body?.success === true && res.body?.sessionId;
    logTerminal(passed, 'POST', '/api/payment/create-checkout', 'Create Checkout Session', `Status: ${res.status}`);
    results.push({ endpoint: '/api/payment/create-checkout', method: 'POST', pass: passed, latency: res.latency });
  }

  // Update Subscription (Dev/Test)
  {
    const payload = { plan: 'premium', durationDays: 30 };
    const res = await request('POST', '/api/subscription', payload);
    
    // DB Verification
    const dbSub = await Subscription.findOne({ userId: testUserId });
    const dbUser = await User.findById(testUserId);
    const dbVerified = dbSub !== null && dbSub.plan === 'premium' && dbUser.role === 'premium';

    const passed = res.status === 200 && res.body?.success === true && dbVerified;
    logTerminal(passed, 'POST', '/api/subscription', 'Update Subscription (Dev/Test)', `Status: ${res.status}, DB Verified: ${dbVerified ? 'YES' : 'NO'}`);
    results.push({ endpoint: '/api/subscription', method: 'POST', pass: passed, latency: res.latency });
    dbVerifications.push({ entity: 'Subscription', action: 'Insert/Update', success: dbVerified });
  }

  // Check Premium Access
  {
    const res = await request('GET', '/api/subscription/premium-access');
    const passed = res.status === 200 && res.body?.success === true && res.body?.premiumAccess === true;
    logTerminal(passed, 'GET', '/api/subscription/premium-access', 'Check Premium Access', `Status: ${res.status}`);
    results.push({ endpoint: '/api/subscription/premium-access', method: 'GET', pass: passed, latency: res.latency });
  }

  // Stripe Webhook (Mock)
  {
    // Create another testing user specifically for webhook validation
    const whEmail = `webhook_postman_${uniqueId}@example.com`;
    const whUser = await User.create({
      email: whEmail,
      password: testPassword,
      firstName: 'Webhook',
      lastName: 'QA',
      role: 'user'
    });

    const mockSessionId = 'postman_wh_session_' + uniqueId;
    const payload = {
      type: 'checkout.session.completed',
      data: {
        object: {
          client_reference_id: whUser._id.toString(),
          customer: 'cus_postman123',
          subscription: 'sub_postman123',
          amount_total: 2900,
          currency: 'usd',
          id: mockSessionId
        }
      }
    };
    
    const res = await request('POST', '/api/payment/webhook', payload);
    
    // DB Verification
    const dbPayment = await Payment.findOne({ stripeSessionId: mockSessionId });
    const dbSub = await Subscription.findOne({ userId: whUser._id });
    const dbUserUpdated = await User.findById(whUser._id);
    
    const dbVerified = dbPayment !== null && dbSub !== null && dbSub.plan === 'premium' && dbUserUpdated.role === 'premium';
    const passed = res.status === 200 && dbVerified;

    logTerminal(passed, 'POST', '/api/payment/webhook', 'Stripe Webhook (Mock)', `Status: ${res.status}, DB Verified: ${dbVerified ? 'YES' : 'NO'}`);
    results.push({ endpoint: '/api/payment/webhook', method: 'POST', pass: passed, latency: res.latency });
    dbVerifications.push({ entity: 'Payment & Subscription Webhook', action: 'Insert & Upgrade Role', success: dbVerified });

    // Webhook Teardown
    await Payment.deleteOne({ stripeSessionId: mockSessionId });
    await Subscription.deleteOne({ userId: whUser._id });
    await User.deleteOne({ _id: whUser._id });
  }

  // ==========================================
  // CATEGORY 6: Email & Contact
  // ==========================================
  console.log('\n--- CATEGORY 6: Email & Contact ---');

  // Send OTP Verification
  {
    const payload = { email: testEmail };
    const res = await request('POST', '/api/email/send-otp', payload);
    const passed = res.status === 200 && res.body?.success === true;
    logTerminal(passed, 'POST', '/api/email/send-otp', 'Send OTP Verification', `Status: ${res.status}`);
    results.push({ endpoint: '/api/email/send-otp', method: 'POST', pass: passed, latency: res.latency });
  }

  // Subscribe Newsletter Lead
  {
    const payload = {
      email: testLeadEmail,
      consentGiven: true,
      sourceTool: 'loan-emi-calculator',
      sourceUrl: 'http://localhost:3000/tools/loan-emi-calculator',
      honeypot: ''
    };
    const res = await request('POST', '/api/leads/subscribe', payload);
    
    // DB Verification
    const dbLead = await Lead.findOne({ email: testLeadEmail });
    const dbVerified = dbLead !== null;

    const passed = res.status === 200 && res.body?.success === true && dbVerified;
    logTerminal(passed, 'POST', '/api/leads/subscribe', 'Subscribe Newsletter Lead', `Status: ${res.status}, DB Verified: ${dbVerified ? 'YES' : 'NO'}`);
    results.push({ endpoint: '/api/leads/subscribe', method: 'POST', pass: passed, latency: res.latency });
    dbVerifications.push({ entity: 'Lead', action: 'Insert', success: dbVerified });
  }

  // Contact Submission
  {
    const payload = {
      name: 'Jane Postman',
      email: testContactEmail,
      subject: 'general',
      message: 'This is a contact message from the QA suite.',
      toolId: 'loan-emi-calculator',
      honeypot: ''
    };
    const res = await request('POST', '/api/contact', payload);
    
    // DB Verification
    const dbContact = await Contact.findOne({ email: testContactEmail });
    const dbVerified = dbContact !== null;
    if (dbContact) {
      contactSubmissionId = dbContact._id.toString();
    }

    const passed = res.status === 201 && res.body?.success === true && dbVerified;
    logTerminal(passed, 'POST', '/api/contact', 'Contact Submission', `Status: ${res.status}, DB Verified: ${dbVerified ? 'YES' : 'NO'}`);
    results.push({ endpoint: '/api/contact', method: 'POST', pass: passed, latency: res.latency });
    dbVerifications.push({ entity: 'Contact', action: 'Insert', success: dbVerified });
  }

  // ==========================================
  // CATEGORY 7: Admin Operations
  // ==========================================
  console.log('\n--- CATEGORY 7: Admin Operations ---');

  const adminHeaders = { 'x-admin-secret': ADMIN_SECRET };

  // Admin Dashboard Stats
  {
    const res = await request('GET', '/api/admin/dashboard?days=30', null, adminHeaders);
    const passed = res.status === 200 && res.body?.success === true && res.body?.db && res.body?.tools;
    logTerminal(passed, 'GET', '/api/admin/dashboard', 'Admin Dashboard Stats', `Status: ${res.status}`);
    results.push({ endpoint: '/api/admin/dashboard', method: 'GET', pass: passed, latency: res.latency });
  }

  // Admin List Tools
  {
    const res = await request('GET', '/api/admin/tools', null, adminHeaders);
    const passed = res.status === 200 && res.body?.success === true && Array.isArray(res.body?.tools);
    logTerminal(passed, 'GET', '/api/admin/tools', 'Admin List Tools', `Status: ${res.status}`);
    results.push({ endpoint: '/api/admin/tools', method: 'GET', pass: passed, latency: res.latency });
  }

  // Admin Toggle Tool Live Status
  {
    const sampleTool = await Tool.findOne({ toolId: 'loan-emi-calculator' });
    const originalIsLive = sampleTool ? sampleTool.isLive : true;

    const res = await request('PATCH', '/api/admin/tools/loan-emi-calculator/toggle', null, adminHeaders);
    
    // DB Verification
    const dbTool = await Tool.findOne({ toolId: 'loan-emi-calculator' });
    const dbVerified = dbTool !== null && dbTool.isLive === !originalIsLive;

    const passed = res.status === 200 && res.body?.success === true && dbVerified;
    logTerminal(passed, 'PATCH', '/api/admin/tools/:toolId/toggle', 'Admin Toggle Tool Live Status', `Status: ${res.status}, DB Verified: ${dbVerified ? 'YES' : 'NO'}`);
    results.push({ endpoint: '/api/admin/tools/:toolId/toggle', method: 'PATCH', pass: passed, latency: res.latency });
    dbVerifications.push({ entity: 'Tool Live Toggle', action: 'Update', success: dbVerified });

    // Restore original status
    if (sampleTool) {
      await Tool.findOneAndUpdate({ toolId: 'loan-emi-calculator' }, { isLive: originalIsLive });
    }
  }

  // Admin Get Leads
  {
    const res = await request('GET', '/api/admin/leads?page=1&limit=50', null, adminHeaders);
    const passed = res.status === 200 && res.body?.success === true && Array.isArray(res.body?.leads);
    logTerminal(passed, 'GET', '/api/admin/leads', 'Admin Get Leads', `Status: ${res.status}`);
    results.push({ endpoint: '/api/admin/leads', method: 'GET', pass: passed, latency: res.latency });
  }

  // Admin Get Contacts
  {
    const res = await request('GET', '/api/admin/contacts?status=new&page=1&limit=20', null, adminHeaders);
    const passed = res.status === 200 && res.body?.success === true && Array.isArray(res.body?.contacts);
    logTerminal(passed, 'GET', '/api/admin/contacts', 'Admin Get Contacts', `Status: ${res.status}`);
    results.push({ endpoint: '/api/admin/contacts', method: 'GET', pass: passed, latency: res.latency });
  }

  // Admin Update Contact Status
  {
    const targetId = contactSubmissionId || '6a0000000000000000000000';
    const payload = { status: 'read' };
    const res = await request('PATCH', `/api/admin/contacts/${targetId}/status`, payload, adminHeaders);
    
    // DB Verification
    const dbContact = await Contact.findById(targetId);
    const dbVerified = dbContact !== null && dbContact.status === 'read';

    const passed = res.status === 200 && res.body?.success === true && dbVerified;
    logTerminal(passed, 'PATCH', `/api/admin/contacts/:id/status`, 'Admin Update Contact Status', `Status: ${res.status}, DB Verified: ${dbVerified ? 'YES' : 'NO'}`);
    results.push({ endpoint: '/api/admin/contacts/:id/status', method: 'PATCH', pass: passed, latency: res.latency });
    dbVerifications.push({ entity: 'Contact Status Update', action: 'Update', success: dbVerified });
  }

  // Admin Get Raw Analytics Events
  {
    const res = await request('GET', '/api/admin/raw-events?limit=50', null, adminHeaders);
    const passed = res.status === 200 && res.body?.success === true && Array.isArray(res.body?.events);
    logTerminal(passed, 'GET', '/api/admin/raw-events', 'Admin Get Raw Analytics Events', `Status: ${res.status}`);
    results.push({ endpoint: '/api/admin/raw-events', method: 'GET', pass: passed, latency: res.latency });
  }

  // Analytics Summary
  {
    const res = await request('GET', '/api/analytics/summary?days=30', null, adminHeaders);
    const passed = res.status === 200 && res.body?.success === true && res.body?.summary;
    logTerminal(passed, 'GET', '/api/analytics/summary', 'Analytics Summary', `Status: ${res.status}`);
    results.push({ endpoint: '/api/analytics/summary', method: 'GET', pass: passed, latency: res.latency });
  }

  // Analytics Tool Stats
  {
    const res = await request('GET', '/api/analytics/tool/loan-emi-calculator?days=30', null, adminHeaders);
    const passed = res.status === 200 && res.body?.success === true && res.body?.dailyStats;
    logTerminal(passed, 'GET', '/api/analytics/tool/:toolId', 'Analytics Tool Stats', `Status: ${res.status}`);
    results.push({ endpoint: '/api/analytics/tool/:toolId', method: 'GET', pass: passed, latency: res.latency });
  }

  // ==========================================
  // CATEGORY 8: Public Endpoints & Proxies
  // ==========================================
  console.log('\n--- CATEGORY 8: Public Endpoints & Proxies ---');

  // Health Check
  {
    const res = await request('GET', '/health');
    const passed = res.status === 200 && res.body?.status === 'ok';
    logTerminal(passed, 'GET', '/health', 'Health Check', `Status: ${res.status}`);
    results.push({ endpoint: '/health', method: 'GET', pass: passed, latency: res.latency });
  }

  // Readiness Check
  {
    const res = await request('GET', '/ready');
    const passed = res.status === 200 && res.body?.status === 'ready' && res.body?.db === 'connected';
    logTerminal(passed, 'GET', '/ready', 'Readiness Check', `Status: ${res.status}`);
    results.push({ endpoint: '/ready', method: 'GET', pass: passed, latency: res.latency });
  }

  // Post Analytics Event
  {
    const payload = {
      eventType: 'page_view',
      toolId: 'loan-emi-calculator',
      sessionId: 'session-uuid-postman-runner',
      referrer: 'https://google.com',
      utmSource: 'google',
      utmMedium: 'organic',
      utmCampaign: '',
      pageUrl: 'http://localhost:3000/tools/loan-emi-calculator',
      pageTitle: 'Free Loan EMI Calculator'
    };
    const res = await request('POST', '/api/analytics/event', payload);
    
    // Wait for event handler async
    await new Promise(r => setTimeout(r, 200));
    
    // DB Verification
    const dbEvent = await Analytics.findOne({ sessionId: 'session-uuid-postman-runner' });
    const dbVerified = dbEvent !== null;

    const passed = res.status === 200 && res.body?.success === true && dbVerified;
    logTerminal(passed, 'POST', '/api/analytics/event', 'Post Analytics Event', `Status: ${res.status}, DB Verified: ${dbVerified ? 'YES' : 'NO'}`);
    results.push({ endpoint: '/api/analytics/event', method: 'POST', pass: passed, latency: res.latency });
    dbVerifications.push({ entity: 'Analytics Event', action: 'Insert', success: dbVerified });

    // Cleanup analytics session
    await Analytics.deleteOne({ sessionId: 'session-uuid-postman-runner' });
  }

  // Get All Tools
  {
    const res = await request('GET', '/api/tools?category=loan&tier=2');
    const passed = res.status === 200 && res.body?.success === true && Array.isArray(res.body?.tools);
    logTerminal(passed, 'GET', '/api/tools', 'Get All Tools (Homepage grid)', `Status: ${res.status}, Total tools: ${res.body?.tools?.length || 0}`);
    results.push({ endpoint: '/api/tools', method: 'GET', pass: passed, latency: res.latency });
  }

  // Get Single Tool
  {
    const res = await request('GET', '/api/tools/loan-emi-calculator');
    const passed = res.status === 200 && res.body?.success === true && res.body?.tool?.toolId === 'loan-emi-calculator';
    logTerminal(passed, 'GET', '/api/tools/:slug', 'Get Single Tool (SEO / FAQ)', `Status: ${res.status}`);
    results.push({ endpoint: '/api/tools/:slug', method: 'GET', pass: passed, latency: res.latency });
  }

  // Get Related Tools
  {
    const res = await request('GET', '/api/tools/loan-emi-calculator/related');
    const passed = res.status === 200 && res.body?.success === true && Array.isArray(res.body?.relatedTools);
    logTerminal(passed, 'GET', '/api/tools/:toolId/related', 'Get Related Tools', `Status: ${res.status}, Count: ${res.body?.relatedTools?.length || 0}`);
    results.push({ endpoint: '/api/tools/:toolId/related', method: 'GET', pass: passed, latency: res.latency });
  }

  // Search Tools
  {
    const res = await request('GET', '/api/search?q=loan');
    const passed = res.status === 200 && res.body?.success === true && Array.isArray(res.body?.tools);
    logTerminal(passed, 'GET', '/api/search', 'Search Tools', `Status: ${res.status}, Matches: ${res.body?.tools?.length || 0}`);
    results.push({ endpoint: '/api/search', method: 'GET', pass: passed, latency: res.latency });
  }

  // Generate Sitemap
  {
    const res = await request('GET', '/api/sitemap/generate');
    const passed = res.status === 200 && res.body !== null;
    logTerminal(passed, 'GET', '/api/sitemap/generate', 'Generate Sitemap', `Status: ${res.status}`);
    results.push({ endpoint: '/api/sitemap/generate', method: 'GET', pass: passed, latency: res.latency });
  }

  // Get Currency Rates
  {
    const res = await request('GET', '/api/currency?from=USD');
    const passed = res.status === 200 && res.body?.success === true;
    logTerminal(passed, 'GET', '/api/currency', 'Get Currency Rates (Frankfurter Proxy)', `Status: ${res.status}`);
    results.push({ endpoint: '/api/currency', method: 'GET', pass: passed, latency: res.latency });
  }

  // Get Inflation Metrics
  {
    const res = await request('GET', '/api/inflation?country=USA');
    const passed = res.status === 200 && res.body?.success === true;
    logTerminal(passed, 'GET', '/api/inflation', 'Get Inflation Metrics (World Bank Proxy)', `Status: ${res.status}`);
    results.push({ endpoint: '/api/inflation', method: 'GET', pass: passed, latency: res.latency });
  }

  // Export PDF Report
  {
    const inputs = encodeURIComponent(JSON.stringify({ principal: 500000, rate: 8.5, tenure: 60 }));
    const outputs = encodeURIComponent(JSON.stringify({ emi: 10234, totalInterest: 114040 }));
    const res = await request('GET', `/api/export/pdf?toolName=Loan%20EMI%20Calculator&inputs=${inputs}&outputs=${outputs}`);
    const passed = res.status === 200;
    logTerminal(passed, 'GET', '/api/export/pdf', 'Export PDF Report', `Status: ${res.status}`);
    results.push({ endpoint: '/api/export/pdf', method: 'GET', pass: passed, latency: res.latency });
  }

  // Export CSV History
  {
    const res = await request('GET', '/api/export/csv');
    const passed = res.status === 200;
    logTerminal(passed, 'GET', '/api/export/csv', 'Export CSV History', `Status: ${res.status}`);
    results.push({ endpoint: '/api/export/csv', method: 'GET', pass: passed, latency: res.latency });
  }

  // Logout User
  {
    const res = await request('POST', '/api/auth/logout');
    const passed = res.status === 200 && res.body?.success === true;
    logTerminal(passed, 'POST', '/api/auth/logout', 'Logout User', `Status: ${res.status}`);
    results.push({ endpoint: '/api/auth/logout', method: 'POST', pass: passed, latency: res.latency });
  }

  // ==========================================
  // TEARDOWN & CLEANUP
  // ==========================================
  console.log('\n🧹 QA Teardown & Post-test Database Cleanup...');
  try {
    if (testUserId) {
      await User.deleteOne({ _id: testUserId });
      await CalculationHistory.deleteMany({ userId: testUserId });
      await SavedCalculation.deleteMany({ userId: testUserId });
      await Favorite.deleteMany({ userId: testUserId });
      await Subscription.deleteMany({ userId: testUserId });
      await Payment.deleteMany({ userId: testUserId });
    }
    await Lead.deleteOne({ email: testLeadEmail });
    await Contact.deleteOne({ email: testContactEmail });
    console.log('✅ Teardown complete. DB returned to initial state.');
  } catch (err) {
    console.error('⚠️ Teardown warning:', err.message);
  }

  await disconnectDB();

  // Print final summary report
  const total = results.length;
  const passed = results.filter(r => r.pass).length;
  const failed = total - passed;

  console.log('\n================================================================');
  console.log('📊 E2E QA TEST EXECUTION REPORT SUMMARY');
  console.log('================================================================');
  console.log(`Total APIs Tested:      ${total}`);
  console.log(`Passed:                 ${passed} ✅`);
  console.log(`Failed:                 ${failed} ${failed > 0 ? '❌' : '🎉'}`);
  console.log('================================================================');

  if (failed > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

runTests();
