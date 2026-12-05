/**
 * Server-rendered public HTML body for crawlers and no-JS clients.
 * Client public.js may replace #app after /api/public — keep content aligned with defaults.
 */
import { CORPORATE } from '../lib/corporate/facts.mjs';
import { primaryDivisions, divisionBySlug, DIVISIONS } from '../lib/corporate/divisions.mjs';
import { resolveRoute, navLinks, absoluteUrl } from '../lib/corporate/routes.mjs';
import { defaults } from '../lib/corporate/site-defaults.mjs';

export function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function paragraphsHtml(text) {
  return String(text || '')
    .split(/\n\s*\n/)
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => `<p>${esc(part)}</p>`)
    .join('');
}

function crumbs(meta) {
  if (!meta?.breadcrumbs?.length) return '';
  const parts = meta.breadcrumbs
    .map((c, i) => {
      const last = i === meta.breadcrumbs.length - 1;
      return last
        ? `<span aria-current="page">${esc(c.name)}</span>`
        : `<a href="${esc(c.path)}">${esc(c.name)}</a>`;
    })
    .join(' / ');
  return `<nav class="breadcrumbs" aria-label="Breadcrumb">${parts}</nav>`;
}

function headerHtml(logoSrc) {
  const links = navLinks()
    .map((l) => `<a href="${esc(l.href)}">${esc(l.label)}</a>`)
    .join('');
  return `<header class="site-header"><a href="/" class="brand-image-link" aria-label="DKASU home"><img class="brand-logo" src="${esc(
    logoSrc,
  )}" alt="DKASU" width="160" height="49"></a><nav class="site-nav" aria-label="Main navigation">${links}</nav><a class="header-cta" href="${esc(
    CORPORATE.whatsappUrl,
  )}" target="_blank" rel="noopener noreferrer">WhatsApp us</a></header>`;
}

function footerHtml(site, logoDark) {
  const year = new Date().getFullYear();
  const primary = primaryDivisions();
  const divLinks = primary
    .map((d) => `<a href="/services/${esc(d.slug)}">${esc(d.displayName)}</a>`)
    .join('');
  return `<footer class="site-footer"><div class="footer-top"><div><a class="brand-image-link" href="/"><img class="brand-logo footer-logo" src="${esc(
    logoDark,
  )}" alt="DKASU" width="160" height="49"></a><p>${esc(site.footerText || defaults.footerText)}</p><p class="footer-slogan">${esc(
    site.slogan || CORPORATE.slogan,
  )}</p></div><div class="footer-links"><div><strong>Divisions</strong>${divLinks}<a href="/services/loyalty">DKASU Loyalty</a></div><div><strong>Company</strong><a href="/about">About</a><a href="/founder">Founder</a><a href="/products">Products</a><a href="/insights">Insights</a><a href="/contact">Contact</a></div><div><strong>Connect</strong><a href="${esc(
    CORPORATE.whatsappUrl,
  )}" target="_blank" rel="noopener noreferrer">WhatsApp ${esc(
    CORPORATE.phoneUganda,
  )}</a><a href="mailto:${esc(CORPORATE.emailCorporate)}">${esc(
    CORPORATE.emailCorporate,
  )}</a><a href="mailto:${esc(CORPORATE.emailInternational)}">${esc(
    CORPORATE.emailInternational,
  )}</a><a href="/privacy">Privacy</a><a href="/terms">Terms</a></div></div></div><div class="footer-bottom"><span>© ${year} ${esc(
    CORPORATE.brandName,
  )} · ${esc(CORPORATE.legalName)}</span><span>Uganda · International contact in Italy</span></div></footer>`;
}

function divisionCards(list) {
  return list
    .map(
      (d, i) =>
        `<a class="solution-card c${(i % 6) + 1}" href="/services/${esc(d.slug)}"><div class="card-top"><span class="eyebrow">${esc(
          d.eyebrow,
        )}</span></div><h3>${esc(d.displayName)}</h3><p>${esc(d.summary)}</p><span class="card-link">Explore ${esc(
          d.displayName,
        )}</span></a>`,
    )
    .join('');
}

function offeringsList(items) {
  if (!items?.length) return '';
  return `<ul class="offering-list">${items.map((o) => `<li>${esc(o)}</li>`).join('')}</ul>`;
}

function disclaimers(list) {
  if (!list?.length) return '';
  return `<div class="notice-box"><strong>Important</strong><ul>${list
    .map((d) => `<li>${esc(d)}</li>`)
    .join('')}</ul></div>`;
}

