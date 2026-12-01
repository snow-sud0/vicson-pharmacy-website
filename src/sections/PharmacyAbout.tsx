import { SectionReveal } from '../components/SectionReveal'

export function PharmacyAbout() {
  return <section className="pharmacy-about section-pad" id="pharmacy-about" aria-labelledby="pharmacy-about-title">
    <SectionReveal className="pharmacy-about-layout">
      <div className="pharmacy-about-visual" aria-hidden="true">
        <span className="pharmacy-image-label">A PLACE FOR THE VICSON PHARMACY STORY</span><span className="pharmacy-image-initial">V</span><span className="pharmacy-image-location">USELU · BENIN CITY</span>
      </div>
      <div className="pharmacy-about-copy"><p className="eyebrow eyebrow-green">ABOUT VICSON PHARMACY</p><h2 id="pharmacy-about-title">Your Health and<br />Everyday Needs <em>Matter.</em></h2><p className="pharmacy-about-description">Vicson Pharmacy is a community pharmacy located in Uselu, Benin City. We provide access to everyday medicines and essential baby-care products, with a team available to assist customers with their enquiries.</p>
        <div className="pharmacist-note"><span className="pharmacist-rule" /><div><strong>Mr Benson Umuenyen</strong><span>Pharmacist and Owner, Vicson Pharmacy.</span></div></div>
      </div>
    </SectionReveal>
  </section>
}
