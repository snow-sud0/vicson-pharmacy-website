import { SectionReveal } from '../components/SectionReveal'
import { ServiceCard, type Service } from '../components/ServiceCard'

const services: Service[] = [
  { number: '01', entrySide: 'left', title: 'Medicines', description: 'Medicines for everyday pharmacy needs.', image: 'pharmacyProducts', imageAlt: 'Everyday pharmacy products arranged on a warm neutral background.' },
  { number: '02', entrySide: 'right', title: 'Baby Care', description: 'Baby products for parents and families.', image: 'babyCare', imageAlt: 'Baby-care essentials arranged on soft neutral fabric.' },
  { number: '03', entrySide: 'left', title: 'Pharmacy Enquiries', description: 'Ask our staff about product availability and pharmacy information.', image: 'pharmacistConsultation', imageAlt: 'A pharmacist in a white coat speaking with a customer inside a pharmacy.' },
  { number: '04', entrySide: 'right', title: 'Local Delivery', description: 'Delivery services within Benin City. Get in touch to enquire.', image: 'localDelivery', imageAlt: 'A delivery person hands a package to a customer.' },
]

export function Services() {
  return <section className="services" id="services" aria-labelledby="services-title">
    <div className="services-pin" data-services-pin>
      <div className="services-content">
        <SectionReveal>
          <div className="services-heading"><div><p className="eyebrow eyebrow-green">HERE FOR THE EVERYDAY</p><h2 id="services-title">A little help<br /><em>goes a long way.</em></h2></div><p className="services-intro">For medicines, baby products or a quick question, we’re here to help you find your way.</p></div>
        </SectionReveal>
        <div className="services-deck-stage" data-service-deck aria-label="Vicson Pharmacy services">
          {services.map((service) => <ServiceCard key={service.number} service={service} />)}
        </div>
        <p className="services-note">Availability can vary. Please contact the pharmacy for current information.</p>
      </div>
    </div>
  </section>
}
