/**
 * Authoritative public route + SEO registry for www.dkasu.com.
 * Single source for server HTML, sitemap, navigation and structured data.
 */
import { CORPORATE, SITE_ORIGIN } from './facts.mjs';
import { DIVISIONS, divisionBySlug, primaryDivisions } from './divisions.mjs';

/** @typedef {'home'|'about'|'services'|'service'|'product'|'founder'|'insights'|'contact'|'legal'|'products'} PageType */

/**
 * @typedef {{
 *  path: string,
 *  pageType: PageType,
 *  title: string,
 *  description: string,
 *  canonicalPath: string,
 *  ogTitle?: string,
 *  ogDescription?: string,
 *  ogImagePath?: string,
 *  indexable: boolean,
 *  published: boolean,
 *  breadcrumbs: { name: string, path: string }[],
 *  divisionSlug?: string | null,
 *  schemaTypes: string[],
 *  h1: string,
 * }} RouteEntry
 */

/** @type {RouteEntry[]} */
export const ROUTE_REGISTRY = [
  {
    path: '/',
    pageType: 'home',
    title: 'DKASU | Technology, Commerce & Business Solutions',
    description:
      'DKASU, operated by WAKA Marketplace Limited, provides computers, POS systems, software development, CCTV, travel consultancy and export logistics.',
    canonicalPath: '/',
    indexable: true,
    published: true,
    breadcrumbs: [{ name: 'Home', path: '/' }],
    divisionSlug: null,
    schemaTypes: ['WebSite', 'Organization', 'WebPage', 'ItemList'],
    h1: CORPORATE.slogan.replace(/\.$/, ''),
  },
  {
    path: '/about',
    pageType: 'about',
    title: 'About DKASU | WAKA Marketplace Limited',
    description:
      'Learn about DKASU, a diversified technology, commerce and business services brand operated by WAKA Marketplace Limited in Uganda.',
    canonicalPath: '/about',
    indexable: true,
    published: true,
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'About', path: '/about' },
    ],
    divisionSlug: null,
    schemaTypes: ['AboutPage', 'Organization'],
    h1: 'About DKASU',
  },
  {
    path: '/services',
    pageType: 'services',
    title: 'DKASU Business Divisions | Technology, Commerce & Services',
    description:
      'Explore DKASU business divisions: Computer Arena, POS, Digital, Vision, Consultants and Logistics — technology, commerce and business services from Uganda.',
    canonicalPath: '/services',
    indexable: true,
    published: true,
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Services', path: '/services' },
    ],
    divisionSlug: null,
    schemaTypes: ['CollectionPage', 'ItemList'],
    h1: 'DKASU business divisions',
  },
  {
    path: '/products',
    pageType: 'products',
    title: 'Products & Catalog | DKASU',
    description:
      'Browse DKASU products and offerings across computers, POS software, loyalty tools, CCTV, digital services, travel consultancy and export logistics.',
    canonicalPath: '/products',
    indexable: true,
    published: true,
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Products', path: '/products' },
    ],
    divisionSlug: null,
    schemaTypes: ['CollectionPage'],
    h1: 'Explore DKASU products and services',
  },
  {
    path: '/founder',
    pageType: 'founder',
    title: 'Kasule Denis — Founder & CEO of DKASU',
    description:
      'Meet Kasule Denis — serial entrepreneur, Founder & CEO of DKASU and full-stack software engineer leading DKASU’s technology, commerce and business services brand.',
    canonicalPath: '/founder',
    indexable: true,
    published: true,
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Founder', path: '/founder' },
    ],
    divisionSlug: null,
    schemaTypes: ['ProfilePage', 'Person'],
    h1: 'Kasule Denis',
  },
  {
    path: '/insights',
    pageType: 'insights',
    title: 'DKASU Insights | News & Guidance',
    description:
      'Corporate news and educational content from DKASU on technology, commerce and business services.',
    canonicalPath: '/insights',
    indexable: false,
    published: true,
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Insights', path: '/insights' },
    ],
    divisionSlug: null,
    schemaTypes: ['CollectionPage'],
    h1: 'DKASU Insights',
  },
  {
    path: '/contact',
    pageType: 'contact',
    title: 'Contact DKASU | Uganda & International Enquiries',
    description:
      'Contact DKASU in Kampala, Uganda or via our Italy international contact — WhatsApp, email or enquiry form for corporate and division enquiries.',
    canonicalPath: '/contact',
    indexable: true,
    published: true,
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Contact', path: '/contact' },
    ],
    divisionSlug: null,
    schemaTypes: ['ContactPage', 'Organization'],
    h1: 'Contact DKASU',
  },
  {
    path: '/privacy',
    pageType: 'legal',
    title: 'Privacy Information | DKASU',
    description:
      'How the DKASU corporate website handles enquiry data, cookies and public content — pending legal review before final publication.',
    canonicalPath: '/privacy',
    indexable: false,
    published: true,
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Privacy', path: '/privacy' },
    ],
    divisionSlug: null,
    schemaTypes: ['WebPage'],
    h1: 'Privacy information',
  },
  {
    path: '/terms',
    pageType: 'legal',
    title: 'Website Terms | DKASU',
    description:
      'Terms of use for the DKASU corporate website operated by WAKA Marketplace Limited — pending legal review before final publication.',
    canonicalPath: '/terms',
    indexable: false,
    published: true,
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Terms', path: '/terms' },
    ],
    divisionSlug: null,
    schemaTypes: ['WebPage'],
    h1: 'Website terms',
  },
];

