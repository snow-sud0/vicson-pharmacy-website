import { Header } from './components/Header'
import { Hero } from './sections/Hero'
import { About } from './sections/About'
import { Services } from './sections/Services'
import { HowItWorks } from './sections/HowItWorks'
import { Delivery } from './sections/Delivery'
import { PharmacyAbout } from './sections/PharmacyAbout'
import { OpeningHours } from './sections/OpeningHours'
import { Visit } from './sections/Visit'
import { FAQ } from './sections/FAQ'
import { Contact } from './sections/Contact'
import { EnquiryForm } from './sections/EnquiryForm'
import { Footer } from './components/Footer'
import { ScrollExperience } from './components/ScrollExperience'

export default function App() {
  return <ScrollExperience>
    <a className="skip-link" href="#main-content">Skip to content</a>
    <Header />
    <main id="main-content">
      <Hero />
      <About />
      <Services />
      <HowItWorks />
      <Delivery />
      <PharmacyAbout />
      <OpeningHours />
      <Visit />
      <FAQ />
      <Contact />
      <EnquiryForm />
    </main>
    <Footer />
  </ScrollExperience>
}