function homeBody(site) {
  const primary = primaryDivisions();
  return `<main id="main-content"><section class="hero"><div class="hero-copy"><div class="hero-kicker"><span class="signal-dot"></span>${esc(
    site.heroKicker || defaults.heroKicker,
  )}</div><h1>${esc(site.heroTitle || defaults.heroTitle)}</h1><p>${esc(
    site.heroText || defaults.heroText,
  )}</p><div class="hero-actions"><a class="primary-btn" href="/services">Explore Our Divisions</a><a class="text-btn" href="/contact">Contact DKASU</a></div><div class="hero-locations"><span>BASED IN</span><strong>Uganda</strong><i></i><strong>International contact · Italy</strong></div></div></section><section class="section intro-band"><div class="section-title"><div><span class="eyebrow dark">ABOUT DKASU</span><h2>${esc(
    site.aboutTitle || defaults.aboutTitle,
  )}</h2></div><p>${esc(
    CORPORATE.descriptionFull.slice(0, 420),
  )}…</p></div></section><section class="section solutions" id="divisions"><div class="section-title"><div><span class="eyebrow dark">BUSINESS DIVISIONS</span><h2>Six operational divisions. One brand.</h2></div><p>DKASU brings technology, commerce and specialized business services together through focused divisions — not separately incorporated subsidiaries unless legally verified.</p></div><div class="solution-grid">${divisionCards(
    primary,
  )}</div></section><section class="spotlight-section" id="featured"><div class="spotlight-heading"><span class="eyebrow dark">FEATURED SOLUTIONS</span><h2>Software and computers with clear visibility.</h2><p>DKASU POS and Computer Arena remain important public offerings within a broader diversified brand.</p></div><div class="spotlight-grid"><article class="spotlight-card"><div class="spotlight-copy"><h3>DKASU Computer Arena</h3><p>New, refurbished, UK-used and Dubai-used computers and accessories for Uganda. Confirm availability with the team.</p><a class="spotlight-button" href="/services/computer-arena">Computer Arena overview</a> <a class="spotlight-secondary" href="https://computer.dkasu.com" rel="noopener noreferrer">computer.dkasu.com</a></div></article><article class="spotlight-card"><div class="spotlight-copy"><h3>DKASU POS</h3><p>Point-of-sale and business management software for retail and restaurants, with loyalty tools in the POS portfolio.</p><a class="spotlight-button" href="/services/pos">POS overview</a> <a class="spotlight-secondary" href="https://pos.dkasu.com" rel="noopener noreferrer">pos.dkasu.com</a></div></article></div></section><section class="section"><div class="section-title"><div><span class="eyebrow dark">CAPABILITIES</span><h2>Technology and commercial services.</h2></div><p>From computer equipment and POS systems to software development, CCTV, travel consultancy and agricultural export logistics.</p></div></section><section class="story-band"><div><span class="eyebrow">INTERNATIONAL FOCUS</span><h2>Uganda base. International reach.</h2><p>DKASU operates from Uganda and maintains an international contact location in Rome, Italy. Export logistics and travel consultancy support connections to regional and global markets subject to applicable rules.</p><a class="light-btn" href="/about">About the company</a></div></section><section class="section about-layout"><div><span class="eyebrow dark">LEADERSHIP</span><h2>Founder &amp; CEO</h2></div><div><p><strong>${esc(
    CORPORATE.founder.primaryName,
  )}</strong> — ${esc(
    CORPORATE.founder.jobTitle,
  )}.</p><p>${esc(
    CORPORATE.founder.biography.split(/\n\s*\n/)[0] || CORPORATE.founder.biography,
  )}</p><a class="inline-link" href="/founder">Founder profile</a></div></section><section class="contact-band"><span class="eyebrow dark">ENQUIRE</span><h2>${esc(
    site.contactTitle || defaults.contactTitle,
  )}</h2><p>${esc(
    site.contactText || defaults.contactText,
  )}</p><a class="primary-btn" href="/contact">Contact DKASU</a></section></main>`;
}

