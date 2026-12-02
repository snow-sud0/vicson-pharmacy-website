import { SectionReveal } from '../components/SectionReveal'

export function About() {
  return <section className="about section-pad" id="about" aria-labelledby="intro-title"><SectionReveal><div className="intro-layout"><div className="intro-heading"><p className="eyebrow eyebrow-green">A PHARMACY FOR EVERYDAY LIFE</p><h2 id="intro-title">Your Neighbourhood<br />{' '}Pharmacy, <em className="intro-heading-phrase">Here for You.</em></h2></div><div className="intro-aside"><span className="intro-location"><span className="status-dot" /> USELU, BENIN CITY</span><p>Vicson Pharmacy provides access to medicines and baby products, alongside a welcoming pharmacy experience for individuals and families in Benin City.</p></div></div><div className="intro-foot"><span>VICSON PHARMACY</span><span>Care, close to home <i aria-hidden="true">✳</i></span></div></SectionReveal></section>
}
