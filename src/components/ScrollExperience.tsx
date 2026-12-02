import { useRef, type PropsWithChildren } from 'react'
import { useGSAP } from '@gsap/react'
import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger, useGSAP)

export function ScrollExperience({ children }: PropsWithChildren) {
  const scope = useRef<HTMLDivElement>(null)

  useGSAP(() => {
    const lenis = new Lenis({
      autoRaf: false,
      anchors: { offset: 0 },
      respectReducedMotion: true,
      smoothWheel: true,
    })
    const syncScroll = () => ScrollTrigger.update()
    const tick = (time: number) => lenis.raf(time * 1000)

    lenis.on('scroll', syncScroll)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)

    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const hero = document.querySelector<HTMLElement>('.hero')
      const heroBackdrop = hero?.querySelector<HTMLElement>('.hero-video, .hero-poster')
      if (hero && heroBackdrop) {
        gsap.fromTo(heroBackdrop, { scale: 1.04, yPercent: -2 }, {
          scale: 1.1,
          yPercent: 4,
          ease: 'none',
          scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 0.6 },
        })
      }

      gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((element) => {
        gsap.fromTo(element, { opacity: 0, y: 26 }, {
          opacity: 1,
          y: 0,
          duration: 0.78,
          ease: 'power3.out',
          scrollTrigger: { trigger: element, start: 'top 86%', once: true },
        })
      })

      gsap.utils.toArray<HTMLElement>('[data-reveal-group]').forEach((group) => {
        const items = Array.from(group.children)
        if (!items.length) return
        gsap.fromTo(items, { opacity: 0, y: 24 }, {
          opacity: 1,
          y: 0,
          duration: 0.72,
          stagger: 0.11,
          ease: 'power3.out',
          scrollTrigger: { trigger: group, start: 'top 84%', once: true },
        })
      })

      gsap.utils.toArray<HTMLElement>('[data-progressive-steps]').forEach((group) => {
        const items = Array.from(group.children)
        if (!items.length) return

        gsap.set(items, { autoAlpha: 0, y: 22 })
        gsap.to(items, {
          autoAlpha: 1,
          y: 0,
          duration: 0.32,
          stagger: 0.18,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: group,
            start: 'top 86%',
            end: () => `bottom ${window.matchMedia('(max-width: 600px)').matches ? '64%' : '58%'}`,
            scrub: true,
            invalidateOnRefresh: true,
          },
        })
      })

      const servicesSection = scope.current?.querySelector<HTMLElement>('#services')
      const servicesPin = servicesSection?.querySelector<HTMLElement>('[data-services-pin]')
      const serviceDeck = servicesSection?.querySelector<HTMLElement>('[data-service-deck]')
      const serviceCards = serviceDeck
        ? gsap.utils.toArray<HTMLElement>('.service-card', serviceDeck)
        : []

      if (servicesSection && servicesPin && serviceDeck && serviceCards.length === 4) {
        servicesSection.classList.add('services--deck-active')
        gsap.set(serviceCards, {
          zIndex: (index) => serviceCards.length - index,
          x: 0,
          y: (index) => index * 9,
          scale: (index) => 1 - index * 0.035,
          rotation: (index) => index % 2 === 0 ? 0 : 1.2,
          autoAlpha: 1,
          transformOrigin: '50% 90%',
        })

        const deckTimeline = gsap.timeline({
          scrollTrigger: {
            trigger: servicesSection,
            pin: servicesPin,
            start: 'top top',
            end: () => `+=${window.innerHeight * 3.5}`,
            scrub: 0.65,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            pinSpacing: true,
          },
        })

        serviceCards.slice(0, -1).forEach((card, index) => {
          const direction = card.dataset.entrySide === 'left' ? -1 : 1
          const exitStart = index
          const exitDuration = 1

          deckTimeline.to(card, {
            x: () => direction * (window.innerWidth * 0.72 + card.offsetWidth * 0.6),
            y: -18,
            rotation: direction * 7,
            scale: 0.96,
            duration: exitDuration,
            ease: 'none',
          }, exitStart)

          const nextCard = serviceCards[index + 1]
          if (nextCard) {
            deckTimeline.to(nextCard, {
              y: 0,
              scale: 1,
              rotation: 0,
              duration: exitDuration,
              ease: 'none',
            }, exitStart)
          }
        })

        deckTimeline.to({}, { duration: 0.45 })

        return () => servicesSection.classList.remove('services--deck-active')
      }

      gsap.utils.toArray<HTMLElement>('[data-image-reveal]').forEach((panel) => {
        const image = panel.querySelector<HTMLElement>('.service-card-image, .media-fallback, .delivery-visual-art, .pharmacy-image-art')
        if (!image) return
        gsap.fromTo(image, { scale: 1.045 }, {
          scale: 1,
          duration: 1.1,
          ease: 'power2.out',
          scrollTrigger: { trigger: panel, start: 'top 84%', once: true },
        })
      })
    }, scope)

    return () => {
      media.revert()
      lenis.off('scroll', syncScroll)
      gsap.ticker.remove(tick)
      lenis.destroy()
    }
  }, { scope })

  return <div className="site-shell" ref={scope}>{children}</div>
}
