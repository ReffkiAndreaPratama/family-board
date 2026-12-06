/* Smoke test for Family Board: runs app.js with a minimal DOM stub (no browser). */
'use strict';

const path = require('path');
const assert = require('assert');

function createElement(id) {
  return {
    id,
    textContent: '',
    innerHTML: '',
    className: '',
    value: '',
    hidden: false,
    disabled: false,
    dataset: {},
    classList: { add() {}, remove() {}, toggle() {} },
    addEventListener() {},
    querySelector() { return createElement('sub'); },
    querySelectorAll() { return []; },
    appendChild() {},
    insertAdjacentHTML() {},
    focus() {},
  };
}

const elements = new Map();
const getElement = (sel) => {
  if (!elements.has(sel)) elements.set(sel, createElement(sel));
  return elements.get(sel);
};

const storage = new Map();

global.document = {
  querySelector: getElement,
  querySelectorAll: () => [],
};
global.localStorage = {
  getItem: (k) => (storage.has(k) ? storage.get(k) : null),
  setItem: (k, v) => storage.set(k, String(v)),
};
global.fetch = () => Promise.reject(new Error('offline during test'));
global.setInterval = () => 0;

require(path.join(__dirname, '..', 'app.js'));

setTimeout(() => {
  assert.match(getElement('#clock').textContent, /^\d{2}:\d{2}$/, 'header clock renders HH:MM');
  assert.match(getElement('#clockBig').textContent, /^\d{2}:\d{2}$/, 'big clock renders HH:MM');
  assert.ok(getElement('#dateLine').textContent.length > 0, 'date line renders');
  const calendar = getElement('#calendar').innerHTML;
  assert.strictEqual((calendar.match(/class="cal-dow"/g) || []).length, 7, 'calendar has 7 weekday headers');
  assert.strictEqual((calendar.match(/class="cal-day/g) || []).length, 42, 'calendar has 42 day cells');
  assert.ok(getElement('#messages').innerHTML.length > 0, 'messages panel renders');
  assert.strictEqual(getElement('#hubStatus').textContent, 'hub belum diatur', 'hub status shows unconfigured');
  console.log('family-board smoke test: OK');
}, 100);
