import test from 'node:test';
import assert from 'node:assert/strict';
import { createAuthDatabase, DuplicateUserError } from './db';
import { hashPasswordSync, hashSessionToken } from './password';

test('users table supports parameterized INSERT, lookup by username/email, and UNIQUE constraints', () => {
  const db = createAuthDatabase(':memory:');
  try {
    const hash = hashPasswordSync('TestPass#2026');
    const inserted = db.insertUser({
      username: 'elena.vance',
      email: 'Elena.Vance@Keystone.Internal',
      passwordHash: hash,
    });

    assert.equal(inserted.user_id, 1);
    assert.equal(inserted.username, 'elena.vance');
    assert.equal(inserted.email, 'elena.vance@keystone.internal');
    assert.ok(inserted.created_at.endsWith('Z'));

    const byUsername = db.findUserByIdentifier('ELENA.VANCE');
    assert.ok(byUsername);
    assert.equal(byUsername.user_id, 1);
    assert.equal(byUsername.password, hash);

    const byEmail = db.findUserByIdentifier('elena.vance@keystone.internal');
    assert.ok(byEmail);
    assert.equal(byEmail.user_id, 1);

    assert.throws(
      () =>
        db.insertUser({
          username: 'ELENA.VANCE',
          email: 'other@keystone.internal',
          passwordHash: hash,
        }),
      (err: unknown) => err instanceof DuplicateUserError && err.field === 'username'
    );

    assert.throws(
      () =>
        db.insertUser({
          username: 'new.user',
          email: 'elena.vance@keystone.internal',
          passwordHash: hash,
        }),
      (err: unknown) => err instanceof DuplicateUserError && err.field === 'email'
    );
  } finally {
    db.close();
  }
});

test('sessions table creates, validates, and revokes bearer tokens and updates passwords', () => {
  const db = createAuthDatabase(':memory:');
  try {
    const user = db.insertUser({
      username: 'samir.patel',
      email: 'samir@keystone.internal',
      passwordHash: hashPasswordSync('Initial#2026'),
    });

    const tokenHash = hashSessionToken('raw-secret-token');
    const session = db.createSession(user.user_id, tokenHash, 24);
    assert.equal(session.user_id, user.user_id);

    const active = db.findValidSession(tokenHash);
    assert.ok(active);
    assert.equal(active.user.username, 'samir.patel');

    const updatedHash = hashPasswordSync('Rotated#2027');
    assert.equal(db.updateUserPassword(user.user_id, updatedHash), true);
    assert.equal(db.findUserByIdentifier('samir.patel')?.password, updatedHash);

    db.deleteSession(tokenHash);
    assert.equal(db.findValidSession(tokenHash), null);
  } finally {
    db.close();
  }
});

test('seedDemoUsersIfEmpty populates initial engineering accounts once', () => {
  const db = createAuthDatabase(':memory:');
  try {
    db.seedDemoUsersIfEmpty();
    assert.equal(db.countUsers(), 2);
    db.seedDemoUsersIfEmpty();
    assert.equal(db.countUsers(), 2);

    const listed = db.listUsers();
    assert.equal(listed.length, 2);
    assert.equal('password' in listed[0], false);
  } finally {
    db.close();
  }
});
