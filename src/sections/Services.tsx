import { SectionReveal } from '../components/SectionReveal'
import { ServiceCard, type Service } from '../components/ServiceCard'

const services: Service[] = [
  { number: '01', title: 'Medicines', description: 'A range of everyday pharmacy medicines and healthcare essentials.', mediaLabel: 'Medicines image', layout: 'wide', image: 'pharmacyProducts', imageAlt: 'Everyday pharmacy products arranged on a warm neutral background.' },
  { number: '02', title: 'Baby Care', description: 'Baby products and everyday essentials for parents and families.', mediaLabel: 'Baby care image', layout: 'compact', image: 'babyCare', imageAlt: 'Baby-care essentials arranged on soft neutral fabric.' },
  { number: '03', title: 'Pharmacy Enquiries', description: 'Ask our staff about product availability and pharmacy information.', mediaLabel: 'Pharmacy team image', layout: 'text', image: 'pharmacistConsultation', imageAlt: 'A pharmacist in a white coat speaking with a customer inside a pharmacy.' },
  { number: '04', title: 'Local Delivery', description: 'Delivery services within Benin City. Get in touch to enquire.', mediaLabel: 'DELIVERY WITHIN BENIN CITY', layout: 'compact' },
]

export function Services() {
  return <section className="services section-pad" id="services" aria-labelledby="services-title">
    <SectionReveal>
      <div className="services-heading"><div><p className="eyebrow eyebrow-green">HERE FOR THE EVERYDAY</p><h2 id="services-title">A little help<br /><em>goes a long way.</em></h2></div><p className="services-intro">From everyday essentials to a quick question, we’re here to help you find your way.</p></div>
    </SectionReveal>
    <div className="services-grid" data-reveal-group>{services.map((service) => <ServiceCard key={service.number} service={service} />)}</div>
    <p className="services-note">Availability can vary. Please contact the pharmacy for current information.</p>
  </section>
}
