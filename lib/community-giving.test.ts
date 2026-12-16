import assert from 'node:assert/strict';
import { test } from 'node:test';
import { COMMUNITY_GIVING_MESSAGE, communityGivingMessage } from './community-giving';

test('the proceeds note is the exact sentence and can be turned off in one place', () => {
  assert.equal(
    COMMUNITY_GIVING_MESSAGE,
    'Through December 31, 10% of all proceeds go to support a local family in need.',
  );
  assert.equal(communityGivingMessage(true), COMMUNITY_GIVING_MESSAGE);
  assert.equal(communityGivingMessage(false), null);
  assert.equal(communityGivingMessage(), COMMUNITY_GIVING_MESSAGE);
});
