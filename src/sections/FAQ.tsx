import { SectionReveal } from '../components/SectionReveal'
import { FAQItem, type FAQEntry } from '../components/FAQItem'

const questions: FAQEntry[] = [
  { question: 'What time does Vicson Pharmacy open?', answer: 'Monday to Saturday, we open from 7:00 AM to 9:00 PM. On Sundays, we open from 2:00 PM to 6:00 PM.' },
  { question: 'Where is Vicson Pharmacy located?', answer: 'We are located at Uselu, Lagos Road, beside GT Foods, Benin City, Edo State.' },
  { question: 'Do you offer delivery?', answer: 'Yes. We offer delivery within Benin City. Contact our team to enquire about delivery arrangements.' },
  { question: 'Do you sell baby products?', answer: 'Yes. We offer baby-care products and everyday essentials. Contact us to enquire about specific items.' },
  { question: 'How can I check whether a medicine is available?', answer: 'Submit an enquiry through our official enquiry form. Our staff will physically check the shelf before confirming availability.' },
  { question: 'Can I ask the website which medicine to take for my symptoms?', answer: 'Our website cannot diagnose conditions or recommend medicines. Please speak directly with our pharmacist for medical guidance.' },
  { question: 'How can I contact Vicson Pharmacy?', answer: 'You can contact us through WhatsApp at +234 813 389 0901 or submit an enquiry through our website.' },
]

export function FAQ() {
  return <section className="faq-section section-pad" id="faq" aria-labelledby="faq-title"><SectionReveal className="faq-layout"><div className="faq-heading"><p className="eyebrow eyebrow-green">A FEW HELPFUL ANSWERS</p><h2 id="faq-title">A Few Things You<br /><em>Might Want to Know.</em></h2><p>Need a little more help? Our team is happy to hear from you.</p></div><div className="faq-list">{questions.map((item, index) => <FAQItem item={item} index={index} key={item.question} />)}</div></SectionReveal></section>
}
