import test from 'node:test';
import assert from 'node:assert/strict';
import {publicIP,parseTarget,summarize} from './engine.mjs';
test('reject private and special IPv4',()=>{for(const ip of ['127.0.0.1','10.0.0.1','169.254.169.254','192.168.1.1','172.16.0.1','100.64.0.1','::1'])assert.equal(publicIP(ip),false);assert.equal(publicIP('8.8.8.8'),true);});
test('reject unsafe URLs',()=>{for(const url of ['file:///etc/passwd','http://localhost','http://user:pass@example.com','http://example.com:8080','http://[::1]'])assert.throws(()=>parseTarget(url));});
test('readiness is fraction passing',()=>{assert.deepEqual(summarize([{passed:true},{passed:false}]),{passed:1,total:2,score:50});});
