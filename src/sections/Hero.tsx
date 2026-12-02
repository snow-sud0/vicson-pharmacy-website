import { useLayoutEffect, useRef, useState } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap } from 'gsap'
import { ENQUIRY_FORM_URL } from '../config/site'
import { siteVideos } from '../config/media'

type HeroProps = { videoSrc?: string }

export function Hero({ videoSrc = siteVideos.hero }: HeroProps) {
  const heroRef = useRef<HTMLElement>(null)
  const [videoUnavailable, setVideoUnavailable] = useState(false)
  const [videoReady, setVideoReady] = useState(false)
  const posterSrc = siteVideos.heroPoster
  const reduceMotion = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const preloadedVideo = typeof document !== 'undefined'
    ? document.getElementById('hero-video-preload') as HTMLVideoElement | null
    : null
  const canAdoptPreloadedVideo = Boolean(videoSrc === siteVideos.hero && preloadedVideo?.getAttribute('src') === videoSrc)

  useLayoutEffect(() => {
    if (!canAdoptPreloadedVideo || reduceMotion || !preloadedVideo || !heroRef.current) return
    const hero = heroRef.current
    const shade = hero.querySelector('.hero-shade')
    const revealVideo = () => {
      setVideoReady(true)
      preloadedVideo.classList.add('is-ready')
    }
    const onPlaying = () => {
      if (typeof preloadedVideo.requestVideoFrameCallback === 'function') {
        preloadedVideo.requestVideoFrameCallback(revealVideo)
      } else {
        revealVideo()
      }
    }
    const onError = () => setVideoUnavailable(true)

    preloadedVideo.className = 'hero-video'
    preloadedVideo.removeAttribute('style')
    if (shade) hero.insertBefore(preloadedVideo, shade)
    preloadedVideo.addEventListener('playing', onPlaying)
    preloadedVideo.addEventListener('error', onError)

    if (!preloadedVideo.paused && preloadedVideo.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
      onPlaying()
    } else {
      void preloadedVideo.play().catch(() => undefined)
    }

    return () => {
      preloadedVideo.removeEventListener('playing', onPlaying)
      preloadedVideo.removeEventListener('error', onError)
    }
  }, [canAdoptPreloadedVideo, preloadedVideo, reduceMotion, videoSrc])

  useGSAP(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduceMotion) return
    gsap.fromTo('.hero-word', { autoAlpha: 0, y: 18 }, {
      autoAlpha: 1,
      y: 0,
      duration: 0.72,
      stagger: 0.075,
      delay: 0.08,
      ease: 'power3.out',
      onComplete: () => gsap.set('.hero-word', { clearProps: 'transform,opacity,visibility' }),
    })
    gsap.fromTo('.hero-intro, .hero-copy, .hero-actions', { opacity: 0, y: 16 }, {
      opacity: 1,
      y: 0,
      duration: 0.8,
      stagger: 0.12,
      delay: 0.18,
      ease: 'power3.out',
    })
  }, { scope: heroRef })

  return <section className="hero" id="home" aria-labelledby="hero-title" ref={heroRef}>
    {posterSrc && <div className="hero-poster" style={{ backgroundImage: `url(${posterSrc})` }} aria-hidden="true" />}
    {videoSrc && !reduceMotion && !videoUnavailable && !canAdoptPreloadedVideo && <video className={`hero-video${videoReady ? ' is-ready' : ''}`} autoPlay muted loop playsInline preload="auto" {...(posterSrc ? { poster: posterSrc } : {})} aria-hidden="true" onPlaying={() => setVideoReady(true)} onError={() => setVideoUnavailable(true)}><source src={videoSrc} type="video/mp4" /></video>}
    <div className="hero-shade" />
    <div className="hero-content">
      <p className="eyebrow hero-intro">YOUR NEIGHBOURHOOD PHARMACY <span aria-hidden="true">·</span> BENIN CITY</p>
      <h1 id="hero-title" className="hero-title"><span className="hero-phrase hero-phrase--first"><span className="hero-word">Care</span>{' '}<span className="hero-word">that</span>{' '}<span className="hero-word">feels</span></span>{' '}<em className="hero-phrase hero-phrase--last"><span className="hero-word">Closer</span>{' '}<span className="hero-word">to</span>{' '}<span className="hero-word">home</span></em></h1>
      <p className="hero-copy">A warm welcome and thoughtful pharmacy care, right here in our community.</p>
      <div className="hero-actions"><a className="button button-light" href={ENQUIRY_FORM_URL}>Enquire with us</a><a className="hero-explore" href="#about">Explore Vicson</a></div>
    </div>
    <div className="hero-note"><span className="status-dot" /> Uselu, Benin City</div>
    <a className="scroll-cue" href="#about" aria-label="Scroll to explore"><span>SCROLL TO EXPLORE</span><i aria-hidden="true" /></a>
  </section>
}
