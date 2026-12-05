/**
 * DKASU corporate SEO — metadata, JSON-LD, sitemap, robots.
 * Consumes the authoritative route registry and corporate fact sheet.
 */
import { CORPORATE, SITE_ORIGIN } from '../lib/corporate/facts.mjs';
import { DIVISIONS, primaryDivisions } from '../lib/corporate/divisions.mjs';
import {
  resolveRoute,
  sitemapPaths,
  absoluteUrl,
  ROUTE_REGISTRY,
  normalizePathname,
} from '../lib/corporate/routes.mjs';

export { SITE_ORIGIN, absoluteUrl };

export const BRAND = {
  name: CORPORATE.brandName,
  legalName: CORPORATE.legalName,
  url: CORPORATE.url,
  foundingDate: CORPORATE.established,
  founderName: CORPORATE.founder.primaryName,
  founderAlternateName: CORPORATE.founder.alternateName,
  founderJobTitle: CORPORATE.founder.jobTitleShort,
  founderSameAs: [...CORPORATE.founder.sameAs],
  logoPath: CORPORATE.logoPath,
  ogImagePath: CORPORATE.ogImagePath,
  ogImageStatus: CORPORATE.ogImageStatus,
  email: CORPORATE.emailCorporate,
  phone: CORPORATE.phoneUganda,
  uganda: {
    streetAddress: CORPORATE.uganda.streetAddress,
    addressLocality: CORPORATE.uganda.addressLocality,
    addressCountry: CORPORATE.uganda.addressCountry,
    postalCode: CORPORATE.uganda.postOfficeBoxNumber,
    postOfficeBoxNumber: CORPORATE.uganda.postOfficeBoxNumber,
    formatted: CORPORATE.uganda.physical,
    postalFormatted: CORPORATE.uganda.postal,
  },
  italy: {
    streetAddress: CORPORATE.italy.streetAddress,
    addressLocality: CORPORATE.italy.addressLocality,
    addressRegion: CORPORATE.italy.addressRegion,
    postalCode: CORPORATE.italy.postalCode,
    addressCountry: CORPORATE.italy.addressCountry,
    formatted: CORPORATE.italy.physical,
    note: CORPORATE.italy.note,
  },
};

export const POS_PRODUCT_URL = 'https://pos.dkasu.com';
export const COMPUTER_PRODUCT_URL = 'https://computer.dkasu.com';
export const VISION_PRODUCT_URL = 'https://vision.dkasu.com';
export const LOYALTY_PRODUCT_URL = 'https://loyalty.dkasu.com';

/** @deprecated Prefer resolveRoute — kept for tests / callers */
export const PUBLIC_PAGES = ROUTE_REGISTRY.filter((r) => !r.divisionSlug).map((r) => ({
  path: r.path,
  title: r.title,
  description: r.description,
  breadcrumbs: r.breadcrumbs,
}));

export function resolvePageMeta(pathname) {
  const route = resolveRoute(pathname);
  if (!route || !route.published) return null;
  return {
    path: route.path,
    title: route.title,
    description: route.description,
    breadcrumbs: route.breadcrumbs,
    indexable: route.indexable,
    pageType: route.pageType,
    divisionSlug: route.divisionSlug,
    h1: route.h1,
    schemaTypes: route.schemaTypes,
  };
}

function entityIds() {
  return {
    org: `${SITE_ORIGIN}/#organization`,
    brand: `${SITE_ORIGIN}/#brand`,
    founder: `${SITE_ORIGIN}/#person-kasule-denis`,
    website: `${SITE_ORIGIN}/#website`,
    uganda: `${SITE_ORIGIN}/#location-uganda`,
    italy: `${SITE_ORIGIN}/#location-italy`,
  };
}

