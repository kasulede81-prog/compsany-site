/**
 * Default public site content derived from the approved corporate fact sheet.
 * Used by mergeSite, SSR fallbacks and admin bootstrap seeding.
 */
import { CORPORATE } from './facts.mjs';
import { serviceCatalog, publicServiceIds as publicIdsFn, DIVISIONS } from './divisions.mjs';

export const services = serviceCatalog();
export const publicServiceIds = publicIdsFn();

/** Map historic DB / CMS service ids onto current catalog ids. */
export const LEGACY_SERVICE_ID_MAP = Object.freeze({
  DkasuLogistic: 'Dkasu Logistics',
  'Dkasu Logistic': 'Dkasu Logistics',
  'Dkasu Global': 'Dkasu Consultants',
});

export const defaults = {
  heroKicker: 'DKASU TECHNOLOGY, COMMERCE & BUSINESS SERVICES',
  heroTitle: CORPORATE.slogan.replace(/\.$/, ''),
  heroText: CORPORATE.descriptionShort,
  heroImage: '',
  aboutTitle: 'Technology, commerce and global opportunities.',
  aboutText: CORPORATE.descriptionFull,
  contactTitle: 'How can DKASU help?',
  contactText:
    'Send a corporate enquiry or select a business division. Product-specific support channels remain available where published.',
  contactWhatsApp: CORPORATE.phoneUganda,
  contactWhatsAppLink: '',
  contactEmail: CORPORATE.emailCorporate,
  contactInternationalEmail: CORPORATE.emailInternational,
  contactItalyPhone: CORPORATE.italy.phone,
  contactItalyAddress: CORPORATE.italy.physical,
  contactAddress: CORPORATE.uganda.physical,
  contactPostal: CORPORATE.uganda.postal,
  contactHours: '',
  footerText: `${CORPORATE.brandName} is a diversified technology, commerce and business services brand operated by ${CORPORATE.legalName}.`,
  founderName: CORPORATE.founder.primaryName,
  founderAlternateName: CORPORATE.founder.alternateName,
  founderTitle: CORPORATE.founder.jobTitle,
  founderBio: CORPORATE.founder.biography,
  founderSameAs: [...CORPORATE.founder.sameAs],
  slogan: CORPORATE.slogan,
  legalName: CORPORATE.legalName,
  brandName: CORPORATE.brandName,
  linksVersion: 2,
  services: services.filter((s) => publicServiceIds.has(s.id)),
  sections: [],
};

/** Outdated CMS copy that must be replaced with approved defaults when still stored. */
export const legacyCopy = {
  heroKicker: 'CONNECTED BY PURPOSE',
  heroTitle: 'Technology, service and opportunity in motion.',
  heroText:
    'Dkasu brings computers and accessories, CCTV installation and business management software together under WAKA Marketplace Limited, serving Italy and Uganda.',
  aboutTitle: 'Built around the needs of real business.',
  aboutText:
    'Dkasu is a connected group of technology and service offerings under WAKA Marketplace Limited. Our work spans computers and accessories, CCTV installation, and business management software across Italy and Uganda.',
  contactTitle: 'Let’s talk about what you need.',
  contactText: 'Tell us what you are looking for and the Dkasu team can follow up.',
  footerText: 'Dkasu is part of WAKA Marketplace Limited.',
  contactAddress: 'Namasuba, Entebbe Road, Kampala, Uganda',
  contactPostal: 'P.O. Box 209034, Namasuba, Entebbe Road, Kampala, Uganda',
  contactEmail: 'support@waka.ug',
};

/** Second-wave legacy homepage copy from earlier POS-centric positioning. */
export const legacyCopyWave2 = {
  heroKicker: 'DKASU SOFTWARE & BUSINESS SOLUTIONS',
  heroTitle: 'Business software, computers and IT for Uganda.',
  heroText:
    'DKASU develops practical technology for shops and growing businesses — POS software, computers, website development and IT services — with a contact location in Rome, Italy.',
  aboutTitle: 'Technology for people and business.',
  aboutText:
    'DKASU is the commercial brand of Waka Marketplace Limited. We deliver business software and POS systems, computer hardware and IT services, website development, digital loyalty tools and related technology services across Uganda and Italy.',
  footerText: 'DKASU is the commercial brand of Waka Marketplace Limited.',
  contactEmail: 'support@waka.ug',
  contactAddress: 'Namasuba, Entebbe Road, Kampala, Uganda',
  contactPostal: 'P.O. Box 209034, Namasuba, Entebbe Road, Kampala, Uganda',
};

export const legacyServices = {
  'Dkasu Computer Arena': ['Technology for the way you work.', 'Explore computers and accessories through Dkasu Computer Arena.'],
  DkasuPOS: ['A point of sale experience for business.', 'DkasuPOS is part of our business management software offering.'],
  DkasuLoyalty: ['Make every customer connection count.', 'DkasuLoyalty is part of our business management software offering.'],
  DkasuVision: ['See what matters. Protect what matters.', 'CCTV installation services for customers in our markets.'],
  DkasuLogistic: ['The next route forward.', 'Future shipping and logistics operations are in planning.'],
  'Dkasu Logistics': ['Logistics that keeps business moving.', 'DkasuLogistic provides shipping and logistics services.'],
};

export const siteFieldKeys = [
  'heroKicker',
  'heroTitle',
  'heroText',
  'heroImage',
  'aboutTitle',
  'aboutText',
  'contactTitle',
  'contactText',
  'contactWhatsApp',
  'contactWhatsAppLink',
  'contactEmail',
  'contactInternationalEmail',
  'contactItalyPhone',
  'contactItalyAddress',
  'contactAddress',
  'contactPostal',
  'contactHours',
  'footerText',
  'founderName',
  'founderAlternateName',
  'founderTitle',
  'founderBio',
  'slogan',
  'legalName',
  'brandName',
];

export function resolveServiceId(id) {
  if (!id) return id;
  return LEGACY_SERVICE_ID_MAP[id] || id;
}

export function catalogById(id) {
  const resolved = resolveServiceId(id);
  return DIVISIONS.find((d) => d.id === resolved || d.displayName === resolved) || null;
}

export { DIVISIONS, CORPORATE };
