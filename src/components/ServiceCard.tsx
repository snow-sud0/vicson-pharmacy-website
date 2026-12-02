import { MediaImage } from './MediaImage'

export type Service = {
  number: string
  entrySide: 'left' | 'right'
  title: string
  description: string
  image?: 'pharmacyProducts' | 'babyCare' | 'pharmacistConsultation' | 'localDelivery'
  imageAlt?: string
}

export function ServiceCard({ service }: { service: Service }) {
  return <article className="service-card" data-entry-side={service.entrySide}>
    <div className="service-card-motion">
      <div className={`service-media${service.image === 'localDelivery' ? ' service-media--local-delivery' : ''}`} data-image-reveal aria-hidden={!service.image}>
        {service.image
          ? <MediaImage image={service.image} alt={service.imageAlt ?? service.title} className={`service-card-image service-card-image--${service.image}`} />
          : <span className="service-card-image service-card-image--delivery" aria-hidden="true" />}
      </div>
      <div className="service-card-copy"><div className="service-card-top"><span>{service.number}</span><span className="service-card-mark" aria-hidden="true">↗</span></div><h3>{service.title}</h3><p>{service.description}</p></div>
    </div>
  </article>
}
