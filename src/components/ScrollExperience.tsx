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
      anchors: { offset: -86 },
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
        gsap.fromTo(element, { autoAlpha: 0, y: 26 }, {
          autoAlpha: 1,
          y: 0,
          duration: 0.78,
          ease: 'power3.out',
          scrollTrigger: { trigger: element, start: 'top 86%', once: true },
        })
      })

      gsap.utils.toArray<HTMLElement>('[data-reveal-group]').forEach((group) => {
        const items = Array.from(group.children)
        if (!items.length) return
        gsap.fromTo(items, { autoAlpha: 0, y: 24 }, {
          autoAlpha: 1,
          y: 0,
          duration: 0.72,
          stagger: 0.11,
          ease: 'power3.out',
          scrollTrigger: { trigger: group, start: 'top 84%', once: true },
        })
      })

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
