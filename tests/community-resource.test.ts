import test from 'node:test';
import assert from 'node:assert/strict';
import { resourceFromPublishedSuggestion } from '../lib/community-resource.ts';

test('maps a published database record to a safe catalog resource',()=>{
 const resource=resourceFromPublishedSuggestion({id:'abc-123',sourceUrl:'https://example.com/tool',resourceName:'Example Tool',category:'Icons',reason:'A useful icon library for product teams.',createdAt:Date.UTC(2026,10,26)});
 assert.equal(resource.id,'community-abc-123');
 assert.equal(resource.mark,'ET');
 assert.equal(resource.previewImage,'');
 assert.equal(resource.category,'Icons');
 assert.equal(resource.url,'https://example.com/tool');
 assert.equal(resource.lastVerified,'2026-11-26');
});