export function organizationGraph() {
  const logoUrl = absoluteUrl(BRAND.logoPath);
  const ids = entityIds();

  const divisionNodes = primaryDivisions().map((d) => ({
    '@type': 'Service',
    '@id': `${SITE_ORIGIN}/services/${d.slug}#service`,
    name: d.displayName,
    description: d.summary,
    url: absoluteUrl(`/services/${d.slug}`),
    provider: { '@id': ids.org },
    brand: { '@id': ids.brand },
    ...(d.websiteUrl ? { sameAs: [d.websiteUrl] } : {}),
  }));

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': ids.org,
        name: BRAND.legalName,
        legalName: BRAND.legalName,
        url: BRAND.url,
        foundingDate: BRAND.foundingDate,
        email: BRAND.email,
        telephone: BRAND.phone,
        logo: { '@type': 'ImageObject', url: logoUrl },
        image: logoUrl,
        founder: { '@id': ids.founder },
        brand: { '@id': ids.brand },
        address: {
          '@type': 'PostalAddress',
          streetAddress: BRAND.uganda.streetAddress,
          addressLocality: BRAND.uganda.addressLocality,
          addressCountry: BRAND.uganda.addressCountry,
          postOfficeBoxNumber: BRAND.uganda.postOfficeBoxNumber,
        },
        location: [{ '@id': ids.uganda }, { '@id': ids.italy }],
      },
      {
        '@type': 'Brand',
        '@id': ids.brand,
        name: BRAND.name,
        url: BRAND.url,
        slogan: CORPORATE.slogan,
        description: CORPORATE.positioning,
        logo: logoUrl,
        parentOrganization: { '@id': ids.org },
      },
      {
        '@type': 'Person',
        '@id': ids.founder,
        name: BRAND.founderName,
        alternateName: BRAND.founderAlternateName,
        jobTitle: BRAND.founderJobTitle,
        url: CORPORATE.founder.url,
        worksFor: { '@id': ids.org },
        affiliation: { '@id': ids.brand },
        sameAs: BRAND.founderSameAs,
      },
      {
        '@type': 'Place',
        '@id': ids.uganda,
        name: 'DKASU Uganda',
        address: {
          '@type': 'PostalAddress',
          streetAddress: BRAND.uganda.streetAddress,
          addressLocality: BRAND.uganda.addressLocality,
          addressCountry: BRAND.uganda.addressCountry,
          postOfficeBoxNumber: BRAND.uganda.postOfficeBoxNumber,
        },
      },
      {
        '@type': 'Place',
        '@id': ids.italy,
        name: 'DKASU Italy international contact location',
        description: CORPORATE.italy.note,
        address: {
          '@type': 'PostalAddress',
          streetAddress: BRAND.italy.streetAddress,
          addressLocality: BRAND.italy.addressLocality,
          addressRegion: BRAND.italy.addressRegion,
          postalCode: BRAND.italy.postalCode,
          addressCountry: BRAND.italy.addressCountry,
        },
      },
      {
        '@type': 'WebSite',
        '@id': ids.website,
        name: BRAND.name,
        url: SITE_ORIGIN,
        publisher: { '@id': ids.org },
        inLanguage: 'en',
      },
      softwareApplicationNode(),
      computerStoreNode(),
      loyaltySoftwareNode(),
      ...divisionNodes,
    ],
  };
}

export function softwareApplicationNode() {
  return {
    '@type': 'SoftwareApplication',
    '@id': `${POS_PRODUCT_URL}/#software`,
    name: 'DKASU POS',
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web, Android',
    url: POS_PRODUCT_URL,
    description:
      'DKASU POS provides point-of-sale and business management software for retail and restaurants, including inventory, sales, reporting and loyalty tools within the POS portfolio.',
    provider: { '@id': `${SITE_ORIGIN}/#organization` },
    author: { '@id': `${SITE_ORIGIN}/#person-kasule-denis` },
    isPartOf: { '@id': `${SITE_ORIGIN}/#website` },
  };
}

export function loyaltySoftwareNode() {
  return {
    '@type': 'SoftwareApplication',
    '@id': `${LOYALTY_PRODUCT_URL}/#software`,
    name: 'DKASU Loyalty',
    applicationCategory: 'BusinessApplication',
    url: LOYALTY_PRODUCT_URL,
    description:
      'DKASU Loyalty is a customer engagement software product within the DKASU POS portfolio.',
    provider: { '@id': `${SITE_ORIGIN}/#organization` },
    isRelatedTo: { '@id': `${POS_PRODUCT_URL}/#software` },
  };
}

export function computerStoreNode() {
  return {
    '@type': 'ComputerStore',
    '@id': `${COMPUTER_PRODUCT_URL}/#store`,
    name: 'DKASU Computer Arena',
    url: COMPUTER_PRODUCT_URL,
    parentOrganization: { '@id': `${SITE_ORIGIN}/#organization` },
    address: {
      '@type': 'PostalAddress',
      streetAddress: BRAND.uganda.streetAddress,
      addressLocality: BRAND.uganda.addressLocality,
      addressCountry: BRAND.uganda.addressCountry,
    },
    areaServed: { '@type': 'Country', name: 'Uganda' },
  };
}

export function pageJsonLd(meta) {
  if (!meta) return null;
  const ids = entityIds();
  const pageUrl = absoluteUrl(meta.path === '/' ? '/' : meta.path);
  const pageId = `${pageUrl}#webpage`;

  const typeMap = {
    home: 'WebPage',
    about: 'AboutPage',
    founder: 'ProfilePage',
    contact: 'ContactPage',
    services: 'CollectionPage',
    products: 'CollectionPage',
    insights: 'CollectionPage',
    legal: 'WebPage',
    service: 'WebPage',
    product: 'WebPage',
  };

  const node = {
    '@context': 'https://schema.org',
    '@type': typeMap[meta.pageType] || 'WebPage',
    '@id': pageId,
    url: pageUrl,
    name: meta.title,
    description: meta.description,
    isPartOf: { '@id': ids.website },
    about: { '@id': ids.brand },
    publisher: { '@id': ids.org },
  };

  if (meta.pageType === 'founder') {
    node.mainEntity = { '@id': ids.founder };
  }

  if (meta.divisionSlug) {
    const d = DIVISIONS.find((x) => x.slug === meta.divisionSlug);
    if (d) {
      node.mainEntity = {
        '@type': d.kind === 'product' ? 'SoftwareApplication' : 'Service',
        '@id': `${SITE_ORIGIN}/services/${d.slug}#service`,
        name: d.displayName,
        description: d.summary,
        provider: { '@id': ids.org },
      };
    }
  }

  if (meta.pageType === 'home' || meta.pageType === 'services') {
    node.mainEntity = {
      '@type': 'ItemList',
      itemListElement: primaryDivisions().map((d, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: d.displayName,
        url: absoluteUrl(`/services/${d.slug}`),
      })),
    };
  }

  return node;
}

