import { PHARMACY_ADDRESS, siteNavigation } from '../config/site'

export function Footer() {
  return <footer className="site-footer" id="site-footer">
    <div className="footer-main"><div className="footer-brand-column"><a className="brand footer-brand" href="#home" aria-label="Vicson Pharmacy home"><span className="brand-name">Vicson</span><span className="brand-divider" aria-hidden="true" /><span className="brand-descriptor">Pharmacy</span></a><p>A community pharmacy serving everyday needs in Uselu, Benin City.</p></div>
      <div className="footer-column"><span className="footer-label">EXPLORE</span><nav aria-label="Footer navigation">{siteNavigation.map((item) => <a key={item.href} href={item.href}>{item.label}</a>)}</nav></div>
      <div className="footer-column"><span className="footer-label">FIND US</span><p>Uselu, Lagos Road,<br />beside GT Foods,<br />Benin City, Edo State, Nigeria.</p><a href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`Vicson Pharmacy, ${PHARMACY_ADDRESS}`)}`} target="_blank" rel="noreferrer">Get directions</a></div>
      <div className="footer-column"><span className="footer-label">OPENING HOURS</span><p>Mon–Sat&nbsp;&nbsp; 7:00 AM–9:00 PM<br />Sunday&nbsp;&nbsp; 2:00 PM–6:00 PM</p><a href="https://wa.me/2348133890901" target="_blank" rel="noreferrer">WhatsApp · +234 813 389 0901</a></div>
    </div><div className="footer-bottom"><span>Copyright {new Date().getFullYear()} Vicson Pharmacy</span><span>Care, close to home.</span></div>
  </footer>
}
