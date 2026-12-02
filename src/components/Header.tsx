import { useEffect, useRef, useState } from 'react'
import { ENQUIRY_FORM_URL, headerNavigation } from '../config/site'

export function Header() {
  const [isScrolled, setIsScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLElement>(null)
  const toggleRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const update = () => setIsScrolled(window.scrollY > 24)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])

  useEffect(() => {
    if (!menuOpen) return
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setMenuOpen(false)
      toggleRef.current?.focus()
    }
    const closeOnOutsidePointer = (event: PointerEvent) => {
      if (event.target instanceof Node && !menuRef.current?.contains(event.target) && !toggleRef.current?.contains(event.target)) {
        setMenuOpen(false)
      }
    }
    window.addEventListener('keydown', closeOnEscape)
    document.addEventListener('pointerdown', closeOnOutsidePointer)
    return () => {
      window.removeEventListener('keydown', closeOnEscape)
      document.removeEventListener('pointerdown', closeOnOutsidePointer)
    }
  }, [menuOpen])

  const closeMenu = () => setMenuOpen(false)
  const navigateFromMenu = (href: string) => {
    setMenuOpen(false)
    window.requestAnimationFrame(() => {
      const heading = document.querySelector<HTMLElement>(`${href} h1, ${href} h2`)
      heading?.setAttribute('tabindex', '-1')
      heading?.focus({ preventScroll: true })
    })
  }
  return <header className={`site-header${isScrolled ? ' is-scrolled' : ''}${menuOpen ? ' menu-open' : ''}`}>
    <a className="brand" href="#home" aria-label="Vicson Pharmacy home" onClick={closeMenu}><span className="brand-name">Vicson</span><span className="brand-divider" aria-hidden="true" /><span className="brand-descriptor">Pharmacy</span></a>
    <nav className="desktop-nav" aria-label="Main navigation">{headerNavigation.map((item) => <a key={item.href} href={item.href}>{item.label}</a>)}</nav>
    <a className="header-enquire" href={ENQUIRY_FORM_URL}>Enquire <span aria-hidden="true">↗</span></a>
    <button ref={toggleRef} className="menu-toggle" type="button" aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={menuOpen} aria-controls="mobile-navigation" onClick={() => setMenuOpen((open) => !open)}><span /><span /></button>
    <nav ref={menuRef} className="mobile-nav" id="mobile-navigation" aria-label="Mobile navigation" aria-hidden={!menuOpen}>
      {headerNavigation.map((item) => <a key={item.href} href={item.href} tabIndex={menuOpen ? 0 : -1} onClick={() => navigateFromMenu(item.href)}>{item.label}<span aria-hidden="true">↗</span></a>)}
      <a className="mobile-enquire" href={ENQUIRY_FORM_URL} tabIndex={menuOpen ? 0 : -1} onClick={() => navigateFromMenu(ENQUIRY_FORM_URL)}>Enquire <span aria-hidden="true">↗</span></a>
    </nav>
  </header>
}
