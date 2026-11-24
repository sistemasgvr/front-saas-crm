import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import crypto from 'node:crypto';
import net from 'node:net';
import ts from 'typescript';

function load(file, deps, extra = {}) {
  const exports = {};
  vm.runInNewContext(ts.transpileModule(fs.readFileSync(new URL(file, import.meta.url), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText, { exports, process: { env: {} }, URL, Headers, Object, Date,
    require: name => { assert.ok(name in deps, name); return deps[name]; }, ...extra });
  return exports;
}
const { signedClientIpHeaders } = load('../src/lib/client-ip.ts', { 'node:crypto': crypto, 'node:net': net });
const secret = 'synthetic-private-key-with-at-least-32-characters';

test('firma IP y navegador con el protocolo que valida el backend', () => {
  const result = signedClientIpHeaders(new Headers({ 'x-real-ip': '38.56.219.133', 'user-agent': 'Browser/test' }), 'POST', 'https://api.example.test/api/auth/login', secret);
  assert.equal(result['x-crm-client-ip'], '38.56.219.133');
  assert.equal(result['x-crm-client-signature'], crypto.createHmac('sha256', secret)
    .update([result['x-crm-client-ts'], 'POST', '/api/auth/login', '38.56.219.133', 'Browser/test'].join('\n')).digest('hex'));
});
test('XFF usa el último peer agregado por el proxy, no la IP falsa inicial', () => {
  const result = signedClientIpHeaders(new Headers({ 'x-forwarded-for': '1.2.3.4, 38.56.219.133' }), 'GET', 'https://api.example.test/api/me', secret, 'x-forwarded-for');
  assert.equal(result['x-crm-client-ip'], '38.56.219.133');
});
test('IP inválida, ausente o secreto ausente no generan contexto confiable', () => {
  for (const value of ['', 'invalid', '1.2.3.4, 5.6.7.8']) {
    assert.equal(Object.keys(signedClientIpHeaders(new Headers({ 'x-real-ip': value }), 'GET', 'https://api.example.test/api/me', secret)).length, 0);
  }
  assert.equal(Object.keys(signedClientIpHeaders(new Headers({ 'x-real-ip': '1.2.3.4' }), 'GET', 'https://api.example.test/api/me')).length, 0);
});
test('backendFetch conserva Authorization y reemplaza firmas aportadas por el llamador', async () => {
  let sent;
  const { backendFetch } = load('../src/lib/backend-fetch.ts', {
    'next/headers': { headers: async () => new Headers({ 'x-real-ip': '38.56.219.133' }) },
    './client-ip': { signedClientIpHeaders: (incoming, method, url) => signedClientIpHeaders(incoming, method, url, secret) },
  }, { fetch: async (url, init) => { sent = { url, init }; return new Response(null, { status: 204 }); } });
  await backendFetch('https://api.example.test/api/me', { headers: { Authorization: 'Bearer test', 'x-crm-client-ip': '1.2.3.4', 'x-crm-client-signature': 'forged' } });
  assert.equal(sent.init.headers.get('authorization'), 'Bearer test');
  assert.equal(sent.init.headers.get('x-crm-client-ip'), '38.56.219.133');
  assert.notEqual(sent.init.headers.get('x-crm-client-signature'), 'forged');
  assert.equal(sent.init.headers.get('cookie'), null);
});
