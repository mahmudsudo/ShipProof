import test from 'node:test';
import assert from 'node:assert/strict';
import {handler} from './lambda.mjs';
test('lambda rejects checks without allowlist',async()=>{delete process.env.ALLOWED_HOSTS;const r=await handler({requestContext:{http:{method:'POST'}},rawPath:'/api/check',body:'{}'});assert.equal(r.statusCode,503);});
test('lambda rejects non-allowlisted host',async()=>{process.env.ALLOWED_HOSTS='example.com';const r=await handler({requestContext:{http:{method:'POST'}},rawPath:'/api/check',body:JSON.stringify({checks:[{url:'https://example.org'}]})});assert.equal(r.statusCode,400);delete process.env.ALLOWED_HOSTS;});
