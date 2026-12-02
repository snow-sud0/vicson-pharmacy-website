import { SectionReveal } from '../components/SectionReveal'

const hours = [
  ['Monday', '7:00 AM – 9:00 PM'], ['Tuesday', '7:00 AM – 9:00 PM'],
  ['Wednesday', '7:00 AM – 9:00 PM'], ['Thursday', '7:00 AM – 9:00 PM'],
  ['Friday', '7:00 AM – 9:00 PM'], ['Saturday', '7:00 AM – 9:00 PM'],
  ['Sunday', '2:00 PM – 6:00 PM'],
] as const

export function OpeningHours() {
  return <section className="opening-hours section-pad" id="opening-hours" aria-labelledby="hours-title">
    <SectionReveal className="hours-layout">
      <div className="hours-heading"><p className="eyebrow eyebrow-green">PLAN YOUR VISIT</p><h2 id="hours-title">We’re Here<br />{' '}<em>When You Need Us.</em></h2><p>Find a time that works for you. We look forward to welcoming you.</p><span className="hours-location"><i aria-hidden="true" /> USELU, BENIN CITY</span></div>
      <dl className="hours-list">{hours.map(([day, time]) => <div className={`hours-row${day === 'Sunday' ? ' hours-row-sunday' : ''}`} key={day}><dt>{day}</dt><dd>{time}</dd></div>)}</dl>
    </SectionReveal>
  </section>
}
