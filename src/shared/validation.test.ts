import test from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluatePasswordStrength,
  validateLoginInput,
  validatePasswordUpdateInput,
  validateRegistrationInput,
} from './validation';

test('validateLoginInput rejects blank and whitespace-only submissions', () => {
  const empty = validateLoginInput({ identifier: '', password: '' });
  assert.equal(empty.valid, false);
  assert.ok(empty.errors.identifier);
  assert.ok(empty.errors.password);

  const spaces = validateLoginInput({ identifier: '   ', password: '   ' });
  assert.equal(spaces.valid, false);
  assert.ok(spaces.errors.identifier);
  assert.ok(spaces.errors.password);
});

test('validateLoginInput accepts valid username or email credentials', () => {
  const byUsername = validateLoginInput({
    identifier: 'maya.lin',
    password: 'Engineering#2026',
  });
  assert.equal(byUsername.valid, true);
  assert.deepEqual(byUsername.errors, {});

  const byEmail = validateLoginInput({
    identifier: 'maya.lin@keystone.internal',
    password: 'Engineering#2026',
  });
  assert.equal(byEmail.valid, true);
});

test('validateRegistrationInput rejects blank fields, bad email, bad username, and mismatched password', () => {
  const blank = validateRegistrationInput(
    { username: '', email: '', password: '', confirmPassword: '' },
    { requireConfirm: true }
  );
  assert.equal(blank.valid, false);
  assert.ok(blank.errors.username);
  assert.ok(blank.errors.email);
  assert.ok(blank.errors.password);
  assert.ok(blank.errors.confirmPassword);

  const invalidDetails = validateRegistrationInput(
    {
      username: 'ab',
      email: 'not-an-email',
      password: 'short',
      confirmPassword: 'different',
    },
    { requireConfirm: true }
  );
  assert.equal(invalidDetails.valid, false);
  assert.ok(invalidDetails.errors.username);
  assert.ok(invalidDetails.errors.email);
  assert.ok(invalidDetails.errors.password);
  assert.ok(invalidDetails.errors.confirmPassword);
});

test('validateRegistrationInput accepts a complete valid registration', () => {
  const result = validateRegistrationInput(
    {
      username: 'alex_rivera',
      email: 'alex.rivera@keystone.internal',
      password: 'SecurePassword#99',
      confirmPassword: 'SecurePassword#99',
    },
    { requireConfirm: true }
  );
  assert.equal(result.valid, true);
  assert.deepEqual(result.errors, {});
});

test('validatePasswordUpdateInput enforces distinct new password and matching confirmation', () => {
  const samePassword = validatePasswordUpdateInput({
    currentPassword: 'Engineering#2026',
    newPassword: 'Engineering#2026',
    confirmNewPassword: 'Engineering#2026',
  });
  assert.equal(samePassword.valid, false);
  assert.ok(samePassword.errors.newPassword);

  const validChange = validatePasswordUpdateInput({
    currentPassword: 'Engineering#2026',
    newPassword: 'UpdatedSecret#2027',
    confirmNewPassword: 'UpdatedSecret#2027',
  });
  assert.equal(validChange.valid, true);
});

test('evaluatePasswordStrength scores passwords progressively', () => {
  assert.equal(evaluatePasswordStrength('abc').score, 0);
  assert.equal(evaluatePasswordStrength('lowercase').score, 1);
  assert.equal(evaluatePasswordStrength('Lower123').score, 2);
  assert.equal(evaluatePasswordStrength('Lowercase123').score, 3);
  assert.equal(evaluatePasswordStrength('Lowercase123!').score, 4);
});