function aboutBody(site, meta) {
  return `<main id="main-content"><section class="subhero">${crumbs(meta)}<span class="eyebrow">ABOUT DKASU</span><h1>${esc(
    meta.h1,
  )}</h1><p>${esc(
    site.aboutText || CORPORATE.descriptionFull,
  )}</p></section><section class="section about-layout"><div><span class="eyebrow dark">LEGAL &amp; BRAND</span><h2>Commercial brand and operating company.</h2></div><div><p><strong>${esc(
    CORPORATE.brandName,
  )}</strong> is the commercial brand. The legal operating company is <strong>${esc(
    CORPORATE.legalName,
  )}</strong>, based in Uganda. Established ${esc(
    CORPORATE.establishedLabel,
  )}.</p><p>${esc(
    CORPORATE.positioning,
  )}</p><p>Business divisions are specialized operating areas of the brand, not independently incorporated subsidiaries unless legally verified.</p></div></section><section class="section" id="divisions"><div class="section-title"><div><span class="eyebrow dark">DIVISIONS</span><h2>Operational business divisions.</h2></div></div><div class="solution-grid">${divisionCards(
    primaryDivisions(),
  )}</div></section><section class="market-section"><div><span class="eyebrow">LOCATIONS</span><h2>Uganda and international contact.</h2></div><div class="market-cards"><div><span>01 / UGANDA</span><h3>Kampala</h3><p>${esc(
    CORPORATE.uganda.physical,
  )}</p><p>${esc(CORPORATE.uganda.postal)}</p></div><div><span>02 / ITALY</span><h3>Rome — international contact</h3><p>${esc(
    CORPORATE.italy.physical,
  )}</p><p class="muted-note">${esc(CORPORATE.italy.note)}</p></div></div></section><section class="contact-band"><a class="primary-btn" href="/founder">Meet the founder</a> <a class="text-btn" href="/contact">Contact DKASU</a></section></main>`;
}

function servicesIndexBody(meta) {
  return `<main id="main-content"><section class="subhero">${crumbs(meta)}<span class="eyebrow">BUSINESS DIVISIONS</span><h1>${esc(
    meta.h1,
  )}</h1><p>DKASU operates six primary business divisions covering technology, commerce and specialized services. DKASU Loyalty remains a software product within the POS portfolio.</p></section><section class="section"><div class="directory-grid">${DIVISIONS.map(
    (d) =>
      `<article class="directory-card"><span class="eyebrow">${esc(d.eyebrow)}</span><h2><a href="/services/${esc(
        d.slug,
      )}">${esc(d.displayName)}</a></h2><p>${esc(d.summary)}</p><p><a href="/services/${esc(d.slug)}">Overview</a>${
        d.websiteUrl
          ? ` · <a href="${esc(d.websiteUrl)}" rel="noopener noreferrer">Website</a>`
          : ''
      }</p></article>`,
  ).join('')}</div></section></main>`;
}

function serviceBody(slug, meta) {
  const d = divisionBySlug(slug);
  if (!d) return `<main id="main-content"><h1>Service not found</h1></main>`;
  const verifiedExternal =
    d.websiteUrl && d.websiteVerified === true
      ? `<a class="primary-btn" href="${esc(d.websiteUrl)}" rel="noopener noreferrer">Visit ${esc(d.displayName)} website</a>`
      : `<a class="primary-btn" href="/contact?interest=${encodeURIComponent(d.id)}">Enquire about this division</a>`;
  const reservedUrlNote =
    d.websiteUrl && d.websiteVerified !== true
      ? `<p class="muted-note">Dedicated website URL reserved: ${esc(d.websiteUrl)}. Use the corporate enquiry or WhatsApp options while that property is being verified.</p>`
      : '';
  return `<main id="main-content"><section class="subhero">${crumbs(meta)}<span class="eyebrow">${esc(
    d.eyebrow,
  )}</span><h1>${esc(d.displayName)}</h1><p>${esc(d.fullDescription)}</p><div class="subhero-actions">${verifiedExternal}<a class="text-btn" href="/contact?interest=${encodeURIComponent(
    d.id,
  )}">Corporate enquiry</a><a class="text-btn" href="${esc(
    CORPORATE.whatsappUrl,
  )}" rel="noopener noreferrer">WhatsApp DKASU</a></div>${reservedUrlNote}</section><section class="section service-detail"><div class="section-title"><div><span class="eyebrow dark">SERVICES</span><h2>What this division covers</h2></div></div>${offeringsList(
    d.offerings,
  )}${disclaimers(d.disclaimers)}</section><section class="contact-band"><h2>Interested in ${esc(
    d.displayName,
  )}?</h2><p>Corporate enquiries use the DKASU contact channels. Product-specific support may differ where a specialized website is published.</p><a class="primary-btn" href="/contact?interest=${encodeURIComponent(
    d.id,
  )}">Send an enquiry</a></section></main>`;
}

