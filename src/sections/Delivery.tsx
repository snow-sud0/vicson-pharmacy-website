import { SectionReveal } from '../components/SectionReveal'
import { MediaImage } from '../components/MediaImage'
import { ENQUIRY_FORM_URL } from '../config/site'

export function Delivery() {
  return <section className="delivery-section section-pad" id="delivery" aria-labelledby="delivery-title">
    <SectionReveal className="delivery-layout">
      <div className="delivery-visual">
        <MediaImage image="pharmacyDelivery" alt="A local delivery rider with a motorcycle on a Benin City street" className="delivery-photo" />
      </div>
      <div className="delivery-copy"><p className="eyebrow eyebrow-green">A LITTLE CLOSER TO HOME</p><h2 id="delivery-title">Pharmacy Essentials,<br />{' '}<em>Delivered Around<br />{' '}Benin City.</em></h2><p>Can’t make it to the pharmacy? Vicson Pharmacy offers delivery within Benin City. Contact our team to enquire about your order and delivery arrangements.</p><a className="button button-green" href={ENQUIRY_FORM_URL}>Enquire about delivery <span aria-hidden="true">↗</span></a><span className="delivery-location"><span className="status-dot" /> DELIVERY WITHIN BENIN CITY</span></div>
    </SectionReveal>
  </section>
}
