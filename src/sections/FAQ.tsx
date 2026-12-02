import { SectionReveal } from '../components/SectionReveal'
import { FAQItem, type FAQEntry } from '../components/FAQItem'

const questions: FAQEntry[] = [
  { question: 'What time does Vicson Pharmacy open?', answer: 'Monday to Saturday, we open from 7:00 AM to 9:00 PM. On Sundays, we open from 2:00 PM to 6:00 PM.' },
  { question: 'Where is Vicson Pharmacy located?', answer: 'We are located at Uselu, Lagos Road, beside GT Foods, Benin City, Edo State, Nigeria.' },
  { question: 'Do you offer delivery?', answer: 'Yes. We offer delivery within Benin City. Contact our team to enquire about delivery arrangements.' },
  { question: 'Do you sell baby products?', answer: 'Yes. Vicson Pharmacy offers baby products. Contact us to ask about a specific item.' },
  { question: 'How can I check whether a medicine is available?', answer: 'Contact Vicson Pharmacy on WhatsApp or visit us to check availability. Our team confirms stock after a physical shelf check.' },
  { question: 'Can I ask the website which medicine to take for my symptoms?', answer: 'No. This website cannot diagnose conditions, prescribe or recommend medicines, or provide dosage instructions. Please seek advice from a healthcare professional.' },
  { question: 'How can I contact Vicson Pharmacy?', answer: 'You can contact us on WhatsApp at +234 813 389 0901 or visit the pharmacy in Uselu, Benin City.' },
]

export function FAQ() {
  return <section className="faq-section section-pad" id="faq" aria-labelledby="faq-title"><SectionReveal className="faq-layout"><div className="faq-heading"><p className="eyebrow eyebrow-green">A FEW HELPFUL ANSWERS</p><h2 id="faq-title">A Few Things You<br />{' '}<em>Might Want to Know.</em></h2><p>Need a little more help? Our team is happy to hear from you.</p></div><div className="faq-list">{questions.map((item, index) => <FAQItem item={item} index={index} key={item.question} />)}</div></SectionReveal></section>
}
