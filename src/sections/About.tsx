import { SectionReveal } from '../components/SectionReveal'

export function About() {
  return <section className="about section-pad" id="about" aria-labelledby="intro-title"><SectionReveal><div className="intro-layout"><div className="intro-heading"><h2 id="intro-title"><span className="intro-heading-line">Your Neighbourhood Pharmacy</span><span className="intro-heading-line"><em>Here for You.</em></span></h2></div><div className="intro-aside"><span className="intro-location"><span className="status-dot" /> USELU, BENIN CITY</span><p>Vicson Pharmacy provides access to medicines and baby products, alongside a welcoming pharmacy experience for individuals and families in Benin City.</p></div></div></SectionReveal></section>
}
