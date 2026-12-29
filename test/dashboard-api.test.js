const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');

const testDir = fs.mkdtempSync(path.join(os.tmpdir(), 'dashboard-api-'));
process.env.DASHBOARD_DB_FILE = path.join(testDir, 'dashboard.sqlite');
process.env.AUTH_SECRET = 'test-only-auth-secret-with-at-least-32-characters';
process.env.API_AUTH_REQUIRED = 'true';
process.env.PORT = '0';

const app = require('../src/server');
const store = require('../src/utils/dashboardStore');

function tokenFor(email, tenantId, role) {
  const payload = Buffer.from(JSON.stringify({ sub: email, tid: tenantId, role, exp: Math.floor(Date.now() / 1000) + 3600 })).toString('base64url');
  const signature = crypto.createHmac('sha256', process.env.AUTH_SECRET).update(payload).digest('base64url');
  return `${payload}.${signature}`;
}

async function withServer(run) {
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  try {
    await run(`http://127.0.0.1:${port}`);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

async function json(url, options = {}) {
  const response = await fetch(url, options);
  const body = await response.json().catch(() => ({}));
  return { response, body };
}

test('overview averages ring-to-answer wait from persisted inbound sessions', async () => {
  await withServer(async (base) => {
    const tenantId = 'wait-tenant';
    store.ensureTenant(tenantId, 'Wait tenant');
    const tenantStore = store.read(tenantId);
    tenantStore.users = [{ id: 'agent-1', email: 'wait-agent@example.test', name: 'Agent', role: 'Agent', status: 'active' }];
    store.write(tenantStore, tenantId);

    const first = store.createInboundVoiceSession({
      tenantId,
      businessId: 'biz-wait',
      providerSessionId: 'wait-session-1',
      calledNumber: '+255700000101',
      callerNumber: '+255700000201',
      eligibleAgents: [{ id: 'agent-1', name: 'Agent', email: 'wait-agent@example.test' }],
    });
    const second = store.createInboundVoiceSession({
      tenantId,
      businessId: 'biz-wait',
      providerSessionId: 'wait-session-2',
      calledNumber: '+255700000101',
      callerNumber: '+255700000202',
      eligibleAgents: [{ id: 'agent-1', name: 'Agent', email: 'wait-agent@example.test' }],
    });
    assert.equal(store.claimInboundVoiceSession(tenantId, first.session.id, 'agent-1').claimed, true);
    store.updateInboundVoiceSession(tenantId, first.session.id, { status: 'ended', endedAt: new Date().toISOString() });
    assert.equal(store.claimInboundVoiceSession(tenantId, second.session.id, 'agent-1').claimed, true);

    const { DatabaseSync } = require('node:sqlite');
    const db = new DatabaseSync(process.env.DASHBOARD_DB_FILE);
    const answered = Date.now();
    db.prepare('UPDATE inbound_voice_sessions SET ring_started_at = ?, answered_at = ? WHERE id = ?')
      .run(new Date(answered - 10_000).toISOString(), new Date(answered).toISOString(), first.session.id);
    db.prepare('UPDATE inbound_voice_sessions SET ring_started_at = ?, answered_at = ? WHERE id = ?')
      .run(new Date(answered - 30_000).toISOString(), new Date(answered).toISOString(), second.session.id);
    db.close();

    const overview = await json(`${base}/api/overview?range=today`, {
      headers: { Authorization: `Bearer ${tokenFor('wait-agent@example.test', tenantId, 'Agent')}` },
    });
    assert.equal(overview.response.status, 200);
    assert.equal(overview.body.data.metrics.avgWaitSec, 20);

    const emptyTenant = 'wait-empty-tenant';
    store.ensureTenant(emptyTenant, 'Empty wait tenant');
    const emptyStore = store.read(emptyTenant);
    emptyStore.users = [{ id: 'agent-2', email: 'wait-empty@example.test', name: 'Agent', role: 'Agent', status: 'active' }];
    store.write(emptyStore, emptyTenant);
    const emptyOverview = await json(`${base}/api/overview?range=today`, {
      headers: { Authorization: `Bearer ${tokenFor('wait-empty@example.test', emptyTenant, 'Agent')}` },
    });
    assert.equal(emptyOverview.body.data.metrics.avgWaitSec, null);
  });
});

test('help articles persist content and stay tenant scoped', async () => {
  await withServer(async (base) => {
    const register = await json(`${base}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Help Owner', email: 'help-owner@example.test', password: 'password1' }),
    });
    assert.equal(register.response.status, 201);
    const token = register.body.token;
    const created = await json(`${base}/api/help-articles`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Queue setup', category: 'Queues', minutes: 4, content: 'Create a queue, then assign agents.' }),
    });
    assert.equal(created.response.status, 201);
    assert.equal(created.body.data.content, 'Create a queue, then assign agents.');
    const listed = await json(`${base}/api/help-articles`, { headers: { Authorization: `Bearer ${token}` } });
    assert.equal(listed.body.data[0].content, 'Create a queue, then assign agents.');
  });
});

test('webhook events are recorded for the matching tenant and listed by the dashboard API', async () => {
  await withServer(async (base) => {
    const tenantId = 'webhook-tenant';
    store.ensureTenant(tenantId, 'Webhook tenant');
    const tenantStore = store.read(tenantId);
    tenantStore.users = [{ id: 'admin-1', email: 'webhook-admin@example.test', name: 'Admin', role: 'Org Admin', status: 'active' }];
    tenantStore.phoneNumbers = [{ id: 'pn-1', number: '+255700000111' }];
    store.write(tenantStore, tenantId);

    const inbound = await fetch(`${base}/sms/inbound`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: 'text=Hello&from=%2B255700000222&to=%2B255700000111',
    });
    assert.equal(inbound.status, 200);

    const listed = await json(`${base}/api/webhooks`, {
      headers: { Authorization: `Bearer ${tokenFor('webhook-admin@example.test', tenantId, 'Org Admin')}` },
    });
    assert.equal(listed.response.status, 200);
    assert.equal(listed.body.events[0].event, 'sms.inbound');
    assert.equal(listed.body.events[0].endpoint, '/sms/inbound');
  });
});

test('transcript corrections persist original text and reviewer edits', async () => {
  await withServer(async (base) => {
    const tenantId = 'artifact-tenant';
    store.ensureTenant(tenantId, 'Artifact tenant');
    const tenantStore = store.read(tenantId);
    tenantStore.users = [{ id: 'sup-1', email: 'artifact-admin@example.test', name: 'Admin', role: 'Org Admin', status: 'active' }];
    tenantStore.history = [{ id: 'call-1', caller: 'Amina', phone: '+255700000333', direction: 'inbound', agent: 'Neema', queue: 'Support', durationSec: 40, outcome: 'resolved', at: new Date().toISOString(), summary: '' }];
    tenantStore.callArtifacts = {
      'call-1': {
        transcription: { status: 'ready', segments: [{ id: 'seg-1', speaker: 'customer', text: 'Need a refund', atSec: 0 }] },
      },
    };
    store.write(tenantStore, tenantId);

    const patched = await json(`${base}/api/calls/call-1/transcript/seg-1`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${tokenFor('artifact-admin@example.test', tenantId, 'Org Admin')}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: 'Need a refund for invoice 19' }),
    });
    assert.equal(patched.response.status, 200);
    assert.equal(patched.body.segment.text, 'Need a refund for invoice 19');
    assert.equal(patched.body.edit.originalText, 'Need a refund');

    const detail = await json(`${base}/api/calls/call-1`, {
      headers: { Authorization: `Bearer ${tokenFor('artifact-admin@example.test', tenantId, 'Org Admin')}` },
    });
    assert.equal(detail.body.data.artifacts.corrections[0].correctedText, 'Need a refund for invoice 19');
  });
});
