/**
 * DKASU company site — Vercel / Node fetch handler.
 * Active production runtime (Supabase RPCs). Cloudflare Worker source under worker/ is reference only.
 */
import {
  SITE_CSS,
  SITE_LOGO_LIGHT,
  SITE_LOGO_DARK,
  SITE_ICON,
  PUBLIC_JS,
  ADMIN_JS,
} from './generated-assets.mjs';
import { createHmac, createHash, randomUUID } from 'node:crypto';
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildSeoHead,
  notFoundPage,
  robotsTxt,
  sitemapXml,
  resolvePageMeta,
} from './seo.mjs';
import { renderPublicAppHtml } from './ssr-public.mjs';
import {
  isWhatsAppShortLink,
  normalizeWhatsAppDigits,
  WHATSAPP_DEFAULT_DIGITS,
} from '../lib/whatsapp.mjs';
import {
  services,
  publicServiceIds,
  defaults,
  legacyCopy,
  legacyCopyWave2,
  legacyServices,
  siteFieldKeys,
  resolveServiceId,
  LEGACY_SERVICE_ID_MAP,
} from '../lib/corporate/site-defaults.mjs';
import { isServablePublicPath, PERMANENT_REDIRECTS, normalizePathname } from '../lib/corporate/routes.mjs';
import { CORPORATE } from '../lib/corporate/facts.mjs';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const STATIC_TYPES = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
};

const isSafePublicAsset = (pathname) => {
  if (!pathname || pathname.includes('..') || pathname.includes('\\')) return false;
  return (
    pathname === '/og-image.png' ||
    pathname === '/favicon.png' ||
    pathname === '/favicon.svg' ||
    pathname === '/favicon.ico' ||
    pathname.startsWith('/brand/')
  );
};

const servePublicAsset = (pathname) => {
  if (!isSafePublicAsset(pathname)) return null;
  const filePath = path.join(PUBLIC_DIR, pathname.replace(/^\//, ''));
  if (!filePath.startsWith(PUBLIC_DIR) || !existsSync(filePath)) return null;
  const ext = path.extname(filePath).toLowerCase();
  const type = STATIC_TYPES[ext] || 'application/octet-stream';
  const body = readFileSync(filePath);
  return new Response(body, {
    status: 200,
    headers: {
      'content-type': type,
      'cache-control': 'public, max-age=86400',
      ...SECURITY_HEADERS,
    },
  });
};

const isReadMethod = (method) => method === 'GET' || method === 'HEAD';

const SECURITY_HEADERS = {
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'x-frame-options': 'DENY',
  'permissions-policy': 'camera=(), microphone=(), geolocation=()',
};

const json = (body, status = 200, extraHeaders = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      ...SECURITY_HEADERS,
      ...extraHeaders,
    },
  });

