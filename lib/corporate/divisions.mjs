/**
 * DKASU business divisions + product portfolio entries.
 * Six primary operational divisions; Loyalty remains a POS portfolio product.
 */

export const DIVISION_KIND = Object.freeze({
  PRIMARY: 'primary',
  PRODUCT: 'product',
});

/** @typedef {{
 *  id: string,
 *  slug: string,
 *  displayName: string,
 *  eyebrow: string,
 *  title: string,
 *  summary: string,
 *  fullDescription: string,
 *  offerings: string[],
 *  icon: string,
 *  status: 'operational' | 'planning',
 *  kind: 'primary' | 'product',
 *  websiteUrl: string,
 *  websiteVerified: boolean | null,
 *  seoTitle: string,
 *  seoDescription: string,
 *  sortOrder: number,
 *  disclaimers?: string[],
 *  enquiryContext?: string,
 * }} Division */

/** @type {Division[]} */
export const DIVISIONS = [
  {
    id: 'Dkasu Computer Arena',
    slug: 'computer-arena',
    displayName: 'DKASU Computer Arena',
    eyebrow: 'COMPUTERS & ACCESSORIES',
    title: 'Computers, laptops and IT equipment for Uganda.',
    summary:
      'Brand-new, UK-used, Dubai-used and refurbished computers, accessories, peripherals and technical services for individuals and businesses.',
    fullDescription:
      'DKASU Computer Arena supplies brand-new computers and laptops, UK-used and Dubai-used computers, refurbished systems, desktops, accessories, peripherals and IT equipment. The division also supports computer repairs, technical services and retail or wholesale business equipment enquiries. Product listings describe condition accurately; availability should be confirmed with the team.',
    offerings: [
      'Brand-new computers and laptops',
      'UK-used and Dubai-used computers',
      'Refurbished computers and desktops',
      'Accessories, peripherals and IT equipment',
      'Repairs and technical services',
      'Business supply and wholesale enquiries',
    ],
    icon: 'monitor',
    status: 'operational',
    kind: DIVISION_KIND.PRIMARY,
    websiteUrl: 'https://computer.dkasu.com',
    websiteVerified: true,
    seoTitle: 'DKASU Computer Arena | Computers & Laptops Uganda',
    seoDescription:
      'Buy new, refurbished, UK-used and Dubai-used computers and accessories in Kampala through DKASU Computer Arena — computers, laptops and IT equipment for Uganda.',
    sortOrder: 1,
    enquiryContext: 'computer-arena',
  },
  {
    id: 'DkasuPOS',
    slug: 'pos',
    displayName: 'DKASU POS',
    eyebrow: 'POINT OF SALE & BUSINESS SOFTWARE',
    title: 'POS software and business management for growing shops.',
    summary:
      'Point-of-sale software and hardware support for retail and restaurants, with inventory, sales, reporting, offline-capable workflows where supported, setup and training.',
    fullDescription:
      'DKASU POS provides point-of-sale software, POS hardware guidance, retail and restaurant business management, inventory and sales management, business reporting, offline-capable solutions where supported by the product, installation, setup and training. DKASU Loyalty is a software product within the DKASU POS portfolio, not a separate primary division.',
    offerings: [
      'POS software for retail and restaurants',
      'POS hardware guidance',
      'Inventory and sales management',
      'Business reporting',
      'Offline-capable workflows where supported',
      'Installation, setup and training',
      'Customer loyalty solutions (DKASU Loyalty)',
    ],
    icon: 'panels',
    status: 'operational',
    kind: DIVISION_KIND.PRIMARY,
    websiteUrl: 'https://pos.dkasu.com',
    websiteVerified: true,
    seoTitle: 'DKASU POS | Point-of-Sale Software Uganda',
    seoDescription:
      'DKASU POS — point-of-sale and business management software for retail, restaurants and shops in Uganda, with inventory, reporting and loyalty tools.',
    sortOrder: 2,
    enquiryContext: 'pos',
  },
  {
    id: 'Dkasu Digital',
    slug: 'digital',
    displayName: 'DKASU Digital',
    eyebrow: 'SOFTWARE & DIGITAL SERVICES',
    title: 'Websites, apps and custom software development.',
    summary:
      'Professional website design and development, web and mobile applications, e-commerce and custom business software for organizations in Uganda and beyond.',
    fullDescription:
      'DKASU Digital delivers professional website design and development, web application development, mobile application development, custom software, e-commerce websites, business software solutions and digital transformation services. Project outcomes depend on agreed scope; completed client portfolios are published only when approved.',
    offerings: [
      'Website design and development',
      'Web and mobile application development',
      'Custom software development',
      'E-commerce websites',
      'Business software solutions',
      'Digital transformation services',
    ],
    icon: 'code',
    status: 'operational',
    kind: DIVISION_KIND.PRIMARY,
    websiteUrl: '',
    websiteVerified: null,
    seoTitle: 'DKASU Digital | Website & Software Development Uganda',
    seoDescription:
      'DKASU Digital — website design, software and mobile app development, e-commerce and custom business software services in Uganda.',
    sortOrder: 3,
    enquiryContext: 'digital',
  },
  {
    id: 'DkasuVision',
    slug: 'vision',
    displayName: 'DKASU Vision',
    eyebrow: 'CCTV & SECURITY',
    title: 'CCTV installation and video surveillance solutions.',
    summary:
      'CCTV camera installation, surveillance systems and equipment supply for homes and businesses in Uganda, with configuration and technical support where offered.',
    fullDescription:
      'DKASU Vision provides CCTV camera installation, video surveillance systems, residential and commercial security camera solutions, CCTV equipment supply, system configuration and maintenance or technical support where offered.',
    offerings: [
      'CCTV camera installation',
      'Video surveillance systems',
      'Residential and commercial security cameras',
      'CCTV equipment supply',
      'System configuration',
      'Maintenance and technical support where offered',
    ],
    icon: 'camera',
    status: 'operational',
    kind: DIVISION_KIND.PRIMARY,
    websiteUrl: 'https://vision.dkasu.com',
    websiteVerified: null,
    seoTitle: 'DKASU Vision | CCTV Installation Uganda',
    seoDescription:
      'DKASU Vision — CCTV camera installation, security cameras and surveillance systems for homes and businesses in Kampala and Uganda.',
    sortOrder: 4,
    enquiryContext: 'vision',
  },
  {
    id: 'Dkasu Consultants',
    slug: 'consultants',
    displayName: 'DKASU Consultants',
    eyebrow: 'TRAVEL CONSULTANCY',
    title: 'International travel and visa application assistance.',
    summary:
      'Private consultancy for tourist, business and visitor visa application guidance and document preparation — not an embassy and not a guarantee of visa approval.',
    fullDescription:
      'DKASU Consultants provides international travel consultancy and visa application assistance, including tourist, business and visitor visa process guidance, document preparation guidance and travel-related administrative assistance for destinations worldwide, subject to destination-specific requirements.',
    offerings: [
      'International travel consultancy',
      'Tourist, business and visitor visa application assistance',
      'Application process and requirement guidance',
      'Document preparation guidance',
      'Travel-related administrative assistance',
    ],
    icon: 'globe',
    status: 'operational',
    kind: DIVISION_KIND.PRIMARY,
    websiteUrl: '',
    websiteVerified: null,
    seoTitle: 'DKASU Consultants | Visa & Travel Consultancy Uganda',
    seoDescription:
      'DKASU Consultants — private travel consultancy and visa application assistance in Kampala, Uganda. Not an embassy; visa approval is never guaranteed.',
    sortOrder: 5,
    enquiryContext: 'consultants',
    disclaimers: [
      'DKASU Consultants is a private consultancy service.',
      'It is not an embassy, consulate or immigration authority.',
      'It does not issue visas and does not guarantee visa approval.',
      'It does not control embassy decisions or processing timelines.',
      'It does not provide immigration legal representation, employment recruitment or asylum services.',
    ],
  },
  {
    id: 'Dkasu Logistics',
    slug: 'logistics',
    displayName: 'DKASU Logistics',
    eyebrow: 'EXPORT LOGISTICS',
    title: 'African food and agricultural export logistics from Uganda.',
    summary:
      'Export logistics coordination for African food, fruit and agricultural products from Uganda toward UAE and European markets, subject to customs and destination rules.',
    fullDescription:
      'DKASU Logistics coordinates African food export logistics, fruit export logistics, agricultural product export coordination and international commercial shipment enquiries, including export logistics from Uganda to the United Arab Emirates and European markets, plus buyer and supplier coordination relating to approved export activities. Shipments remain subject to applicable customs, phytosanitary, food safety and destination-country import requirements. Operational status does not imply specific licences, completed shipment guarantees, owned fleets or cold-chain facilities.',
    offerings: [
      'African food and fruit export logistics',
      'Agricultural product export coordination',
      'Uganda to UAE food export enquiries',
      'Uganda to Europe agricultural export enquiries',
      'Buyer and supplier coordination for approved exports',
    ],
    icon: 'truck',
    status: 'operational',
    kind: DIVISION_KIND.PRIMARY,
    websiteUrl: '',
    websiteVerified: null,
    seoTitle: 'DKASU Logistics | Uganda Food & Agricultural Exports',
    seoDescription:
      'DKASU Logistics — Uganda food, fruit and agricultural export logistics coordination toward UAE and European markets, subject to customs and import rules.',
    sortOrder: 6,
    enquiryContext: 'logistics',
    disclaimers: [
      'Shipments are subject to applicable customs, phytosanitary, food safety and destination-country import requirements.',
      'Operational status does not imply specific export licences, owned fleets, cold-chain facilities or guaranteed delivery schedules.',
    ],
  },
  {
    id: 'DkasuLoyalty',
    slug: 'loyalty',
    displayName: 'DKASU Loyalty',
    eyebrow: 'POS PORTFOLIO PRODUCT',
    title: 'Customer loyalty tools within the DKASU POS portfolio.',
    summary:
      'Digital customer loyalty software that works with DKASU POS — a product offering, not a seventh primary business division.',
    fullDescription:
      'DKASU Loyalty helps businesses stay connected to customers with digital loyalty tools that integrate with DKASU POS. It is an existing software product within the DKASU POS portfolio.',
    offerings: ['Digital loyalty programmes', 'Customer engagement tools', 'Integration with DKASU POS'],
    icon: 'gift',
    status: 'operational',
    kind: DIVISION_KIND.PRODUCT,
    websiteUrl: 'https://loyalty.dkasu.com',
    websiteVerified: true,
    seoTitle: 'DKASU Loyalty | Customer Engagement Software',
    seoDescription:
      'DKASU Loyalty — customer engagement and digital loyalty tools that integrate with DKASU POS for Ugandan businesses.',
    sortOrder: 7,
    enquiryContext: 'loyalty',
  },
];

