import { useState } from 'react'
import { CUSTOMER_ENQUIRY_FORM_URL } from '../config/site'
import { SectionReveal } from '../components/SectionReveal'

export function EnquiryForm() {
  const [isLoaded, setIsLoaded] = useState(false)

  return <section className="enquiry-section section-pad" id="enquiry-form" aria-labelledby="enquiry-title">
    <SectionReveal className="enquiry-inner">
      <div className="enquiry-heading">
        <p className="eyebrow eyebrow-green">HERE TO HELP</p>
        <h2 id="enquiry-title">How can we help you?</h2>
        <p>Use this form for product enquiries, prices, availability and other pharmacy questions. Our team will get back to you shortly.</p>
      </div>
      <div className="enquiry-card">
        <div className="enquiry-frame-shell">
          {!isLoaded && <p className="enquiry-loading" role="status">Loading the secure enquiry form…</p>}
          <iframe
            className="enquiry-frame"
            src={CUSTOMER_ENQUIRY_FORM_URL}
            title="Vicson Pharmacy customer enquiry form"
            loading="lazy"
            onLoad={() => setIsLoaded(true)}
          />
        </div>
        <p className="enquiry-fallback">If your browser blocks the embedded form, <a href={CUSTOMER_ENQUIRY_FORM_URL} target="_blank" rel="noreferrer">open the secure enquiry form separately</a>.</p>
      </div>
    </SectionReveal>
  </section>
}
