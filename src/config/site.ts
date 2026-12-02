/** Set this to the approved production enquiry form URL when it is available. */
export const ENQUIRY_FORM_URL = '#visit'

/** User-supplied street address used for Vicson Pharmacy map and directions searches. */
export const PHARMACY_ADDRESS = 'Uselu, Lagos Road, beside GT Foods, Benin City, Edo State, Nigeria'

/** Primary header destinations; the footer keeps the fuller section index below. */
export const headerNavigation = [
  { label: 'Home', href: '#home' },
  { label: 'Services', href: '#services' },
  { label: 'About', href: '#pharmacy-about' },
  { label: 'Contact', href: '#contact' },
] as const

export const siteNavigation = [
  { label: 'Our approach', href: '#about' },
  { label: 'Services', href: '#services' },
  { label: 'How it works', href: '#how-it-works' },
  { label: 'Opening hours', href: '#opening-hours' },
  { label: 'FAQs', href: '#faq' },
  { label: 'Contact', href: '#contact' },
  { label: 'Visit us', href: '#visit' },
  { label: 'Delivery', href: '#delivery' },
  { label: 'About Vicson', href: '#pharmacy-about' },
] as const
