import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkEnquiry, DEMO_NOTICE } from '../src/scripts/enquiry.ts';

test('asks for the first missing field in form order', () => {
  assert.equal(checkEnquiry({ name: ' ', email: '', slot: '' })?.field, 'name');
  assert.equal(checkEnquiry({ name: 'Sam', email: 'sam@', slot: '' })?.field, 'email');
  assert.equal(checkEnquiry({ name: 'Sam', email: 'sam@example.com', slot: '' })?.field, 'slot');
});

test('a complete enquiry passes', () => {
  assert.equal(checkEnquiry({ name: 'Sam', email: 'sam@example.com', slot: 'video' }), null);
});

test('the notice never claims a send', () => {
  assert.match(DEMO_NOTICE, /^Nothing was sent\./);
  assert.doesNotMatch(DEMO_NOTICE, /thank|received|confirmed/i);
});
