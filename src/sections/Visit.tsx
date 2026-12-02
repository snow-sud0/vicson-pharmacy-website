import { SectionReveal } from '../components/SectionReveal'
import { PHARMACY_ADDRESS } from '../config/site'

export function Visit() {
  const googleMapsUrl = 'https://www.google.com/maps/search/?api=1&query=Vicson+Pharmacy%2C+Uselu%2C+Lagos+Road%2C+beside+GT+Foods%2C+Benin+City%2C+Edo+State%2C+Nigeria'
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`Vicson Pharmacy, ${PHARMACY_ADDRESS}`)}`

  return <section className="visit section-pad" id="visit" aria-labelledby="location-title">
    <SectionReveal>
      <div className="location-layout">
        <div className="location-copy">
          <p className="eyebrow eyebrow-green">COME BY WHEN YOU NEED US</p>
          <h2 id="location-title">Find Us in<br />{' '}<em>Benin City.</em></h2>
          <p className="location-address">Vicson Pharmacy,<br />Uselu, Lagos Road,<br />beside GT Foods,<br />Benin City, Edo State, Nigeria.</p>
          <a className="button button-green" href={directionsUrl} target="_blank" rel="noreferrer">Get directions <span aria-hidden="true">↗</span></a>
          <a className="whatsapp-link" href="https://wa.me/2348133890901" target="_blank" rel="noreferrer">WhatsApp <span>+234 813 389 0901</span> ↗</a>
        </div>
        <a className="location-visual" href={googleMapsUrl} target="_blank" rel="noreferrer" aria-label="View Vicson Pharmacy on Google Maps">
          <span className="location-visual-art" aria-hidden="true">
            <svg className="location-route-art" viewBox="0 0 600 250" preserveAspectRatio="xMidYMid slice">
              <path d="M-35 200C76 179 121 71 236 80c106 8 143 116 256 92 61-13 87-56 143-95" fill="none" stroke="#cad7c6" strokeWidth="58" strokeLinecap="round" />
              <path d="M-35 200C76 179 121 71 236 80c106 8 143 116 256 92 61-13 87-56 143-95" fill="none" stroke="#f8f6f0" strokeWidth="43" strokeLinecap="round" />
              <path d="M-35 200C76 179 121 71 236 80c106 8 143 116 256 92 61-13 87-56 143-95" fill="none" stroke="#b3c5ad" strokeWidth="2" strokeDasharray="2 12" strokeLinecap="round" />
              <circle cx="302" cy="125" r="54" fill="#d7e2d2" />
              <path d="M302 63c-31 0-55 24-55 54 0 40 55 98 55 98s55-58 55-98c0-30-24-54-55-54Z" fill="#355844" />
              <circle cx="302" cy="116" r="16" fill="#f8f6f0" />
              <circle cx="302" cy="116" r="7" fill="#9caf9b" />
            </svg>
            <span className="location-art-caption"><span className="location-art-dot" /> Uselu · Benin City</span>
          </span>
          <span className="location-visual-details">
            <span className="location-visual-name">Vicson Pharmacy</span>
            <span className="location-visual-address">Uselu, Lagos Road, beside GT Foods,<br className="location-address-break" /> Benin City, Edo State, Nigeria.</span>
            <span className="location-visual-link">View on Google Maps <span aria-hidden="true">↗</span></span>
          </span>
        </a>
      </div>
    </SectionReveal>
  </section>
}
