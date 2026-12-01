import { MediaImage } from './MediaImage'

export type Service = {
  number: string
  title: string
  description: string
  mediaLabel: string
  layout: 'wide' | 'compact' | 'text'
  image?: 'pharmacyProducts' | 'babyCare' | 'pharmacistConsultation'
  imageAlt?: string
}

export function ServiceCard({ service }: { service: Service }) {
  return <article className={`service-card service-card-${service.layout}`}>
    <div className={`service-media${service.layout === 'text' ? ' service-media-feature' : ''}${service.image ? '' : ' service-media-delivery'}`} data-image-reveal>{service.image ? <MediaImage image={service.image} alt={service.imageAlt ?? service.mediaLabel} className={`service-card-image service-card-image--${service.image}`} /> : <span className="service-delivery-label">{service.mediaLabel}</span>}<span className="service-media-caption">{service.image ? service.mediaLabel : 'LOCAL SERVICE'}</span><i aria-hidden="true">↗</i></div>
    <div className="service-card-copy"><div className="service-card-top"><span>{service.number}</span><span className="service-card-mark" aria-hidden="true">↗</span></div><h3>{service.title}</h3><p>{service.description}</p></div>
  </article>
}
