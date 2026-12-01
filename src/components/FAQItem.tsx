import { useState } from 'react'

export type FAQEntry = { question: string; answer: string }

export function FAQItem({ item, index }: { item: FAQEntry; index: number }) {
  const [open, setOpen] = useState(false)
  const panelId = `faq-answer-${index + 1}`
  return <article className={`faq-item${open ? ' is-open' : ''}`}>
    <h3><button className="faq-question" type="button" aria-expanded={open} aria-controls={panelId} onClick={() => setOpen((value) => !value)}><span className="faq-number">{String(index + 1).padStart(2, '0')}</span><span>{item.question}</span><i aria-hidden="true">{open ? '−' : '+'}</i></button></h3>
    <div id={panelId} className={`faq-answer-wrap${open ? ' is-open' : ''}`} aria-hidden={!open} inert={!open}><div className="faq-answer-inner"><p className="faq-answer">{item.answer}</p></div></div>
  </article>
}