function founderBody(site, meta) {
  const f = CORPORATE.founder;
  const name = site.founderName || f.primaryName;
  const bio = site.founderBio || f.biography;
  const title = site.founderTitle || f.jobTitle;
  const profiles = (f.sameAs || [])
    .map((u) => `<li><a href="${esc(u)}" rel="noopener noreferrer">${esc(u)}</a></li>`)
    .join('');
  return `<main id="main-content"><section class="subhero">${crumbs(meta)}<span class="eyebrow">FOUNDER &amp; CEO</span><h1>${esc(
    name,
  )}</h1><p class="founder-title">${esc(title)}</p><p>Also known as ${esc(
    site.founderAlternateName || f.alternateName,
  )}.</p></section><section class="section about-layout"><div><span class="eyebrow dark">BIOGRAPHY</span><h2>Leadership at DKASU</h2></div><div>${paragraphsHtml(
    bio,
  )}</div></section><section class="section"><div class="section-title"><div><span class="eyebrow dark">DIVISIONS</span><h2>Business areas led under DKASU</h2></div></div><div class="solution-grid">${divisionCards(
    primaryDivisions(),
  )}</div></section>${
    profiles
      ? `<section class="section"><div class="section-title"><div><span class="eyebrow dark">PROFILES</span><h2>Verified professional profiles</h2></div></div><ul>${profiles}</ul></section>`
      : ''
  }<section class="contact-band"><a class="primary-btn" href="/contact">Contact DKASU</a> <a class="text-btn" href="mailto:${esc(
    CORPORATE.emailCorporate,
  )}">${esc(CORPORATE.emailCorporate)}</a></section></main>`;
}

function contactBody(site, meta) {
  return `<main id="main-content"><section class="subhero contact-hero">${crumbs(meta)}<span class="eyebrow">CONTACT</span><h1>${esc(
    meta.h1,
  )}</h1><p>${esc(
    site.contactText || defaults.contactText,
  )}</p></section><section class="section contact-layout"><div class="contact-intro"><h2>Corporate and international contacts</h2><p><strong>Uganda:</strong> ${esc(
    CORPORATE.uganda.physical,
  )}</p><p><strong>Postal:</strong> ${esc(CORPORATE.uganda.postal)}</p><p><strong>Phone / WhatsApp:</strong> <a href="${esc(
    CORPORATE.whatsappUrl,
  )}">${esc(CORPORATE.phoneUganda)}</a></p><p><strong>Corporate email:</strong> <a href="mailto:${esc(
    CORPORATE.emailCorporate,
  )}">${esc(CORPORATE.emailCorporate)}</a></p><p><strong>Italy international contact:</strong> ${esc(
    CORPORATE.italy.physical,
  )} · <a href="tel:+393532076882">${esc(CORPORATE.italy.phone)}</a> · <a href="mailto:${esc(
    CORPORATE.emailInternational,
  )}">${esc(CORPORATE.emailInternational)}</a></p><p class="muted-note">${esc(
    CORPORATE.italy.note,
  )}</p><p>Product-specific support contacts on specialized websites are not automatically replaced by these corporate contacts.</p></div><form id="contact-form" class="contact-form" method="post" action="/api/inquiries"><div class="form-intro"><h2>Send an enquiry</h2><p>General and division enquiries. Do not upload passport scans, bank statements or sensitive visa documents through this form.</p></div><label>Your name<input name="name" required maxlength="120"></label><label>Email<input name="email" type="email" required maxlength="200"></label><label>Telephone or WhatsApp<input name="phone" maxlength="40"></label><label>Business or organization<input name="organization" maxlength="120"></label><label>Division<select name="interest"><option value="">General corporate enquiry</option>${DIVISIONS.map(
    (d) => `<option value="${esc(d.id)}">${esc(d.displayName)}</option>`,
  ).join(
    '',
  )}</select></label><label>Subject<input name="subject" maxlength="160"></label><label>Message<textarea name="message" required minlength="10" maxlength="2000"></textarea></label><label class="privacy-ack"><input type="checkbox" name="privacyAck" required> I understand this form is for general enquiries and that personal data will be handled as described in the privacy information.</label><div class="honeypot"><label>Website<input name="website" tabindex="-1" autocomplete="off"></label></div><button class="primary-btn" type="submit">Send enquiry</button><p id="form-status" role="status"></p></form></section></main>`;
}

function productsBody(meta) {
  return `<main id="main-content"><section class="subhero">${crumbs(meta)}<span class="eyebrow">PRODUCTS</span><h1>${esc(
    meta.h1,
  )}</h1><p>Explore DKASU divisions and catalog offerings. Product listings describe condition accurately; stock availability should be confirmed with the team.</p></section><section class="section"><div class="directory-grid">${DIVISIONS.map(
    (d) =>
      `<article class="directory-card"><h2><a href="/services/${esc(d.slug)}">${esc(d.displayName)}</a></h2><p>${esc(
        d.summary,
      )}</p></article>`,
  ).join('')}</div><p>Interactive catalog filters load when JavaScript is available.</p></section></main>`;
}

