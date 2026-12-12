import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'crypto';
import {
  verifyDemoContextAuth,
  createDemoContextHandler,
  type DemoContextRecord,
} from '../routes/demoContext';
import {
  createVomyraWebhookHandler,
  resolveDemoTerminalStatus,
} from '../routes/webhooks';
import { maskPhone, sanitizeCallLogSummary } from '../utils/redact';

function createMockRes() {
  const res: any = {
    statusCode: 200,
    body: null,
    status(code: number) {
      this.statusCode = code;
      return this;
    },
    json(payload: any) {
      this.body = payload;
      return this;
    },
  };
  return res;
}

test('demo-context auth: fails closed (503) when no secret is configured', () => {
  const res = verifyDemoContextAuth(
    { headers: { 'x-demo-secret': 'anything' }, query: {} } as any,
    {} as any
  );
  assert.equal(res.ok, false);
  if (!res.ok) assert.equal(res.status, 503);
});

test('demo-context auth: rejects missing, wrong, and URL query-parameter secrets (401)', () => {
  const env = { DEMO_CONTEXT_SECRET: 'super-strong-prod-secret-123' } as any;

  const missing = verifyDemoContextAuth({ headers: {}, query: {} } as any, env);
  assert.equal(missing.ok, false);
  if (!missing.ok) assert.equal(missing.status, 401);

  const wrong = verifyDemoContextAuth(
    { headers: { 'x-demo-secret': 'wrong-secret' }, query: {} } as any,
    env
  );
  assert.equal(wrong.ok, false);
  if (!wrong.ok) assert.equal(wrong.status, 401);

  // Even with a valid secret in query string, must reject to prevent proxy log leakage
  const queryLeak = verifyDemoContextAuth(
    {
      headers: { 'x-demo-secret': 'super-strong-prod-secret-123' },
      query: { secret: 'super-strong-prod-secret-123' },
    } as any,
    env
  );
  assert.equal(queryLeak.ok, false);
  if (!queryLeak.ok) assert.equal(queryLeak.status, 401);

  const validHeader = verifyDemoContextAuth(
    { headers: { 'x-demo-secret': 'super-strong-prod-secret-123' }, query: {} } as any,
    env
  );
  assert.equal(validHeader.ok, true);

  const validBearer = verifyDemoContextAuth(
    { headers: { authorization: 'Bearer super-strong-prod-secret-123' }, query: {} } as any,
    env
  );
  assert.equal(validBearer.ok, true);
});

test('demo-context isolation: isolates Customer X and Customer Y by unique call_id without PII leaks', async () => {
  const nowIso = new Date().toISOString();
  const records: DemoContextRecord[] = [
    {
      id: 'demo-x-uuid',
      call_id: 'vomyra_call_x_001',
      customer_name: 'Rahul',
      business_name: 'SmileCare Dental',
      niche: 'Dental Clinic',
      services: 'Teeth cleaning and root canal',
      goal: 'Book an appointment',
      language: 'Hinglish',
      status: 'initiated',
      created_at: nowIso,
    },
    {
      id: 'demo-y-uuid',
      call_id: 'vomyra_call_y_002',
      customer_name: 'Priya',
      business_name: 'Dream Homes',
      niche: 'Real Estate',
      services: '3BHK luxury apartments',
      goal: 'Qualify buyer',
      language: 'English',
      status: 'initiated',
      created_at: nowIso,
    },
    {
      id: 'demo-z-completed',
      call_id: 'vomyra_call_z_003',
      customer_name: 'Old Caller',
      business_name: 'Closed Biz',
      niche: 'Retail',
      services: 'None',
      goal: 'Support',
      language: 'English',
      status: 'completed',
      created_at: nowIso,
    },
  ];

  const handler = createDemoContextHandler({
    env: { DEMO_CONTEXT_SECRET: 'test-secret' } as any,
    async findActiveDemo({ callId, demoId }) {
      const active = records.filter((r) => ['initiated', 'reserved'].includes(r.status));
      const match = callId
        ? active.find((r) => r.call_id === callId)
        : demoId
        ? active.find((r) => r.id === demoId)
        : null;
      return { data: match || null, error: null };
    },
  });

  const resX = createMockRes();
  await handler(
    {
      headers: { 'x-demo-secret': 'test-secret' },
      query: { call_id: 'vomyra_call_x_001' },
      body: {},
    } as any,
    resX
  );
  assert.equal(resX.statusCode, 200);
  assert.equal(resX.body.found, true);
  assert.equal(resX.body.business_name, 'SmileCare Dental');
  assert.equal(resX.body.niche, 'Dental Clinic');
  assert.equal(resX.body.language, 'Hinglish');
  assert.equal(resX.body.phone_number, undefined);
  assert.equal(resX.body.user_id, undefined);
  assert.ok(!JSON.stringify(resX.body).includes('Dream Homes'));

  const resY = createMockRes();
  await handler(
    {
      headers: { authorization: 'Bearer test-secret' },
      query: { call_id: 'vomyra_call_y_002' },
      body: {},
    } as any,
    resY
  );
  assert.equal(resY.statusCode, 200);
  assert.equal(resY.body.found, true);
  assert.equal(resY.body.business_name, 'Dream Homes');
  assert.equal(resY.body.niche, 'Real Estate');
  assert.equal(resY.body.language, 'English');
  assert.ok(!JSON.stringify(resY.body).includes('SmileCare Dental'));

  // Completed call must NOT be returned as active context
  const resZ = createMockRes();
  await handler(
    {
      headers: { 'x-demo-secret': 'test-secret' },
      query: { call_id: 'vomyra_call_z_003' },
      body: {},
    } as any,
    resZ
  );
  assert.equal(resZ.statusCode, 200);
  assert.equal(resZ.body.found, false);
  assert.equal(resZ.body.business_name, null);
});

