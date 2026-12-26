#!/usr/bin/env node
/**
 * Avsar Official Link Checker
 * Zero dependencies beyond Node 18+ built-in fetch.
 *
 * Reads EMBEDDED_OPPORTUNITIES from src/data/opportunities.js (or a custom file
 * passed as argv[2]), checks every official_url with a 10s timeout (HEAD first,
 * falling back to GET), follows redirects, writes link-report.json, and prints
 * a summary.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const SOURCE_PATH = process.argv[2]
  ? path.resolve(process.argv[2])
  : path.join(ROOT_DIR, 'src', 'data', 'opportunities.js');
const REPORT_PATH = path.join(ROOT_DIR, 'link-report.json');
const TIMEOUT_MS = 10000;

function extractOpportunities(sourceContent) {
  const marker = 'EMBEDDED_OPPORTUNITIES =';
  const startIdx = sourceContent.indexOf(marker);
  if (startIdx === -1) {
    throw new Error('Could not find EMBEDDED_OPPORTUNITIES in ' + SOURCE_PATH);
  }
  const arrayStart = sourceContent.indexOf('[', startIdx);
  if (arrayStart === -1) {
    throw new Error('Could not locate start of EMBEDDED_OPPORTUNITIES array');
  }

  let depth = 0;
  let inString = false;
  let quoteChar = '';
  let escaped = false;
  let arrayEnd = -1;

  for (let i = arrayStart; i < sourceContent.length; i++) {
    const ch = sourceContent[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (inString) {
      if (ch === '\\') {
        escaped = true;
      } else if (ch === quoteChar) {
        inString = false;
      }
      continue;
    }
    if (ch === '"' || ch === "'" || ch === '`') {
      inString = true;
      quoteChar = ch;
      continue;
    }
    if (ch === '[') {
      depth++;
    } else if (ch === ']') {
      depth--;
      if (depth === 0) {
        arrayEnd = i;
        break;
      }
    }
  }

  if (arrayEnd === -1) {
    throw new Error('Could not locate end of EMBEDDED_OPPORTUNITIES array');
  }

  const arraySource = sourceContent.slice(arrayStart, arrayEnd + 1);
  return new Function('return ' + arraySource)();
}

async function fetchWithTimeout(url, method, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      method,
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        'User-Agent': 'Avsar-LinkChecker/1.0 (+https://avsar.gov.in)',
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'
      }
    });
    if (response.body && typeof response.body.cancel === 'function') {
      response.body.cancel().catch(() => {});
    }
    return response;
  } finally {
    clearTimeout(timer);
  }
}

async function checkSingleOpportunity(op) {
  const url = op.official_url || '';
  const checkedAt = new Date().toISOString();

  if (!url) {
    return {
      id: op.id,
      url: '',
      finalUrl: null,
      httpStatus: null,
      ok: false,
      checkedAt,
      _redirected: false,
      _timedOut: false,
      _error: 'Missing official_url'
    };
  }

  let headTimedOut = false;
  try {
    const headRes = await fetchWithTimeout(url, 'HEAD', TIMEOUT_MS);
    if (headRes.ok) {
      const finalUrl = headRes.url || url;
      const redirected = Boolean(headRes.redirected) || finalUrl.replace(/\/$/, '') !== url.replace(/\/$/, '');
      return {
        id: op.id,
        url,
        finalUrl,
        httpStatus: headRes.status,
        ok: true,
        checkedAt,
        _redirected: redirected,
        _timedOut: false,
        _error: null
      };
    }
  } catch (err) {
    if (err && (err.name === 'AbortError' || err.name === 'TimeoutError')) {
      headTimedOut = true;
    }
  }

  try {
    const getRes = await fetchWithTimeout(url, 'GET', TIMEOUT_MS);
    const finalUrl = getRes.url || url;
    const redirected = Boolean(getRes.redirected) || finalUrl.replace(/\/$/, '') !== url.replace(/\/$/, '');
    return {
      id: op.id,
      url,
      finalUrl,
      httpStatus: getRes.status,
      ok: Boolean(getRes.ok),
      checkedAt,
      _redirected: redirected,
      _timedOut: false,
      _error: getRes.ok ? null : `HTTP ${getRes.status}`
    };
  } catch (err) {
    const isTimeout = headTimedOut || (err && (err.name === 'AbortError' || err.name === 'TimeoutError'));
    const errMsg = err ? (err.cause?.code || err.message || String(err)) : 'Unknown error';
    return {
      id: op.id,
      url,
      finalUrl: null,
      httpStatus: null,
      ok: false,
      checkedAt,
      _redirected: false,
      _timedOut: isTimeout,
      _error: isTimeout ? 'Timed out after 10s' : errMsg
    };
  }
}

async function main() {
  if (typeof fetch !== 'function') {
    console.error('Node 18+ with built-in fetch is required.');
    process.exit(1);
  }

  const content = fs.readFileSync(SOURCE_PATH, 'utf8');
  const opportunities = extractOpportunities(content);
  console.log(`Checking ${opportunities.length} official opportunity URLs (10s timeout)...\n`);

  const results = [];
  for (const op of opportunities) {
    const res = await checkSingleOpportunity(op);
    results.push(res);
    const badge = res.ok ? 'OK' : (res._timedOut ? 'TIMEOUT' : 'BROKEN');
    console.log(`[${badge}] ${res.id} -> ${res.url} (status: ${res.httpStatus ?? 'ERR'}${res._error && !res.httpStatus ? ', ' + res._error : ''})`);
  }

  const reportPayload = results.map(({ id, url, finalUrl, httpStatus, ok, checkedAt }) => ({
    id,
    url,
    finalUrl,
    httpStatus,
    ok,
    checkedAt
  }));

  fs.writeFileSync(REPORT_PATH, JSON.stringify(reportPayload, null, 2) + '\n', 'utf8');

  const total = results.length;
  const working = results.filter(r => r.ok).length;
  const brokenList = results.filter(r => !r.ok);
  const broken = brokenList.length;
  const redirected = results.filter(r => r._redirected).length;
  const timedOut = results.filter(r => r._timedOut).length;

  console.log('\n=== Avsar Link Check Summary ===');
  console.log(`Total links : ${total}`);
  console.log(`Working     : ${working}`);
  console.log(`Broken      : ${broken}`);
  console.log(`Redirected  : ${redirected}`);
  console.log(`Timed out   : ${timedOut}`);
  console.log(`Report saved: ${REPORT_PATH}`);

  if (brokenList.length > 0) {
    console.log('\nBroken / unreachable links (flag for manual review):');
    for (const b of brokenList) {
      console.log(`  - ${b.id}: ${b.url} (${b._error || 'HTTP ' + b.httpStatus})`);
    }
  } else {
    console.log('\nAll official links responded successfully!');
  }
}

main().catch((err) => {
  console.error('Link check failed:', err);
  process.exit(1);
});