const htmlPage = (script, { pathname = '/', site = defaults } = {}) => {
  const isAdmin = script === 'admin';
  const ssrBody = isAdmin
    ? ''
    : renderPublicAppHtml({
        pathname,
        site,
        logoLight: SITE_LOGO_LIGHT,
        logoDark: SITE_LOGO_DARK,
      });
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${buildSeoHead(
    { pathname, isAdmin },
  )}<meta name="theme-color" content="#fffaf5"><link rel="icon" href="${SITE_ICON}"><style>${SITE_CSS}</style></head><body><a class="skip-link" href="#main-content">Skip to content</a><div id="app">${ssrBody}</div><script>const SITE_LOGO_LIGHT=${JSON.stringify(
    SITE_LOGO_LIGHT,
  )},SITE_LOGO_DARK=${JSON.stringify(SITE_LOGO_DARK)},SITE_ICON=${JSON.stringify(SITE_ICON)};${
    isAdmin ? ADMIN_JS : PUBLIC_JS
  }</script></body></html>`;
};

const textResponse = (body, contentType, status = 200) =>
  new Response(body, {
    status,
    headers: {
      'content-type': contentType,
      'cache-control': contentType.includes('xml') || contentType.includes('plain') ? 'public, max-age=300' : 'no-store',
      ...SECURITY_HEADERS,
    },
  });

const isPublicHtmlPath = (path) => isServablePublicPath(normalizePathname(path));

const POS_COOKIE = 'dkasu_pos_admin';

export function getEnv(env = process.env) {
  return {
    POS_SUPABASE_URL: env.POS_SUPABASE_URL || '',
    POS_SUPABASE_ANON_KEY: env.POS_SUPABASE_ANON_KEY || '',
    COMPANY_INQUIRY_HMAC_SECRET: env.COMPANY_INQUIRY_HMAC_SECRET || '',
    ADMIN_EMAIL: env.ADMIN_EMAIL || '',
  };
}

const posToken = (req) => {
  const part = (req.headers.get('cookie') || '')
    .split(';')
    .map((x) => x.trim())
    .find((x) => x.startsWith(`${POS_COOKIE}=`));
  return part ? decodeURIComponent(part.slice(POS_COOKIE.length + 1)) : '';
};

const supabaseReady = (env) =>
  !!(env.POS_SUPABASE_URL && env.POS_SUPABASE_ANON_KEY && String(env.POS_SUPABASE_URL).startsWith('https://'));
const hmacReady = (env) =>
  !!(env.COMPANY_INQUIRY_HMAC_SECRET && String(env.COMPANY_INQUIRY_HMAC_SECRET).length >= 32);
const chatGptAdmin = (req, env) => {
  const email = req.headers.get('oai-authenticated-user-email');
  return !!(email && env.ADMIN_EMAIL && email.trim().toLowerCase() === String(env.ADMIN_EMAIL).trim().toLowerCase());
};

const sha256Hex = (text) => createHash('sha256').update(text, 'utf8').digest('hex');
const hmacHex = (secret, message) => createHmac('sha256', secret).update(message, 'utf8').digest('hex');

export async function rpc(env, { name, args = {}, token = null, timeoutMs = 10000, fetchImpl = fetch }) {
  const endpoint = new URL(`/rest/v1/rpc/${name}`, env.POS_SUPABASE_URL);
  if (endpoint.protocol !== 'https:') throw Error('Invalid Supabase URL');
  const headers = {
    apikey: env.POS_SUPABASE_ANON_KEY,
    'content-type': 'application/json',
    accept: 'application/json',
  };
  if (token) headers.authorization = `Bearer ${token}`;
  else headers.authorization = `Bearer ${env.POS_SUPABASE_ANON_KEY}`;
  const response = await fetchImpl(endpoint, {
    method: 'POST',
    headers,
    body: JSON.stringify(args),
    signal: AbortSignal.timeout(timeoutMs),
  });
  const text = await response.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { raw: text };
  }
  if (!response.ok) {
    const msg = data?.message || data?.error_description || data?.error || text || `RPC ${name} failed`;
    const err = Error(String(msg));
    err.status = response.status;
    err.payload = data;
    throw err;
  }
  return data;
}

const posAdmin = async (token, env, fetchImpl = fetch) => {
  if (!token || token.length > 8192 || !/^[-\w]+\.[-\w]+\.[-\w]+$/.test(token) || !supabaseReady(env)) return false;
  try {
    const rows = await rpc(env, { name: 'waka_internal_me', args: {}, token, timeoutMs: 5000, fetchImpl });
    return Array.isArray(rows) && rows.some((row) => row?.active === true && ['super_admin', 'operations_admin'].includes(row.role));
  } catch {
    return false;
  }
};

const pageAdmin = async (req, env, fetchImpl) => chatGptAdmin(req, env) || posAdmin(posToken(req), env, fetchImpl);
const apiAdmin = async (req, env, fetchImpl) => posAdmin(posToken(req), env, fetchImpl);
const deny = (msg = 'Admin access required') => json({ error: msg }, 403);

const normalizeDivision = (d) => {
  const resolvedId = resolveServiceId(d.id);
  const base =
    services.find((s) => s.id === resolvedId || s.id === d.id || s.slug === d.slug) ||
    services.find((s) => s.id === LEGACY_SERVICE_ID_MAP[d.id]) ||
    {};
  return {
    id: base.id || resolvedId || d.id,
    slug: base.slug || d.slug || '',
    displayName: base.displayName || base.id || d.id,
    eyebrow: d.eyebrow || base.eyebrow || '',
    title: d.title || base.title || '',
    summary: d.summary || base.summary || '',
    fullDescription: base.fullDescription || d.fullDescription || d.summary || '',
    offerings: base.offerings || [],
    icon: d.icon || base.icon || '',
    status: base.status || d.status || 'Current',
    websiteUrl: base.websiteUrl || d.websiteUrl || d.website_url || '',
    websiteVerified: base.websiteVerified ?? null,
    kind: base.kind || 'primary',
    disclaimers: base.disclaimers || [],
    enquiryContext: base.enquiryContext || base.slug || '',
    showcaseTier: d.showcaseTier || d.showcase_tier || base.showcaseTier || 'standard',
    sortOrder: d.sortOrder ?? d.sort_order ?? base.sortOrder ?? 0,
  };
};

const mergeSite = (saved = {}, divisionRows = null) => {
  const next = { ...defaults, ...(saved && typeof saved === 'object' ? saved : {}) };
  for (const [key, old] of Object.entries(legacyCopy)) if (next[key] === old) next[key] = defaults[key];
  for (const [key, old] of Object.entries(legacyCopyWave2)) if (next[key] === old) next[key] = defaults[key];
  // Force approved corporate contacts when outdated bootstrap values remain.
  if (!next.contactEmail || next.contactEmail === 'support@waka.ug') next.contactEmail = CORPORATE.emailCorporate;
  if (!next.contactAddress || /Namasuba/i.test(next.contactAddress)) next.contactAddress = CORPORATE.uganda.physical;
  if (!next.contactPostal || /Namasuba/i.test(next.contactPostal)) next.contactPostal = CORPORATE.uganda.postal;
  if (!next.founderName) next.founderName = CORPORATE.founder.primaryName;
  // Always publish the approved founder identity (SSR, /api/public, admin bootstrap).
  next.founderTitle = CORPORATE.founder.jobTitle;
  next.founderBio = CORPORATE.founder.biography;
  next.founderAlternateName = next.founderAlternateName || CORPORATE.founder.alternateName;
  next.founderSameAs = Array.isArray(CORPORATE.founder.sameAs) ? [...CORPORATE.founder.sameAs] : [];
  if (!next.slogan) next.slogan = CORPORATE.slogan;
  if (!next.legalName || /Waka Marketplace Limited/i.test(next.legalName) && next.legalName !== CORPORATE.legalName) {
    next.legalName = CORPORATE.legalName;
  }

  const fromDb =
    Array.isArray(divisionRows) && divisionRows.length ? divisionRows.map(normalizeDivision) : [];
  const byId = new Map(fromDb.map((s) => [s.id, s]));
  // Always expose the full approved public catalog. Legacy `divisions` rows must not
  // override corporate titles, summaries, kind, slugs or verification flags.
  const catalog = services
    .filter((s) => publicServiceIds.has(s.id))
    .map((s) => {
      const row = byId.get(s.id) || {};
      return {
        ...s,
        sortOrder: row.sortOrder ?? s.sortOrder,
        websiteUrl: s.websiteUrl || row.websiteUrl || '',
      };
    });

  const edits = Array.isArray(saved.services) ? saved.services : [];
  next.services = catalog.map((s) => {
    const edit =
      edits.find((x) => resolveServiceId(x.id) === s.id || x.id === s.id) ||
      edits.find((x) => LEGACY_SERVICE_ID_MAP[x.id] === s.id) ||
      {};
    const old = legacyServices[s.id] || legacyServices[Object.keys(LEGACY_SERVICE_ID_MAP).find((k) => LEGACY_SERVICE_ID_MAP[k] === s.id)];
    const editSummary = edit.summary ? String(edit.summary).slice(0, 500) : '';
    const summaryObsolete =
      !editSummary ||
      editSummary === old?.[1] ||
      /DkasuLogistic/i.test(editSummary) ||
      /future shipping and logistics/i.test(editSummary);
    return {
      ...s,
      title: edit.title && edit.title !== old?.[0] ? String(edit.title).slice(0, 120) : s.title,
      summary: summaryObsolete ? s.summary : editSummary,
      websiteUrl:
        Number(saved.linksVersion) >= 1 ? edit.websiteUrl ?? s.websiteUrl : edit.websiteUrl || s.websiteUrl,
      eyebrow: s.eyebrow,
      icon: s.icon,
      status: s.status,
      slug: s.slug,
      displayName: s.displayName || s.id,
      fullDescription: s.fullDescription,
      offerings: s.offerings || [],
      disclaimers: s.disclaimers || [],
      kind: s.kind,
    };
  });
  if (!Array.isArray(next.sections)) next.sections = [];
  next.linksVersion = Math.max(Number(next.linksVersion) || 0, 2);
  return next;
};

/** Prefer Vercel / proxy client IP. Never trust for auth — used only for soft fingerprinting. */
const clientIp = (req) => {
  const xf = req.headers.get('x-forwarded-for');
  if (xf) return xf.split(',')[0].trim() || 'unknown';
  return req.headers.get('x-real-ip') || req.headers.get('cf-connecting-ip') || 'unknown';
};

/**
 * Edge Cache API rate limiting is Cloudflare-specific and not reliable across Vercel instances.
 * Authoritative limits live in company_worker_create_inquiry (email + client_fp throttles + nonce replay).
 * This soft gate is intentionally a no-op pass-through so security does not depend on in-memory Maps.
 */
const rateLimitSoft = async () => true;

const validUrl = (value) => !value || /^https:\/\//i.test(value);

const publicBootstrap = async (env, fetchImpl) => {
  const data = await rpc(env, { name: 'company_public_get_bootstrap', args: {}, fetchImpl });
  if (!data || data.ok === false) throw Error(data?.error || 'Public content unavailable');
  const site = mergeSite(data.site || {}, data.divisions || []);
  const items = Array.isArray(data.items) ? data.items : [];
  return { site, items, divisions: data.divisions || [] };
};

const ensureDefaultSite = async (env, token, currentSite, fetchImpl) => {
  const empty =
    !currentSite ||
    !Object.keys(currentSite).length ||
    (!currentSite.heroTitle && !currentSite.footerText);
  if (!empty) return false;
  const seed = {
    ...defaults,
    services: services.map((s) => ({ id: s.id, title: s.title, summary: s.summary, websiteUrl: s.websiteUrl || '' })),
    linksVersion: 1,
  };
  await rpc(env, { name: 'company_admin_upsert_site_content', args: { p_value: seed }, token, fetchImpl });
  return true;
};

const adminBootstrap = async (env, token, fetchImpl) => {
  let data = await rpc(env, { name: 'company_admin_get_bootstrap', args: {}, token, fetchImpl });
  if (!data || data.ok === false) throw Error(data?.error || 'Admin data unavailable');
  if (await ensureDefaultSite(env, token, data.site, fetchImpl)) {
    data = await rpc(env, { name: 'company_admin_get_bootstrap', args: {}, token, fetchImpl });
  }
  const divisionRows = Array.isArray(data.divisions) ? data.divisions.map(normalizeDivision) : services;
  const site = mergeSite(data.site || {}, divisionRows);
  return {
    site,
    items: Array.isArray(data.items) ? data.items : [],
    records: Array.isArray(data.records) ? data.records : [],
    profiles: Array.isArray(data.profiles) ? data.profiles : [],
    inquiries: Array.isArray(data.inquiries) ? data.inquiries : [],
    divisions: divisionRows,
  };
};

const createInquiry = async (request, env, body, fetchImpl) => {
  if (!hmacReady(env)) return json({ error: 'Inquiry service is not configured.' }, 503);
  if (!(await rateLimitSoft(request))) return json({ error: 'Too many inquiries from this network. Please try again later.' }, 429);
  if (body.website) return json({ ok: true });
  const name = String(body.name || '').trim().slice(0, 120);
  const email = String(body.email || '').trim().toLowerCase().slice(0, 200);
  const phone = String(body.phone || '').trim().slice(0, 40);
  const organization = String(body.organization || '').trim().slice(0, 120);
  const subject = String(body.subject || '').trim().slice(0, 160);
  const productCategory = String(body.productCategory || '').trim().slice(0, 120);
  const quantity = String(body.quantity || '').trim().slice(0, 80);
  const destination = String(body.destination || '').trim().slice(0, 80);
  const interest = resolveServiceId(String(body.interest || '').trim()).slice(0, 100);
  const market = String(body.market || body.destination || '').trim().slice(0, 50);
  const extraContext = [
    phone ? `Phone/WhatsApp: ${phone}` : '',
    organization ? `Organization: ${organization}` : '',
    subject ? `Subject: ${subject}` : '',
    productCategory ? `Product category: ${productCategory}` : '',
    quantity ? `Estimated quantity: ${quantity}` : '',
    destination ? `Destination: ${destination}` : '',
  ]
    .filter(Boolean)
    .join('\n');
  const rawMessage = String(body.message || '').trim().slice(0, 2000);
  const message = extraContext ? `${extraContext}\n\n${rawMessage}`.slice(0, 2000) : rawMessage;
  if (!name || !/^\S+@\S+\.\S+$/.test(email) || rawMessage.length < 10) {
    return json({ error: 'Please add your name, a valid email and a message of at least 10 characters.' }, 400);
  }
  if (body.privacyAck === false || body.privacyAck === 'false') {
    return json({ error: 'Please acknowledge the privacy notice before sending.' }, 400);
  }
  const ts = Math.floor(Date.now() / 1000);
  const nonce = randomUUID();
  const ip = clientIp(request);
  const ua = request.headers.get('user-agent') || '';
  const client_fp = sha256Hex(`${ip}|${ua}`);
  const payload = `v1|${ts}|${nonce}|${name}|${email}|${message}|${interest}|${market}|${client_fp}`;
  const signature = hmacHex(String(env.COMPANY_INQUIRY_HMAC_SECRET), payload);
  try {
    const result = await rpc(env, {
      name: 'company_worker_create_inquiry',
      args: {
        p_name: name,
        p_email: email,
        p_message: message,
        p_interest: interest,
        p_market: market,
        p_honeypot: null,
        p_ts: ts,
        p_nonce: nonce,
        p_signature: signature,
        p_client_fp: client_fp,
      },
      fetchImpl,
    });
    if (result?.ok) return json({ ok: true });
    if (result?.error === 'rate_limited') return json({ error: 'Too many inquiries. Please try again later.' }, 429);
    if (result?.error === 'validation') return json({ error: result.message || 'Please check your inquiry details.' }, 400);
    if (result?.error === 'server_misconfigured') return json({ error: 'Inquiry service is not configured.' }, 503);
    if (['unauthorized', 'expired', 'replay'].includes(result?.error)) return json({ error: 'Unable to submit inquiry right now.' }, 403);
    return json({ error: result?.message || result?.error || 'Unable to submit inquiry.' }, 400);
  } catch {
    return json({ error: 'Unable to submit inquiry right now.' }, 502);
  }
};

const htmlResponse = (body, { admin = false, status = 200 } = {}) =>
  new Response(body, {
    status,
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': 'no-store',
      ...SECURITY_HEADERS,
      ...(admin || status === 404 ? { 'x-robots-tag': 'noindex, nofollow' } : {}),
    },
  });

const authDeniedHtml = (css, title, message, showChatGpt) =>
  `<!doctype html><html lang="en"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Dkasu Admin</title><meta name="robots" content="noindex,nofollow"><style>${css}</style><main class="auth-page"><div class="auth-card"><a href="/" class="wordmark">D<span>·</span>kasu</a><p class="kicker">ADMIN WORKSPACE</p><h1>${title}</h1><p>${message}</p>${
    showChatGpt
      ? `<a class="primary-btn" href="/signin-with-chatgpt?return_to=%2Fadmin" target="_top">Sign in with ChatGPT →</a>`
      : ''
  }<a class="text-link" href="/">Return to website</a></div></main>`;

/**
 * @param {Request} request
 * @param {Record<string, string>} [env]
 * @param {{ fetchImpl?: typeof fetch }} [options]
 */
export async function handleCompanyRequest(request, envInput = process.env, options = {}) {
  const env = getEnv(envInput);
  const fetchImpl = options.fetchImpl || fetch;
  const url = new URL(request.url);
  const path = normalizePathname(url.pathname);

  const redirectTarget = PERMANENT_REDIRECTS[path] || PERMANENT_REDIRECTS[url.pathname];
  if (redirectTarget && isReadMethod(request.method)) {
    return new Response(null, {
      status: 301,
      headers: {
        location: redirectTarget,
        'cache-control': 'public, max-age=86400',
        ...SECURITY_HEADERS,
      },
    });
  }

  if (path === '/robots.txt' && isReadMethod(request.method)) {
    return textResponse(robotsTxt(), 'text/plain; charset=utf-8');
  }
  if (path === '/sitemap.xml' && isReadMethod(request.method)) {
    return textResponse(sitemapXml(), 'application/xml; charset=utf-8');
  }

  if (isReadMethod(request.method)) {
    const asset = servePublicAsset(path);
    if (asset) {
      if (request.method === 'HEAD') {
        return new Response(null, { status: asset.status, headers: asset.headers });
      }
      return asset;
    }
  }

  if (isPublicHtmlPath(path) && isReadMethod(request.method)) {
    // SSR uses approved corporate defaults so crawlers see content without JS and
    // without a Supabase round-trip. Client public.js hydrates from /api/public.
    const page = htmlPage('public', { pathname: path, site: defaults });
    if (request.method === 'HEAD') {
      return new Response(null, {
        status: 200,
        headers: {
          'content-type': 'text/html; charset=utf-8',
          'cache-control': 'no-store',
          ...SECURITY_HEADERS,
        },
      });
    }
    return htmlResponse(page);
  }

  if (
    path.startsWith('/services/') ||
    (!path.startsWith('/api') && !path.startsWith('/admin') && isReadMethod(request.method))
  ) {
    // Unknown public paths: HTML 404 (do not leak API JSON to browsers / crawlers).
    if (!path.startsWith('/api')) {
      if (request.method === 'HEAD') {
        return new Response(null, {
          status: 404,
          headers: {
            'content-type': 'text/html; charset=utf-8',
            'cache-control': 'no-store',
            'x-robots-tag': 'noindex, nofollow',
            ...SECURITY_HEADERS,
          },
        });
      }
      return htmlResponse(notFoundPage({ css: SITE_CSS, logoSrc: SITE_LOGO_LIGHT }), {
        admin: true,
        status: 404,
      });
    }
  }

  if (path === '/admin/pos-login' && request.method === 'POST') {
    const form = await request.formData();
    const token = String(form.get('access_token') || '');
    if (!(await posAdmin(token, env, fetchImpl))) {
      return new Response(
        'DkasuPOS administrator access could not be verified. Return to DkasuPOS and try again.',
        {
          status: 403,
          headers: {
            'content-type': 'text/plain; charset=utf-8',
            'cache-control': 'no-store',
            'x-robots-tag': 'noindex, nofollow',
            ...SECURITY_HEADERS,
          },
        },
      );
    }
    const secure = url.protocol === 'https:' || request.headers.get('x-forwarded-proto') === 'https';
    const cookie = `${POS_COOKIE}=${encodeURIComponent(token)}; HttpOnly; ${
      secure ? 'Secure; ' : ''
    }SameSite=Lax; Path=/; Max-Age=3600`;
    return new Response(null, {
      status: 303,
      headers: {
        location: '/admin',
        'set-cookie': cookie,
        'cache-control': 'no-store',
        'x-robots-tag': 'noindex, nofollow',
        ...SECURITY_HEADERS,
      },
    });
  }

  if (path === '/admin') {
    const allowed = await pageAdmin(request, env, fetchImpl);
    const hasPos = await posAdmin(posToken(request), env, fetchImpl);
    const oaiEmail = request.headers.get('oai-authenticated-user-email');
    if (!allowed) {
      return htmlResponse(
        authDeniedHtml(
          SITE_CSS,
          oaiEmail ? 'Access restricted' : 'Sign in to manage Dkasu',
          oaiEmail
            ? 'This account is not configured as the Dkasu administrator.'
            : 'Open this dashboard from the DkasuPOS admin menu, or sign in with the Dkasu administrator ChatGPT account.',
          !oaiEmail,
        ),
        { admin: true },
      );
    }
    if (chatGptAdmin(request, env) && !hasPos) {
      return htmlResponse(
        authDeniedHtml(
          SITE_CSS,
          'POS administrator session required',
          'Company data now uses the DkasuPOS Supabase company schema. Open this dashboard from the DkasuPOS admin menu while signed in as Super Admin or Operations Admin.',
          false,
        ),
        { admin: true },
      );
    }
    return htmlResponse(htmlPage('admin'), { admin: true });
  }

  // Public readiness probe — boolean flags only, never secret values.
  if (path === '/api/health' && request.method === 'GET') {
    return json({
      ok: supabaseReady(env) && hmacReady(env),
      runtime: 'vercel',
      backend: 'supabase',
      supabaseConfigured: supabaseReady(env),
      hmacConfigured: hmacReady(env),
      d1UsedForBusiness: false,
      rateLimitMode: 'database',
    });
  }

  if (!supabaseReady(env)) {
    return json(
      {
        error: 'Supabase is not configured for this Site.',
        code: 'supabase_not_configured',
        hint: 'Set POS_SUPABASE_URL and POS_SUPABASE_ANON_KEY on the Vercel project (Production and Preview), then redeploy.',
      },
      500,
    );
  }

  try {
    if (path === '/api/public' && request.method === 'GET') return json(await publicBootstrap(env, fetchImpl));
    if (path === '/api/inquiries' && request.method === 'POST') {
      let body = {};
      try {
        body = await request.json();
      } catch {
        return json({ error: 'Invalid JSON body' }, 400);
      }
      return createInquiry(request, env, body || {}, fetchImpl);
    }
    if (path.startsWith('/api/admin/')) {
      const token = posToken(request);
      if (!(await apiAdmin(request, env, fetchImpl))) {
        return deny('Open this dashboard from DkasuPOS as Super Admin or Operations Admin.');
      }
      if (request.method !== 'GET') {
        const origin = request.headers.get('origin');
        if (origin && origin !== url.origin) return deny();
      }
      if (path === '/api/admin/status' && request.method === 'GET') {
        return json({
          ok: true,
          backend: 'supabase',
          runtime: 'vercel',
          supabaseConfigured: supabaseReady(env),
          hmacConfigured: hmacReady(env),
          d1Bound: false,
          d1UsedForBusiness: false,
          rateLimitMode: 'database',
          adminRoleGate: ['super_admin', 'operations_admin'],
        });
      }
      if (path === '/api/admin/data' && request.method === 'GET') return json(await adminBootstrap(env, token, fetchImpl));
      if (path === '/api/admin/content' && request.method === 'POST') {
        const body = await request.json();
        const next = { ...defaults, ...body };
        next.services = services.map((s) => {
          const edit =
            (Array.isArray(body.services) ? body.services : []).find(
              (x) => resolveServiceId(x.id) === s.id || x.id === s.id,
            ) || {};
          return {
            id: s.id,
            slug: s.slug,
            title: String(edit.title || s.title).slice(0, 120),
            summary: String(edit.summary || s.summary).slice(0, 500),
            websiteUrl: validUrl(edit.websiteUrl) ? String(edit.websiteUrl || '').slice(0, 500) : s.websiteUrl || '',
          };
        });
        next.sections = Array.isArray(body.sections)
          ? body.sections.slice(0, 12).map((x) => ({
              id: String(x.id || randomUUID()),
              title: String(x.title || '').slice(0, 120),
              text: String(x.text || '').slice(0, 1000),
            }))
          : [];
        for (const key of siteFieldKeys) next[key] = String(body[key] ?? defaults[key]).slice(0, key === 'founderBio' ? 5000 : 2000);
        next.linksVersion = 2;
        if (!validUrl(next.heroImage)) next.heroImage = '';
        if (!isWhatsAppShortLink(next.contactWhatsAppLink)) next.contactWhatsAppLink = '';
        {
          const rawDigits = String(next.contactWhatsApp || '').replace(/\D/g, '');
          if (rawDigits.length < 10 || rawDigits.length > 15) next.contactWhatsApp = defaults.contactWhatsApp;
        }
        const result = await rpc(env, { name: 'company_admin_upsert_site_content', args: { p_value: next }, token, fetchImpl });
        if (!result?.ok) return json({ error: result?.error || 'Could not save content' }, 400);
        return json({ ok: true });
      }
      if (path === '/api/admin/items' && request.method === 'POST') {
        const body = await request.json();
        const payload = {
          id: body.id || undefined,
          service: String(body.service || ''),
          name: String(body.name || ''),
          category: String(body.category || ''),
          condition: String(body.condition || ''),
          summary: String(body.summary || ''),
          imageUrl: String(body.imageUrl || ''),
          websiteUrl: String(body.websiteUrl || ''),
          status: String(body.status || 'Available'),
          featured: !!body.featured,
          published: !!body.published,
          priceAmount: body.priceAmount ?? '',
          priceCurrency: body.priceCurrency ?? '',
          stockQty: body.stockQty ?? '',
          specs: body.specs && typeof body.specs === 'object' ? body.specs : {},
          sku: body.sku || '',
          warrantyInfo: body.warrantyInfo || '',
          serialNumber: body.serialNumber || '',
        };
        if (!payload.name || !payload.service) return json({ error: 'Name and service required' }, 400);
        if (!validUrl(payload.websiteUrl) || !validUrl(payload.imageUrl)) return json({ error: 'Links must start with https://' }, 400);
        const result = await rpc(env, { name: 'company_admin_upsert_catalog_item', args: { p_item: payload }, token, fetchImpl });
        if (!result?.ok) return json({ error: result?.error || 'Could not save item' }, 400);
        return json({ ok: true, id: result.id });
      }
      if (path === '/api/admin/items' && request.method === 'DELETE') {
        const id = url.searchParams.get('id');
        if (!id) return json({ error: 'ID required' }, 400);
        const result = await rpc(env, { name: 'company_admin_delete_catalog_item', args: { p_id: id }, token, fetchImpl });
        if (!result?.ok) return json({ error: result?.error || 'Could not delete item' }, 400);
        return json({ ok: true });
      }
      if (path === '/api/admin/inquiries' && request.method === 'POST') {
        const b = await request.json();
        const result = await rpc(env, {
          name: 'company_admin_update_inquiry',
          args: { p_patch: { id: b.id, status: b.status, owner: b.owner, followUp: b.followUp } },
          token,
          fetchImpl,
        });
        if (!result?.ok) return json({ error: result?.error || 'Could not update inquiry' }, 400);
        return json({ ok: true });
      }
      if (path === '/api/admin/records' && request.method === 'POST') {
        const b = await request.json();
        const payload = {
          id: b.id || undefined,
          service: b.service,
          kind: b.kind,
          title: b.title,
          status: b.status,
          owner: b.owner,
          market: b.market,
          notes: b.notes,
          pricing: b.pricing,
          technicalLink: b.technicalLink,
          customerFollowUp: b.customerFollowUp,
          readiness: b.readiness,
          nextAction: b.nextAction,
          dueDate: b.dueDate,
        };
        if (!payload.service || !payload.kind || !payload.title) return json({ error: 'Service, type and title required' }, 400);
        const result = await rpc(env, { name: 'company_admin_upsert_work_record', args: { p_record: payload }, token, fetchImpl });
        if (!result?.ok) return json({ error: result?.error || 'Could not save record' }, 400);
        return json({ ok: true, id: result.id });
      }
      if (path === '/api/admin/records' && request.method === 'DELETE') {
        const id = url.searchParams.get('id');
        if (!id) return json({ error: 'ID required' }, 400);
        const result = await rpc(env, { name: 'company_admin_delete_work_record', args: { p_id: id }, token, fetchImpl });
        if (!result?.ok) return json({ error: result?.error || 'Could not delete record' }, 400);
        return json({ ok: true });
      }
      if (path === '/api/admin/profiles' && request.method === 'POST') {
        const b = await request.json();
        const payload = {
          service: b.service,
          status: b.status,
          owner: b.owner,
          notes: b.notes,
          pricing: b.pricing,
          technicalLink: b.technicalLink,
          customerFollowUp: b.customerFollowUp,
          readiness: b.readiness,
        };
        if (!payload.service) return json({ error: 'Service required' }, 400);
        const result = await rpc(env, { name: 'company_admin_upsert_service_profile', args: { p_profile: payload }, token, fetchImpl });
        if (!result?.ok) return json({ error: result?.error || 'Could not save profile' }, 400);
        return json({ ok: true });
      }
      return json({ error: 'Not found' }, 404);
    }
    return json({ error: 'Not found' }, 404);
  } catch (error) {
    const status = error.status && error.status >= 400 && error.status < 600 ? error.status : 500;
    return json({ error: String(error.message || error) }, status === 401 || status === 403 ? 403 : status);
  }
}

export const __test = {
  sha256Hex,
  hmacHex,
  mergeSite,
  supabaseReady,
  hmacReady,
  services,
  publicServiceIds,
  POS_COOKIE,
  isPublicHtmlPath,
  resolvePageMeta,
  isWhatsAppShortLink,
  normalizeWhatsAppDigits,
  WHATSAPP_DEFAULT_DIGITS,
  PERMANENT_REDIRECTS,
  defaults,
  CORPORATE,
};
