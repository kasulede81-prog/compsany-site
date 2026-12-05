/**
 * Authoritative DKASU corporate fact sheet.
 * Single source for pages, metadata, structured data and admin defaults.
 * Italy is an international contact location — not a separately incorporated branch.
 */

export const SITE_ORIGIN = 'https://www.dkasu.com';

export const CORPORATE = Object.freeze({
  brandName: 'DKASU',
  legalName: 'WAKA Marketplace Limited',
  legalNameDisplay: 'WAKA Marketplace Limited',
  established: '2025-12',
  establishedLabel: 'December 2025',
  countryOfOrigin: 'Uganda',
  slogan: 'Connecting Technology, Business and Global Opportunities.',
  positioning:
    'DKASU is a diversified technology, commerce and business services brand operated by WAKA Marketplace Limited, Uganda.',
  descriptionShort:
    'DKASU brings together technology, commerce and specialized business services to support individuals, businesses and organizations in Uganda and international markets.',
  descriptionFull:
    'DKASU is a diversified technology, commerce and business services brand operated by WAKA Marketplace Limited, based in Uganda. Through its specialized business divisions, DKASU provides computer equipment, point-of-sale systems, software development, security solutions, international travel consultancy and agricultural export logistics. The brand combines technology, innovation and practical business solutions to serve individuals, businesses and organizations in Uganda and international markets. DKASU continues to expand its portfolio, connecting African businesses and communities with digital solutions, commercial opportunities and global markets.',
  url: SITE_ORIGIN,
  emailCorporate: 'info@dkasu.com',
  emailInternational: 'intl@dkasu.com',
  /** Product-specific support may differ — do not auto-replace. */
  phoneUganda: '+256 765 146 177',
  phoneUgandaDigits: '256765146177',
  whatsappUrl: 'https://wa.me/256765146177',
  uganda: Object.freeze({
    physical: 'Conerston Plaza, Shop EF-78, Kampala, Uganda',
    streetAddress: 'Conerston Plaza, Shop EF-78',
    addressLocality: 'Kampala',
    addressCountry: 'UG',
    postal: 'P.O. Box 209034, Kampala, Uganda',
    postOfficeBoxNumber: '209034',
  }),
  italy: Object.freeze({
    physical: 'Via Bernardino Alimena 31B, 00173 Roma (RM), Italy',
    streetAddress: 'Via Bernardino Alimena 31B',
    addressLocality: 'Roma',
    addressRegion: 'RM',
    postalCode: '00173',
    addressCountry: 'IT',
    phone: '+39 353 207 6882',
    email: 'intl@dkasu.com',
    note: 'International contact location — not a separately incorporated company or legally registered branch.',
  }),
  founder: Object.freeze({
    primaryName: 'Kasule Denis',
    alternateName: 'Denis Kasule',
    jobTitle: 'Founder & CEO of DKASU | Technology Entrepreneur | Software Developer',
    jobTitleShort: 'Founder & CEO',
    url: `${SITE_ORIGIN}/founder`,
    biography:
      'Kasule Denis is a Ugandan entrepreneur, software developer and Founder & CEO of DKASU, a diversified technology, commerce and business services brand operated by WAKA Marketplace Limited. Through DKASU, he leads the development and expansion of specialized business divisions covering information technology, computer equipment, point-of-sale systems, software development, security solutions, international travel consultancy and agricultural export logistics. His vision is to build a globally connected African enterprise that combines technology, innovation and international commercial opportunities.',
    /** Verified profiles only — confirm ownership before expanding. */
    sameAs: Object.freeze(['https://www.linkedin.com/in/kasule-denis-6395b3373']),
    photoPath: null,
  }),
  logoPath: '/brand/dkasu-logo.png',
  iconPath: '/brand/dkasu-icon.png',
  ogImagePath: '/og-image.png',
  ogImageStatus: 'ready_1200x630',
});

export default CORPORATE;