function insightsBody(meta) {
  return `<main id="main-content"><section class="subhero">${crumbs(meta)}<span class="eyebrow">INSIGHTS</span><h1>${esc(
    meta.h1,
  )}</h1><p>Corporate news and educational articles will appear here when owner-approved content is published. This listing is prepared but not indexed until substantive articles exist.</p></section></main>`;
}

function privacyBody(meta) {
  return `<main id="main-content"><section class="subhero">${crumbs(meta)}<span class="eyebrow">PRIVACY DRAFT</span><h1>${esc(
    meta.h1,
  )}</h1><p class="notice-box"><strong>Draft — legal review required</strong> — this is not a finalized privacy policy. It summarizes current website functionality and must be reviewed by counsel before final publication or indexing.</p></section><section class="section legal-copy"><p>The DKASU corporate website at ${esc(
    absoluteUrl('/'),
  )} is operated by ${esc(
    CORPORATE.legalName,
  )}.</p><p>When you submit an enquiry form, we process the details you provide (such as name, email, telephone, organization, selected division, subject and message) to respond to your request. Enquiry data is stored through the configured backend services used by this website.</p><p>We do not ask for passport scans, bank statements or other sensitive visa application documents through the general public contact form.</p><p>WhatsApp conversations started via published click-to-chat links are handled on WhatsApp’s platform under WhatsApp’s terms and privacy practices, in addition to any follow-up by DKASU.</p><p>Administrators authenticate through the existing POS administrator access controls. Public visitors should not attempt to access administration routes.</p><p>Contact: <a href="mailto:${esc(
    CORPORATE.emailCorporate,
  )}">${esc(CORPORATE.emailCorporate)}</a></p></section></main>`;
}

function termsBody(meta) {
  return `<main id="main-content"><section class="subhero">${crumbs(meta)}<span class="eyebrow">TERMS DRAFT</span><h1>${esc(
    meta.h1,
  )}</h1><p class="notice-box"><strong>Draft — legal review required</strong> — these are not finalized website terms. They describe the public corporate site and must be reviewed by counsel before final publication or indexing.</p></section><section class="section legal-copy"><p>By using ${esc(
    absoluteUrl('/'),
  )} you agree to use the site lawfully and not to misuse enquiry forms, automated access or administration surfaces.</p><p>Information on this website describes DKASU business divisions and offerings at a high level. Product availability, shipment outcomes, visa decisions and third-party services are subject to applicable rules and are not guaranteed by general website content.</p><p>Specialized product websites (including POS and Computer Arena) may have additional product-specific terms.</p><p>DKASU Consultants is a private consultancy and is not an embassy or immigration authority. DKASU Logistics coordinates export enquiries subject to customs and destination requirements.</p><p>Operating company: ${esc(
    CORPORATE.legalName,
  )}. Contact: <a href="mailto:${esc(CORPORATE.emailCorporate)}">${esc(
    CORPORATE.emailCorporate,
  )}</a></p></section></main>`;
}

/**
 * @param {{ pathname: string, site?: object, logoLight?: string, logoDark?: string }} opts
 */
export function renderPublicAppHtml({ pathname, site = defaults, logoLight = '', logoDark = '' } = {}) {
  const path = pathname.split('?')[0].replace(/\/+$/, '') || '/';
  const meta = resolveRoute(path);
  const s = { ...defaults, ...site };
  let body = homeBody(s);
  if (meta?.pageType === 'about') body = aboutBody(s, meta);
  else if (meta?.pageType === 'services') body = servicesIndexBody(meta);
  else if (meta?.pageType === 'service' || meta?.pageType === 'product') body = serviceBody(meta.divisionSlug, meta);
  else if (meta?.pageType === 'founder') body = founderBody(s, meta);
  else if (meta?.pageType === 'contact') body = contactBody(s, meta);
  else if (meta?.pageType === 'products') body = productsBody(meta);
  else if (meta?.pageType === 'insights') body = insightsBody(meta);
  else if (path === '/privacy') body = privacyBody(meta);
  else if (path === '/terms') body = termsBody(meta);
  else if (meta?.pageType === 'home') body = homeBody(s);

  return `${headerHtml(logoLight)}${body}${footerHtml(s, logoDark || logoLight)}`;
}
