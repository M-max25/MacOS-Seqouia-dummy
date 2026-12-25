import test from 'node:test';
import assert from 'node:assert/strict';
import { CORRECT_PASSWORD, verifyLockPassword } from './auth';

test('enforces exact case-sensitive lock screen password', () => {
  assert.equal(CORRECT_PASSWORD, 'alex2026');
  assert.equal(verifyLockPassword('alex2026'), true);
  assert.equal(verifyLockPassword(''), false);
  assert.equal(verifyLockPassword('Alex2026'), false);
  assert.equal(verifyLockPassword('alex2026 '), false);
  assert.equal(verifyLockPassword('wrongpass'), false);
});
