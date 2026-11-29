import { STAFF_SET_PASSWORD_PATH, businessContact, inquiryListPath } from '@pmw/validation';
export { inquiryDetailPath } from '@pmw/validation';

/**
 * Business details and site navigation in one place, so a client answer
 * (for example the hours or a page name) only needs to change this file. The name
 * and phone number are in `shared/src/business.ts`, which the server's emails use too.
 * Services page content (Q8, the final service names) lives in `services.ts`.
 */

export const business = {
  /** Name and phone live in the shared package, so emails use the same values. */
  ...businessContact,
  /** Hours from SSPMW-257/261 and the Updated 10-3 Contact frame. */
  hours: 'Monday to Saturday, 8 am to 5 pm',
  /** Only the city is ever shown. Never add a street address to the site. */
  location: 'Carmichael, CA',
  tagline: 'Family-run furniture repair and restoration in Carmichael, CA since 2011.',
} as const;

/** Route paths. Pages that are not built yet show a placeholder. */
export const routes = {
  home: '/',
  services: '/services',
  gallery: '/gallery',
  serviceArea: '/service-area',
  testimonials: '/testimonials',
  about: '/about',
  contact: '/contact',
  requestEstimate: '/estimate',
  privacy: '/privacy',
  terms: '/terms',
  staffLogin: '/staff/login',
  staffForgotPassword: '/staff/forgot-password',
  staffSessionExpired: '/staff/session-expired',
  staffResetPassword: '/staff/reset-password',
  /** Opens from the staff invite email (SSPMW-271). */
  staffSetPassword: STAFF_SET_PASSWORD_PATH,
  portalHome: '/portal/dashboard',
  portalSchedule: '/portal/schedule',
  portalInquiries: inquiryListPath,
  portalNewJob: '/portal/jobs/new',
} as const;

export type NavLinkItem = { label: string; to: string };

/** Desktop header links (Figma "Header / Desktop"). */
export const mainNav: NavLinkItem[] = [
  { label: 'Services', to: routes.services },
  { label: 'Gallery', to: routes.gallery },
  { label: 'Service Area', to: routes.serviceArea },
  { label: 'Testimonials', to: routes.testimonials },
  { label: 'About', to: routes.about },
  { label: 'Contact', to: routes.contact },
];

/** Phone menu links (Figma "Hamburger menu / Mobile"): Home first, then the header links. */
export const mobileNav: NavLinkItem[] = [{ label: 'Home', to: routes.home }, ...mainNav];

/**
 * Footer service list. Q8 is still open with the client: these names differ from
 * the Services page and minor upholstery is missing. Update here once answered.
 */
export const footerServices: string[] = [
  'Touch-ups and repair',
  'Refinishing',
  'Fire and water damage',
  'Full restoration',
];

export const footerCompanyLinks: NavLinkItem[] = [
  { label: 'Gallery', to: routes.gallery },
  { label: 'Service area', to: routes.serviceArea },
  { label: 'Testimonials', to: routes.testimonials },
  { label: 'About', to: routes.about },
  { label: 'Contact', to: routes.contact },
];

export const idleTimeout = {
  /** Time user sits idle before it shows the warning in minutes */
  idleWarningMinutes: 15,
  /** Time the warning will stay up in minutes */
  idleWarningDurationMinutes: 2,
} as const;

/** Idle time plus warning time: after this long without activity the session counts as expired. */
export const idleExpiredAfterMs =
  (idleTimeout.idleWarningMinutes + idleTimeout.idleWarningDurationMinutes) * 60 * 1000;
