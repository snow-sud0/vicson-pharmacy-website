import { SectionReveal } from '../components/SectionReveal'
import { ENQUIRY_FORM_URL } from '../config/site'

export function Contact() {
  return <section className="contact-cta section-pad" id="contact" aria-labelledby="contact-title"><SectionReveal className="contact-inner"><p className="eyebrow">HERE WHEN YOU NEED US</p><h2 id="contact-title">We’re Just a<br />{' '}<em>Message Away.</em></h2><p>For questions about our pharmacy, products or delivery, contact us on WhatsApp or visit the pharmacy to make an enquiry.</p><div className="contact-actions"><a className="button button-light" href={ENQUIRY_FORM_URL}>Make an Enquiry <span aria-hidden="true">↗</span></a><a className="button button-outline-light" href="https://wa.me/2348133890901" target="_blank" rel="noreferrer">Chat on WhatsApp <span aria-hidden="true">↗</span></a></div><span className="contact-location">USELU · BENIN CITY</span></SectionReveal></section>
}
