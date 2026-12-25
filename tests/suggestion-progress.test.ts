import test from 'node:test';
import assert from 'node:assert/strict';
import { getFlameProgress } from '../lib/suggestion-progress.ts';

test('flame fills as a link is typed and is nearly full at .com', () => {
  assert.equal(getFlameProgress(''), 0);
  const partial = getFlameProgress('https://dribbble');
  assert.ok(partial > 0 && partial < 95);
  assert.ok(getFlameProgress('https://dribbble.co') > partial);
  assert.equal(getFlameProgress('https://dribbble.com'), 95);
  assert.equal(getFlameProgress('https://dribbble.com/shots'), 100);
  assert.equal(getFlameProgress('example.com'), 95);
});
