'use strict';

const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const publicDir = path.join(__dirname, '..', 'public');
const html = fs.readFileSync(path.join(publicDir, 'index.html'), 'utf8');
const script = fs.readFileSync(path.join(publicDir, 'app.js'), 'utf8');
const css = fs.readFileSync(path.join(publicDir, 'styles.css'), 'utf8');

test('every element id used by app.js exists in index.html', () => {
  const ids = [...script.matchAll(/getElementById\('([^']+)'\)/g)].map((m) => m[1]);
  assert.ok(ids.length > 0);
  for (const id of ids) {
    assert.ok(html.includes(`id="${id}"`), `missing #${id} in index.html`);
  }
});

test('filter chips cover all, pending and completed', () => {
  for (const f of ['all', 'pending', 'completed']) {
    assert.ok(html.includes(`data-filter="${f}"`), `missing filter ${f}`);
  }
});

test('page loads only same-origin assets and no inline script or style (CSP default-src self)', () => {
  assert.ok(html.includes('href="/styles.css"') && html.includes('src="/app.js"'));
  assert.ok(!/<script(?![^>]*\bsrc=)/i.test(html), 'inline script found');
  assert.ok(!/\sstyle=|<style/i.test(html), 'inline style found');
  assert.ok(!/https?:\/\//i.test(html + css), 'external URL found');
});

test('app.js renders user text safely and uses only the documented API', () => {
  assert.ok(!/innerHTML|outerHTML|insertAdjacentHTML|document\.write|eval\(/.test(script));
  assert.ok(!/\.style\.cssText|setAttribute\('style'/.test(script));
  const calls = [...script.matchAll(/api\('(GET|POST|PUT|PATCH|DELETE)', [`']([^`']+)/g)].map((m) => `${m[1]} ${m[2]}`);
  assert.ok(calls.length >= 5, 'expected the five API call sites');
  for (const call of calls) {
    assert.ok(/^(GET|POST) \/api\/tasks$|^(PUT|DELETE) \/api\/tasks\/\$\{|^PATCH \/api\/tasks\/\$\{[^}]+\}\/status$/.test(call), `unexpected call ${call}`);
  }
});

test('form limits match the API limits (200 / 1000)', () => {
  assert.ok(/id="task-title"[^>]*maxlength="200"/.test(html));
  assert.ok(/id="task-description"[^>]*maxlength="1000"/.test(html));
});

test('accessibility basics: language, labels, alert role, reduced motion, dark theme', () => {
  assert.ok(html.includes('<html lang="en">'));
  assert.ok(html.includes('aria-label="Task title"') && html.includes('role="alert"'));
  assert.ok(css.includes('prefers-reduced-motion') && css.includes('[data-theme="dark"]'));
});
