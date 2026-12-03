import { useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { CUSTOMER_ENQUIRY_WEBHOOK_URL } from '../config/site'
import { SectionReveal } from '../components/SectionReveal'

type EnquiryValues = {
  name: string
  email: string
  phone: string
  business: string
  message: string
}

const emptyEnquiry: EnquiryValues = {
  name: '',
  email: '',
  phone: '',
  business: '',
  message: '',
}

export function EnquiryForm() {
  const [values, setValues] = useState<EnquiryValues>(emptyEnquiry)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null)
  const submittingRef = useRef(false)

  function handleChange(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) {
    const { name, value } = event.currentTarget
    setValues((current) => ({ ...current, [name]: value }))
    setFeedback(null)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submittingRef.current || !event.currentTarget.reportValidity()) return

    submittingRef.current = true
    setIsSubmitting(true)
    setFeedback(null)

    try {
      if (!CUSTOMER_ENQUIRY_WEBHOOK_URL) {
        throw new Error('Enquiry delivery is not configured. Set VITE_ENQUIRY_WEBHOOK_URL in the website environment.')
      }

      const response = await fetch(CUSTOMER_ENQUIRY_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: values.name.trim(),
          email: values.email.trim(),
          phone: values.phone.trim(),
          business: values.business,
          message: values.message.trim(),
        }),
      })

      if (!response.ok) throw new Error(`Request failed with status ${response.status}`)

      setValues(emptyEnquiry)
      setFeedback({ type: 'success', message: 'Thank you. Your enquiry has been sent successfully.' })
    } catch (error) {
      setFeedback({
        type: 'error',
        message: error instanceof Error && error.message.startsWith('Enquiry delivery is not configured')
          ? 'Enquiry delivery is not configured. Set VITE_ENQUIRY_WEBHOOK_URL in the website environment, then try again. Your information is still here.'
          : 'We could not send your enquiry just now. Please check your connection and try again. Your information is still here.',
      })
    } finally {
      submittingRef.current = false
      setIsSubmitting(false)
    }
  }

  return <section className="enquiry-section section-pad" id="enquiry-form" aria-labelledby="enquiry-title">
    <SectionReveal className="enquiry-inner">
      <div className="enquiry-heading">
        <h2 id="enquiry-title">How can we help you?</h2>
        <p>Use this form for product enquiries, prices, availability and other pharmacy questions. Our team will get back to you shortly.</p>
      </div>
      <div className="enquiry-card">
        <form className="enquiry-form" onSubmit={handleSubmit}>
          <label className="enquiry-field">
            <span>Name <span aria-hidden="true">*</span></span>
            <input autoComplete="name" name="name" value={values.name} onChange={handleChange} required disabled={isSubmitting} />
          </label>
          <label className="enquiry-field">
            <span>Email <span aria-hidden="true">*</span></span>
            <input autoComplete="email" name="email" type="email" value={values.email} onChange={handleChange} required disabled={isSubmitting} />
          </label>
          <label className="enquiry-field">
            <span>Phone <span aria-hidden="true">*</span></span>
            <input autoComplete="tel" name="phone" type="tel" value={values.phone} onChange={handleChange} required disabled={isSubmitting} />
          </label>
          <label className="enquiry-field">
            <span>Business <span aria-hidden="true">*</span></span>
            <select name="business" value={values.business} onChange={handleChange} required disabled={isSubmitting}>
              <option value="" disabled>Select an option</option>
              <option value="Viscon pharmacy">Viscon pharmacy</option>
            </select>
          </label>
          <label className="enquiry-field enquiry-message-field">
            <span>Message</span>
            <textarea name="message" rows={5} value={values.message} onChange={handleChange} disabled={isSubmitting} />
          </label>
          <div className="enquiry-submit-row">
            <button className="button button-green enquiry-submit" type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Sending…' : 'Send Enquiry'}
            </button>
            {isSubmitting && <span className="enquiry-submit-status" role="status">Sending your enquiry…</span>}
          </div>
          {feedback && <p className={`enquiry-feedback enquiry-feedback-${feedback.type}`} role={feedback.type === 'error' ? 'alert' : 'status'}>{feedback.message}</p>}
        </form>
      </div>
    </SectionReveal>
  </section>
}
