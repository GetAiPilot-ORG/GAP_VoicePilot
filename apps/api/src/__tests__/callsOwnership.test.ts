import test from 'node:test';
import assert from 'node:assert/strict';
import { verifyCallOwnership, persistInitiatedCallLog } from '../routes/calls';

function createMockDb(initialCallLogs: any[] = [], initialDemoCalls: any[] = []) {
  const callLogs = [...initialCallLogs];
  const demoCalls = [...initialDemoCalls];

  return {
    callLogs,
    from(table: string) {
      const filters: Record<string, any> = {};
      const rows = table === 'call_logs' ? callLogs : demoCalls;
      return {
        select() {
          return this;
        },
        eq(col: string, val: any) {
          filters[col] = val;
          return this;
        },
        async maybeSingle() {
          const match = rows.find((r) =>
            Object.entries(filters).every(([k, v]) => r[k] === v)
          );
          return { data: match || null, error: null };
        },
        async upsert(row: any) {
          callLogs.push({ id: `row-${callLogs.length + 1}`, ...row });
          return { data: row, error: null };
        },
      };
    },
  };
}

test('VP-01 behaviour: newly created calls are persisted to call_logs and isolated per workspace', async () => {
  const db = createMockDb();
  await persistInitiatedCallLog(
    { workspaceId: 'ws-a', providerCallId: 'vomyra-call-101', customerNumber: '+919999999999' },
    db
  );

  assert.equal(await verifyCallOwnership('vomyra-call-101', 'ws-a', undefined, db), true);
  assert.equal(await verifyCallOwnership('vomyra-call-101', 'ws-b', undefined, db), false);
});

test('VP-01 behaviour: demo calls in voice_demo_calls are accessible only to their owning user', async () => {
  const db = createMockDb([], [{ id: 'demo-1', call_id: 'demo-call-202', user_id: 'user-1' }]);

  assert.equal(await verifyCallOwnership('demo-call-202', 'ws-any', 'user-1', db), true);
  assert.equal(await verifyCallOwnership('demo-call-202', 'ws-any', 'user-2', db), false);
  assert.equal(await verifyCallOwnership('nonexistent', 'ws-any', 'user-1', db), false);
});