test('webhooks: fail-closed (503), signature verification (401), duplicate suppression & lifecycle sync', async () => {
  const secret = 'webhook-hmac-secret-prod';
  const seenKeys = new Set<string>();
  const synced: Array<{ callId: string; terminalStatus: string }> = [];

  const handlerNoSecret = createVomyraWebhookHandler({
    env: {} as any,
    isDuplicate: async () => false,
    syncDemoCallLifecycle: async () => {},
    publishEvents: async () => {},
  });

  const resNoSecret = createMockRes();
  await handlerNoSecret({ headers: {}, body: {} } as any, resNoSecret);
  assert.equal(resNoSecret.statusCode, 503);

  const handler = createVomyraWebhookHandler({
    env: { VOMYRA_WEBHOOK_SECRET: secret } as any,
    isDuplicate: async (_provider, key) => {
      if (seenKeys.has(key)) return true;
      seenKeys.add(key);
      return false;
    },
    syncDemoCallLifecycle: async ({ callId, terminalStatus }) => {
      synced.push({ callId, terminalStatus });
    },
    publishEvents: async () => {},
  });

  const payload = {
    event: 'call.ended',
    data: { call_id: 'vomyra_call_x_001', status: 'completed', ended_reason: 'max_duration' },
  };
  const rawBody = JSON.stringify(payload);
  const validSig = crypto.createHmac('sha256', secret).update(rawBody).digest('hex');

  // Missing signature -> 401
  const resMissing = createMockRes();
  await handler({ headers: {}, body: payload, rawBody } as any, resMissing);
  assert.equal(resMissing.statusCode, 401);

  // Invalid signature -> 401
  const resBad = createMockRes();
  await handler({ headers: { 'x-vomyra-signature': 'deadbeef' }, body: payload, rawBody } as any, resBad);
  assert.equal(resBad.statusCode, 401);

  // First valid delivery -> 200 & syncs demo lifecycle once
  const resValid1 = createMockRes();
  await handler({ headers: { 'x-vomyra-signature': validSig }, body: payload, rawBody } as any, resValid1);
  assert.equal(resValid1.statusCode, 200);
  assert.equal(synced.length, 1);
  assert.deepEqual(synced[0], { callId: 'vomyra_call_x_001', terminalStatus: 'completed' });

  // Duplicate webhook delivery -> 200 ack but suppressed (no double sync)
  const resValid2 = createMockRes();
  await handler({ headers: { 'x-vomyra-signature': validSig }, body: payload, rawBody } as any, resValid2);
  assert.equal(resValid2.statusCode, 200);
  assert.equal(synced.length, 1);

  // Terminal status mapping checks
  assert.equal(resolveDemoTerminalStatus('call.failed', 'failed'), 'failed');
  assert.equal(resolveDemoTerminalStatus('call.completed', 'completed'), 'completed');
  assert.equal(resolveDemoTerminalStatus('call.no_answer', 'no-answer'), 'completed');
  assert.equal(resolveDemoTerminalStatus('call.started', 'ringing'), null);
});

test('log redaction: masks phone numbers and strips customer PII', () => {
  assert.equal(maskPhone('+919876543210'), '******3210');
  assert.equal(maskPhone('1234'), '****');
  const summary = sanitizeCallLogSummary({
    customer_number: '+919876543210',
    customer_name: 'Rahul Sharma',
    assigned_number: '7943494977',
    additional_data: {
      source: 'GAP_Dynamic_Niche_Demo',
      demo_id: 'demo-1',
      business_name: 'SmileCare Dental',
      services: 'Secret treatment',
    },
  });
  const serialized = JSON.stringify(summary);
  assert.ok(!serialized.includes('9876543210'));
  assert.ok(!serialized.includes('Rahul Sharma'));
  assert.ok(!serialized.includes('SmileCare Dental'));
  assert.ok(serialized.includes('******3210'));
});
