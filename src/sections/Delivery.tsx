import { SectionReveal } from '../components/SectionReveal'
import { ENQUIRY_FORM_URL } from '../config/site'

export function Delivery() {
  return <section className="delivery-section section-pad" id="delivery" aria-labelledby="delivery-title">
    <SectionReveal className="delivery-layout">
      <div className="delivery-visual" aria-hidden="true">
        <span className="delivery-visual-label">BENIN CITY <i aria-hidden="true">·</i> EDO STATE</span>
        <span className="delivery-placeholder">A place for your<br /><em>delivery story.</em></span>
        <span className="delivery-visual-foot">VICSON PHARMACY</span>
      </div>
      <div className="delivery-copy"><p className="eyebrow eyebrow-green">A LITTLE CLOSER TO HOME</p><h2 id="delivery-title">Pharmacy Essentials,<br /><em>Delivered Around<br />Benin City.</em></h2><p>Can’t make it to the pharmacy? Vicson Pharmacy offers delivery within Benin City. Contact our team to enquire about your order and delivery arrangements.</p><a className="button button-green" href={ENQUIRY_FORM_URL}>Enquire about delivery <span aria-hidden="true">↗</span></a><span className="delivery-location"><span className="status-dot" /> DELIVERY WITHIN BENIN CITY</span></div>
    </SectionReveal>
  </section>
}
