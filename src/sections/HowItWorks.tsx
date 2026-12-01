import { SectionReveal } from '../components/SectionReveal'
import { ProcessStep, type ProcessStepData } from '../components/ProcessStep'

const steps: ProcessStepData[] = [
  { number: '01', title: 'Find What You Need', description: 'Browse the pharmacy’s product categories to identify what you would like to enquire about.' },
  { number: '02', title: 'Send an Enquiry', description: 'Use the Enquire button to submit your question through our official enquiry form.' },
  { number: '03', title: 'Hear From Our Team', description: 'Vicson Pharmacy staff will review your enquiry and respond to help you.' },
]

export function HowItWorks() {
  return <section className="how-it-works section-pad" id="how-it-works" aria-labelledby="how-title">
    <SectionReveal>
      <div className="how-heading"><p className="eyebrow eyebrow-green">A SIMPLE PLACE TO START</p><h2 id="how-title">Getting What You Need<br /><em>Starts With an Enquiry.</em></h2><p>Tell us what you’re looking for and our team will take it from there.</p></div>
    </SectionReveal>
    <div className="process-steps" data-reveal-group>{steps.map((step) => <ProcessStep key={step.number} step={step} />)}</div>
    <p className="stock-note"><span aria-hidden="true">i</span> Product availability is confirmed by our team after a physical shelf check.</p>
  </section>
}
