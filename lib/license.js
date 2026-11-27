// SureTab Pro licenses through Gumroad's license API (no backend, no token needed).
// Gumroad has no per-device "instances": an activation increments the key's use count,
// and SureTab allows MAX_ACTIVATIONS of them. Refunds and chargebacks are reported by
// the API itself, so Pro switches off automatically after a refund.
import { GUMROAD_PRODUCT_ID, MAX_ACTIVATIONS } from './config.js';

const PRO = 'pro';
const API = 'https://api.gumroad.com/v2/licenses/verify';
export const LICENSE_ORIGIN = 'https://api.gumroad.com/*';

export async function getPro() {
  const r = await chrome.storage.local.get(PRO);
  return r[PRO] || {};
}

async function setPro(patch) {
  const next = { ...(await getPro()), ...patch };
  await chrome.storage.local.set({ [PRO]: next });
  return next;
}

export function isProActive(p) {
  return Boolean(p && p.provider === 'gumroad' && p.licenseKey && p.status === 'active');
}

function fail(code, message) {
  const e = new Error(message || code);
  e.code = code;
  return e;
}

async function verify(key, increment) {
  let res;
  try {
    res = await fetch(API, {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        product_id: GUMROAD_PRODUCT_ID,
        license_key: key,
        increment_uses_count: String(increment)
      })
    });
  } catch {
    throw fail('network');
  }
  let json = {};
  try {
    json = await res.json();
  } catch {
    // keep empty
  }
  return { status: res.status, json };
}

export function purchaseOk(p) {
  return Boolean(p) && !p.refunded && !p.chargebacked && !p.disputed;
}

export async function activate(rawKey) {
  const key = String(rawKey || '').trim();
  if (!key) throw fail('invalid');

  // 1) Check without counting a use.
  const check = await verify(key, false);
  if (check.status >= 500 || check.status === 429) throw fail('network');
  if (!check.json.success) throw fail('invalid', check.json.message);
  if (!purchaseOk(check.json.purchase)) throw fail('refunded');
  if (Number(check.json.uses || 0) >= MAX_ACTIVATIONS) throw fail('limit');

  // 2) Count this computer as one activation.
  const done = await verify(key, true);
  if (done.status >= 500 || done.status === 429) throw fail('network');
  if (!done.json.success) throw fail('invalid', done.json.message);

  return setPro({
    provider: 'gumroad',
    licenseKey: key,
    status: 'active',
    activatedAt: Date.now(),
    validatedAt: Date.now()
  });
}

// Re-check the license (daily). Network problems never take Pro away.
export async function validate() {
  const p = await getPro();
  if (!p.licenseKey) return p;
  if (p.provider !== 'gumroad') return setPro({ status: 'revoked', validatedAt: Date.now() });
  let r;
  try {
    r = await verify(p.licenseKey, false);
  } catch {
    return p;
  }
  if (r.status >= 500 || r.status === 429 || !r.status) return p;
  const ok = r.json.success === true && purchaseOk(r.json.purchase);
  return setPro({ status: ok ? 'active' : 'revoked', validatedAt: Date.now() });
}

// Gumroad can't give an activation back, so this only removes Pro from this computer.
export async function deactivate() {
  await chrome.storage.local.remove(PRO);
}