for (const d of DIVISIONS) {
  const isPrimary = d.kind === 'primary';
  ROUTE_REGISTRY.push({
    path: `/services/${d.slug}`,
    pageType: d.kind === 'product' ? 'product' : 'service',
    title: d.seoTitle,
    description: d.seoDescription,
    canonicalPath: `/services/${d.slug}`,
    indexable: d.status === 'operational',
    published: d.status === 'operational',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Services', path: '/services' },
      { name: d.displayName, path: `/services/${d.slug}` },
    ],
    divisionSlug: d.slug,
    schemaTypes: isPrimary ? ['Service', 'WebPage'] : ['SoftwareApplication', 'WebPage'],
    h1: d.displayName,
  });
}

/** Permanent redirects: legacy path → canonical path */
export const PERMANENT_REDIRECTS = Object.freeze({
  '/services/logistic': '/services/logistics',
});

export function normalizePathname(pathname = '/') {
  const clean = String(pathname || '/').split('?')[0].split('#')[0];
  if (!clean || clean === '/') return '/';
  return clean.replace(/\/+$/, '') || '/';
}

export function resolveRoute(pathname) {
  const path = normalizePathname(pathname);
  return ROUTE_REGISTRY.find((r) => r.path === path) || null;
}

export function isIndexablePublicPath(pathname) {
  const route = resolveRoute(pathname);
  return !!(route && route.published && route.indexable);
}

export function isServablePublicPath(pathname) {
  const route = resolveRoute(pathname);
  return !!(route && route.published);
}

export function sitemapPaths() {
  return ROUTE_REGISTRY.filter((r) => r.published && r.indexable).map((r) => r.canonicalPath);
}

export function absoluteUrl(pathname = '/') {
  if (!pathname || pathname === '/') return `${SITE_ORIGIN}/`;
  const path = pathname.startsWith('/') ? pathname : `/${pathname}`;
  return `${SITE_ORIGIN}${path}`;
}

export function navLinks() {
  return [
    { href: '/services', label: 'Divisions' },
    { href: '/services/pos', label: 'DKASU POS' },
    { href: '/services/computer-arena', label: 'Computers' },
    { href: '/products', label: 'Products' },
    { href: '/about', label: 'About' },
    { href: '/founder', label: 'Founder' },
    { href: '/contact', label: 'Contact' },
  ];
}

export function primaryDivisionRoutes() {
  return primaryDivisions().map((d) => ({
    ...d,
    path: `/services/${d.slug}`,
    route: resolveRoute(`/services/${d.slug}`),
  }));
}

export function clientPageSeoMap() {
  /** Compact map embedded into public.js for document.title sync */
  const map = {};
  for (const r of ROUTE_REGISTRY) {
    map[r.path] = { title: r.title, description: r.description };
  }
  return map;
}

export { SITE_ORIGIN, CORPORATE, divisionBySlug };
