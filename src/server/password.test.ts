import test from 'node:test';
import assert from 'node:assert/strict';
import {
  generateSessionToken,
  hashPassword,
  hashSessionToken,
  verifyPassword,
} from './password';

test('hashPassword generates salted scrypt hashes and verifies matching passwords', async () => {
  const hashA = await hashPassword('Engineering#2026');
  const hashB = await hashPassword('Engineering#2026');

  assert.ok(hashA.startsWith('scrypt$'));
  assert.notEqual(hashA, hashB);
  assert.equal(await verifyPassword('Engineering#2026', hashA), true);
  assert.equal(await verifyPassword('WrongPassword#2026', hashA), false);
});

test('verifyPassword safely rejects malformed or empty hashes', async () => {
  assert.equal(await verifyPassword('Engineering#2026', 'plaintext'), false);
  assert.equal(await verifyPassword('Engineering#2026', 'scrypt$short$deadbeef'), false);
  assert.equal(await verifyPassword('', 'scrypt$salt$hash'), false);
});

test('session tokens are high-entropy and deterministically SHA-256 hashed', () => {
  const token1 = generateSessionToken();
  const token2 = generateSessionToken();
  assert.equal(token1.length, 64);
  assert.notEqual(token1, token2);
  assert.equal(hashSessionToken(token1).length, 64);
  assert.equal(hashSessionToken(token1), hashSessionToken(token1));
});
