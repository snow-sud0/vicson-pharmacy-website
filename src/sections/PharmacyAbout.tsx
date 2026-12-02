import { SectionReveal } from '../components/SectionReveal'
import { MediaImage } from '../components/MediaImage'

export function PharmacyAbout() {
  return <section className="pharmacy-about section-pad" id="pharmacy-about" aria-labelledby="pharmacy-about-title">
    <SectionReveal className="pharmacy-about-layout">
      <div className="pharmacy-about-visual">
        <MediaImage image="pharmacistPortrait" alt="Mr Benson Umuenyen, pharmacist and owner of Vicson Pharmacy, in the pharmacy." className="pharmacy-image-art" />
      </div>
      <div className="pharmacy-about-copy"><p className="eyebrow eyebrow-green">ABOUT VICSON PHARMACY</p><h2 id="pharmacy-about-title">Your Health and<br />{' '}Everyday Needs <em>Matter.</em></h2><p className="pharmacy-about-description">Vicson Pharmacy is a community pharmacy located in Uselu, Benin City. We provide access to medicines and baby products, with a team available to assist customers with their enquiries.</p>
        <div className="pharmacist-note"><span className="pharmacist-rule" /><div><strong>Mr Benson Umuenyen</strong><span>Pharmacist and Owner, Vicson Pharmacy.</span></div></div>
      </div>
    </SectionReveal>
  </section>
}
