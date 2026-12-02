/** In-page destination shared by every Enquire call to action. */
export const ENQUIRY_FORM_URL = '#enquiry-form'
export const CUSTOMER_ENQUIRY_FORM_URL = 'https://whiteee.app.n8n.cloud/form/83c15c4a-a1c2-4764-9bc7-7fb152727f14'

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
