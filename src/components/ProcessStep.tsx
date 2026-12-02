export type ProcessStepData = { number: string; title: string; description: string }

export function ProcessStep({ step }: { step: ProcessStepData }) {
  return <article className="process-step">
    <div className="process-step-marker"><span>{step.number}</span><i aria-hidden="true" /></div>
    <h3>{step.title}</h3>
    <p className="process-step-copy">{step.description}</p>
  </article>
}
