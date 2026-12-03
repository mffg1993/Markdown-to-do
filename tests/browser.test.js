const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const source = fs.readFileSync(require.resolve('../worker.js'), 'utf8');

async function checkBrowser(kind) {
  let listener;
  const api = {
    runtime: {
      onMessage: {addListener: fn => {listener = fn}},
      onInstalled: {addListener: () => {}},
      onStartup: {addListener: () => {}},
    },
    alarms: {
      get: async () => null,
      create: async () => {},
      onAlarm: {addListener: () => {}},
    },
    storage: {local: {get: async () => ({cfg: {}, cache: {}})}},
  };
  vm.runInNewContext(source, {[kind]: api, console});
  assert.equal(typeof listener, 'function');
  const scope = JSON.stringify(['', '']);
  if (kind === 'browser') {
    const result = listener({type: 'sync', scope});
    assert.equal(typeof result.then, 'function');
    assert.equal((await result).ok, true);
    assert.match((await listener({type: 'edit', scope, path: 'Missing.md'})).error, /Local file changed/);
  } else {
    let response;
    assert.equal(listener({type: 'sync', scope}, null, value => {response = value}), true);
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(response.ok, true);
  }
}

(async () => {
  await checkBrowser('chrome');
  await checkBrowser('browser');
  console.log('Chrome callback and Firefox/Safari Promise messages passed');
})().catch(error => {console.error(error); process.exitCode = 1});
