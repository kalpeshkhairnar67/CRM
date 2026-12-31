import assert from 'node:assert/strict';
import { test } from 'node:test';
import { retryUnauthorized } from '../src/api/retry.ts';

test('refreshes once and retries the authenticated request', async () => {
  const retries = [];
  let refreshes = 0;
  const response = await retryUnauthorized(
    new Response(null, { status: 401 }),
    true,
    async (token) => {
      retries.push(token);
      return new Response('ok', { status: 200 });
    },
    async () => {
      refreshes += 1;
      return { accessToken: 'fresh-token' };
    },
    () => assert.fail('A successful retry must keep the session'),
  );

  assert.equal(response.status, 200);
  assert.deepEqual(retries, ['fresh-token']);
  assert.equal(refreshes, 1);
});

test('expires the session when the refreshed request still returns 401', async () => {
  let expired = 0;
  const response = await retryUnauthorized(
    new Response(null, { status: 401 }),
    true,
    async () => new Response(null, { status: 401 }),
    async () => ({ accessToken: 'fresh-token' }),
    () => { expired += 1; },
  );

  assert.equal(response.status, 401);
  assert.equal(expired, 1);
});

test('does not refresh unauthenticated requests', async () => {
  let refreshes = 0;
  const response = new Response(null, { status: 401 });
  const result = await retryUnauthorized(
    response,
    false,
    async () => assert.fail('Unauthenticated requests are not retried'),
    async () => {
      refreshes += 1;
      return { accessToken: 'fresh-token' };
    },
    () => assert.fail('Unauthenticated 401s do not expire a session'),
  );

  assert.equal(result, response);
  assert.equal(refreshes, 0);
});

test('expires the session when refresh itself is unauthorized', async () => {
  let expired = 0;
  const unauthorized = Object.assign(new Error('Authentication required'), { status: 401 });

  await assert.rejects(
    retryUnauthorized(
      new Response(null, { status: 401 }),
      true,
      async () => assert.fail('A failed refresh cannot retry the request'),
      async () => { throw unauthorized; },
      () => { expired += 1; },
    ),
    unauthorized,
  );
  assert.equal(expired, 1);
});
