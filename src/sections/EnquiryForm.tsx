import { useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { ENQUIRY_API_URL } from '../config/site'
import { SectionReveal } from '../components/SectionReveal'

type EnquiryValues = {
  name: string
  email: string
  phone: string
  business: string
  message: string
  website: string
}

const emptyEnquiry: EnquiryValues = {
  name: '',
  email: '',
  phone: '',
  business: '',
  message: '',
  website: '',
}

export function EnquiryForm() {
  const [values, setValues] = useState<EnquiryValues>(emptyEnquiry)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null)
  const submittingRef = useRef(false)
  const formRef = useRef<HTMLFormElement>(null)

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
      const response = await fetch(ENQUIRY_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: values.name.trim(),
          email: values.email.trim(),
          phone: values.phone.trim(),
          business: values.business.trim(),
          message: values.message.trim() || 'General enquiry',
          website: values.website,
        }),
      })

      const result = await response.json().catch(() => null)
      if (!response.ok || result?.ok !== true) throw new Error('The server did not confirm delivery')

      setValues(emptyEnquiry)
      setFeedback({ type: 'success', message: "Thanks, we'll be in touch" })
    } catch {
      setFeedback({
        type: 'error',
        message: 'We couldn’t send your message. Your details are still here. Please try again.',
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
        <p>Send a message to Vicson Pharmacy and our team will get back to you shortly.</p>
      </div>
      <div className="enquiry-card">
        <form ref={formRef} className="enquiry-form" onSubmit={handleSubmit}>
          <div aria-hidden="true" style={{position:'absolute',left:'-10000px',width:1,height:1,overflow:'hidden'}}>
            <label htmlFor="enquiry-website">Leave this field empty</label>
            <input id="enquiry-website" name="website" value={values.website} onChange={handleChange} tabIndex={-1} autoComplete="off" />
          </div>
          <label className="enquiry-field">
            <span>Name <span aria-hidden="true">*</span></span>
            <input autoComplete="name" name="name" value={values.name} onChange={handleChange} required disabled={isSubmitting} />
          </label>
          <label className="enquiry-field">
            <span>Email <span aria-hidden="true">*</span></span>
            <input autoComplete="email" name="email" type="email" value={values.email} onChange={handleChange} required disabled={isSubmitting} />
          </label>
          <label className="enquiry-field">
            <span>Phone (optional)</span>
            <input autoComplete="tel" name="phone" type="tel" value={values.phone} onChange={handleChange} disabled={isSubmitting} />
          </label>
          <label className="enquiry-field">
            <span>Business (optional)</span>
            <input autoComplete="organization" name="business" value={values.business} onChange={handleChange} disabled={isSubmitting} />
          </label>
          <label className="enquiry-field enquiry-message-field">
            <span>Message (optional)</span>
            <textarea name="message" rows={5} value={values.message} onChange={handleChange} disabled={isSubmitting} />
          </label>
          <div className="enquiry-submit-row">
            <button className="button button-green enquiry-submit" type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Sending…' : 'Send Enquiry'}
            </button>
            {isSubmitting && <span className="enquiry-submit-status" role="status">Sending your enquiry…</span>}
          </div>
          {feedback && <div className={`enquiry-feedback enquiry-feedback-${feedback.type}`} role={feedback.type === 'error' ? 'alert' : 'status'}><p>{feedback.message}</p>{feedback.type === 'error' && <button className="section-link" type="button" onClick={() => formRef.current?.requestSubmit()}>Try again</button>}</div>}
        </form>
      </div>
    </SectionReveal>
  </section>
}