export const primaryDivisions = () => DIVISIONS.filter((d) => d.kind === DIVISION_KIND.PRIMARY);
export const publicDivisions = () => DIVISIONS.filter((d) => d.status === 'operational');
export const divisionBySlug = (slug) => DIVISIONS.find((d) => d.slug === slug) || null;

/** Legacy slug → canonical slug for permanent redirects. */
export const LEGACY_DIVISION_REDIRECTS = Object.freeze({
  logistic: 'logistics',
});

/** Shape expected by existing mergeSite / public UI card fields. */
export function toServiceCatalogEntry(d) {
  return {
    id: d.id,
    slug: d.slug,
    displayName: d.displayName,
    eyebrow: d.eyebrow,
    title: d.title,
    summary: d.summary,
    fullDescription: d.fullDescription,
    offerings: d.offerings,
    icon: d.icon,
    status: d.status === 'operational' ? 'Current' : 'Planning',
    websiteUrl: d.websiteUrl || '',
    websiteVerified: d.websiteVerified,
    kind: d.kind,
    disclaimers: d.disclaimers || [],
    enquiryContext: d.enquiryContext || d.slug,
    sortOrder: d.sortOrder,
  };
}

export const serviceCatalog = () => DIVISIONS.map(toServiceCatalogEntry);
export const publicServiceIds = () => new Set(publicDivisions().map((d) => d.id));
