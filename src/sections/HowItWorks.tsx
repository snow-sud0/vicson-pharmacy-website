import { SectionReveal } from '../components/SectionReveal'
import { ProcessStep, type ProcessStepData } from '../components/ProcessStep'

const steps: ProcessStepData[] = [
  { number: '01', title: 'Find What You Need', description: 'Review the services on this page, then decide what you would like to ask about.' },
  { number: '02', title: 'Get in Touch', description: 'Use the Enquire button to find our contact details and location, then contact or visit Vicson Pharmacy to make your enquiry.' },
  { number: '03', title: 'Ask Our Team', description: 'Our team can help with product availability and pharmacy information.' },
]

export function HowItWorks() {
  return <section className="how-it-works section-pad" id="how-it-works" aria-labelledby="how-title">
    <SectionReveal>
      <div className="how-heading"><p className="eyebrow eyebrow-green">A SIMPLE PLACE TO START</p><h2 id="how-title">Getting What You Need<br />{' '}<em>Starts With an Enquiry.</em></h2><p>Use the Enquire button to find our contact details and location.</p></div>
    </SectionReveal>
    <div className="process-steps" data-reveal-group>{steps.map((step) => <ProcessStep key={step.number} step={step} />)}</div>
    <p className="stock-note"><span aria-hidden="true">i</span> Product availability is confirmed by our team after a physical shelf check.</p>
  </section>
}
