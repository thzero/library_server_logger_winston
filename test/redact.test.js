import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { redactor } from '../redact.js';

describe('redactor', () => {
	const redact = redactor(null);

	it('replaces credential fields at any depth and in any case', () => {
		const result = redact({ user: { id: 'u1', Password: 'p' }, headers: { Authorization: 'Bearer x', 'X-API-Key': 'k' }, list: [ { access_token: 't' } ] });
		assert.deepEqual(result, { user: { id: 'u1', Password: '[redacted]' }, headers: { Authorization: '[redacted]', 'X-API-Key': '[redacted]' }, list: [ { access_token: '[redacted]' } ] });
	});

	it('leaves the original untouched', () => {
		const original = { token: 't' };
		redact(original);
		assert.equal(original.token, 't');
	});

	it('keeps an error an error, with its message and stack', () => {
		const err = new Error('boom');
		err.config = { headers: { authorization: 'Bearer x' } };
		const result = redact(err);
		assert.ok(result instanceof Error);
		assert.equal(result.message, 'boom');
		assert.equal(result.stack, err.stack);
		assert.equal(result.config.headers.authorization, '[redacted]');
	});

	it('copes with cycles and shared references', () => {
		const shared = { id: 1 };
		const value = { a: shared, b: shared };
		value.self = value;
		const result = redact(value);
		assert.deepEqual(result.a, { id: 1 });
		assert.deepEqual(result.b, { id: 1 });
		assert.equal(result.self, '[circular]');
	});

	it('passes primitives and dates through', () => {
		const date = new Date();
		assert.equal(redact('token'), 'token');
		assert.equal(redact(null), null);
		assert.equal(redact({ when: date }).when, date);
	});

	it('takes extra fields from config, and can be turned off', () => {
		assert.equal(redactor({ add: [ 'email' ] })({ email: 'a@b.c' }).email, '[redacted]');
		assert.equal(redactor({ enabled: false })({ password: 'p' }).password, 'p');
	});
});
