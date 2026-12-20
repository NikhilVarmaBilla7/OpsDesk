import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { createApp } from '../src/app.js';
import { validateIncident } from '../src/validation.js';
import { summarize, filterIncidents } from '../../client/src/incident-utils.js';

const valid = { title: 'API timeout issue', service: 'Gateway', severity: 'High', status: 'Open', owner: 'Platform', description: 'Requests timed out.' };
const records = new Map();
let fail = false;
let ready = true;
// In-memory test double; it verifies HTTP behaviour independently of MongoDB.
const repository = {
  list: async () => { if (fail) throw new Error('internal detail'); return [...records.values()]; },
  get: async id => records.get(id),
  create: async data => {
    const record = { ...data, _id: randomBytes(12).toString('hex'), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    records.set(record._id, record); return record;
  },
  update: async (id, data) => {
    if (!records.has(id)) return null;
    const next = { ...records.get(id), ...data, updatedAt: new Date().toISOString() };
    records.set(id, next); return next;
  },
  remove: async id => { const existing = records.get(id); records.delete(id); return existing; }
};
let server, base;
before(async () => {
  server = createApp(repository, {databaseReady: () => ready, logger: {error() {}}}).listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => new Promise(resolve => server.close(resolve)));
async function call(path, method = 'GET', body) {
  const res = await fetch(base + path, { method, headers: {'Content-Type':'application/json'}, body: body === undefined ? undefined : JSON.stringify(body) });
  return { status: res.status, data: res.status === 204 ? null : await res.json() };
}
test('Health endpoint reports readiness', async () => {
  assert.deepEqual(await call('/api/health'), {status:200,data:{status:'ok'}});
});
test('Create, read, list, update and delete a full incident', async () => {
  const created = await call('/api/incidents', 'POST', valid);
  assert.equal(created.status, 201);
  const id = created.data._id;
  assert.equal(created.data.title, valid.title);
  assert.deepEqual((await call('/api/incidents/' + id)).data, created.data);
  const list = await call('/api/incidents');
  assert.equal(list.status, 200);
  assert.ok(list.data.some(i => i._id === id));
  const changed = await call('/api/incidents/' + id, 'PUT', {...valid, status:'Resolved'});
  assert.equal(changed.status, 200);
  assert.equal(changed.data.status, 'Resolved');
  assert.equal((await call('/api/incidents/' + id, 'DELETE')).status, 204);
  assert.equal((await call('/api/incidents/' + id)).status, 404);
});
test('Reject invalid required fields and enum values', async () => {
  const before = records.size;
  const {status,data} = await call('/api/incidents', 'POST', {title:'  ', severity:'Severe'});
  assert.equal(status,400);
  assert.ok(data.errors.title && data.errors.service && data.errors.severity && data.errors.status);
  assert.equal(records.size, before);
});
test('Trim text and do not pass unexpected fields into repository', () => {
  const {data,errors} = validateIncident({...valid, title:'  Valid title  ', extra:'ignored'});
  assert.deepEqual(errors,{});
  assert.equal(data.title,'Valid title');
  assert.equal(data.extra,undefined);
});
test('Reject malformed ID and return 404 for a missing valid ID', async () => {
  assert.equal((await call('/api/incidents/wrong')).status,400);
  const id = 'a'.repeat(24);
  assert.equal((await call('/api/incidents/' + id)).status,404);
  assert.equal((await call('/api/incidents/' + id,'PUT',valid)).status,404);
  assert.equal((await call('/api/incidents/' + id,'DELETE')).status,404);
});
test('Invalid update does not overwrite existing data', async () => {
  const {data} = await call('/api/incidents','POST',valid);
  assert.equal((await call('/api/incidents/' + data._id,'PUT',{...valid,status:'bad'})).status,400);
  assert.equal((await call('/api/incidents/' + data._id)).data.status,'Open');
  await call('/api/incidents/' + data._id,'DELETE');
});
test('Malformed JSON and body limit return clear errors', async () => {
  const response = await fetch(base + '/api/incidents', {method:'POST',headers:{'Content-Type':'application/json'},body:'{"title":'});
  assert.equal(response.status,400);
  assert.equal((await response.json()).message,'Malformed JSON.');
  assert.equal((await call('/api/incidents','POST',{...valid,description:'x'.repeat(40000)})).status,413);
});
test('Database unavailable gives 503; unexpected errors hide internals', async () => {
  ready=false;
  try {
    assert.equal((await call('/api/health')).status,503);
    assert.equal((await call('/api/incidents')).status,503);
  } finally { ready=true; }
  fail=true;
  try {
    assert.deepEqual(await call('/api/incidents'), {status:500,data:{message:'Unexpected server error. Please try again.'}});
  } finally { fail=false; }
});
test('Unknown endpoint returns JSON 404', async () => {
  assert.equal((await call('/api/unknown')).status,404);
});
test('Summary counts and filters handle combined search, severity and active status', () => {
  const items = [valid,{...valid,title:'Other incident',status:'Resolved',severity:'Critical'},{...valid,title:'Critical API issue',severity:'Critical',status:'Investigating'}];
  assert.deepEqual(summarize(items),{total:3,active:2,critical:1,resolved:1});
  const result = filterIncidents(items,{query:'  api  ',status:'Active',severity:'Critical'});
  assert.equal(result.length,1);
  assert.equal(result[0].title,'Critical API issue');
  assert.deepEqual(filterIncidents(items,{query:'nonexistent'}),[]);
});

// --- NEW TESTS ---
test('Delete an incident using a non‑existent incident returns 404', async () => {
  const id = 'a'.repeat(24);
  assert.equal((await call('/api/incidents/' + id, 'DELETE')).status, 404);
});

test('Update an incident using a non‑existent incident returns 404', async () => {
  const id = 'a'.repeat(24);
  assert.equal((await call('/api/incidents/' + id, 'PUT', valid)).status, 404);
});

test('Create an incident with an empty JSON body returns validation errors', async () => {
  const {status, data} = await call('/api/incidents', 'POST', {});
  assert.equal(status, 400);
  assert.ok(data.errors.title);
  assert.ok(data.errors.service);
  assert.ok(data.errors.severity);
  assert.ok(data.errors.status);
});