export function breadcrumbJsonLd(meta) {
  if (!meta?.breadcrumbs?.length) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: meta.breadcrumbs.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: crumb.path.includes('#')
        ? `${SITE_ORIGIN}${crumb.path.startsWith('/') ? '' : '/'}${crumb.path}`
        : absoluteUrl(crumb.path),
    })),
  };
}

function escAttr(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;');
}

/**
 * Build <head> SEO tags for public HTML shells.
 * @param {{ pathname: string, isAdmin?: boolean }} opts
 */
export function buildSeoHead({ pathname, isAdmin = false } = {}) {
  if (isAdmin) {
    return '<meta name="robots" content="noindex,nofollow"><title>DKASU Admin</title>';
  }

  const meta = resolvePageMeta(pathname);
  if (!meta) {
    return '<meta name="robots" content="noindex,nofollow">';
  }

  const canonical = absoluteUrl(meta.path === '/' ? '/' : meta.path);
  const ogImage = absoluteUrl(BRAND.ogImagePath);
  const logoUrl = absoluteUrl(BRAND.logoPath);
  const robots = meta.indexable
    ? 'index,follow,max-image-preview:large'
    : 'noindex,follow';
  const graph = organizationGraph();
  const pageLd = pageJsonLd(meta);
  const crumbs = breadcrumbJsonLd(meta);
  const jsonBlocks = [graph, pageLd, crumbs].filter(Boolean);
  const ogTitle = meta.title;
  const ogDescription = meta.description;

  const tags = [
    `<title>${escAttr(meta.title)}</title>`,
    `<meta name="description" content="${escAttr(meta.description)}">`,
    `<link rel="canonical" href="${escAttr(canonical)}">`,
    `<meta name="robots" content="${robots}">`,
    `<meta property="og:type" content="${meta.pageType === 'founder' ? 'profile' : 'website'}">`,
    `<meta property="og:site_name" content="${escAttr(BRAND.name)}">`,
    `<meta property="og:locale" content="en_UG">`,
    `<meta property="og:url" content="${escAttr(canonical)}">`,
    `<meta property="og:title" content="${escAttr(ogTitle)}">`,
    `<meta property="og:description" content="${escAttr(ogDescription)}">`,
    `<meta property="og:image" content="${escAttr(ogImage)}">`,
    `<meta property="og:image:alt" content="${escAttr(`${BRAND.name} — ${CORPORATE.slogan}`)}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${escAttr(ogTitle)}">`,
    `<meta name="twitter:description" content="${escAttr(ogDescription)}">`,
    `<meta name="twitter:image" content="${escAttr(ogImage)}">`,
    `<link rel="icon" href="${escAttr(logoUrl)}" type="image/png">`,
    `<link rel="apple-touch-icon" href="${escAttr(absoluteUrl('/brand/dkasu-icon.png'))}">`,
    ...jsonBlocks.map(
      (block) =>
        `<script type="application/ld+json">${JSON.stringify(block).replace(/</g, '\\u003c')}</script>`,
    ),
  ];
  return tags.join('');
}

export function sitemapXml() {
  const paths = sitemapPaths();
  const urls = paths
    .map((path) => {
      const loc = absoluteUrl(path === '/' ? '/' : path);
      return `  <url>\n    <loc>${loc}</loc>\n  </url>`;
    })
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

export function robotsTxt() {
  return `User-agent: *
Allow: /
Allow: /brand/
Allow: /og-image.png
Disallow: /admin
Disallow: /admin/
Disallow: /api/
Disallow: /api

Sitemap: ${SITE_ORIGIN}/sitemap.xml
`;
}

export function notFoundPage({ css = '', logoSrc = '' } = {}) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Page not found | DKASU</title><meta name="description" content="The page you requested is not available on the DKASU website."><style>${css}</style></head><body><main class="auth-page"><div class="auth-card"><a href="/" class="brand-image-link" aria-label="DKASU home">${
    logoSrc ? `<img class="brand-logo" src="${logoSrc}" alt="DKASU">` : 'DKASU'
  }</a><p class="kicker">404</p><h1>Page not found</h1><p>This page is not part of the public DKASU website. Return home to explore our divisions and services.</p><a class="primary-btn" href="/">Back to DKASU</a></div></main></body></html>`;
}

export const __seoTest = {
  SERVICE_SEO: Object.fromEntries(
    DIVISIONS.map((d) => [d.slug, { title: d.seoTitle, description: d.seoDescription, name: d.displayName }]),
  ),
  PUBLIC_PAGES,
  ROUTE_REGISTRY,
  normalizePathname,
};
