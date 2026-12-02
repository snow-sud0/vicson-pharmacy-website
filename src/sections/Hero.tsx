import { useRef, useState } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap } from 'gsap'
import { ENQUIRY_FORM_URL } from '../config/site'
import { siteVideos } from '../config/media'
import SplitText from '../components/react-bits/SplitText'

type HeroProps = { videoSrc?: string; posterSrc?: string }

export function Hero({ videoSrc = siteVideos.hero, posterSrc }: HeroProps) {
  const heroRef = useRef<HTMLElement>(null)
  const heroVideoRef = useRef<HTMLVideoElement>(null)
  const [videoUnavailable, setVideoUnavailable] = useState(false)
  const [videoPaused, setVideoPaused] = useState(true)
  useGSAP(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduceMotion) return
    gsap.fromTo('.hero-intro, .hero-copy, .hero-actions', { opacity: 0, y: 16 }, {
      opacity: 1,
      y: 0,
      duration: 0.8,
      stagger: 0.12,
      delay: 0.18,
      ease: 'power3.out',
    })
  }, { scope: heroRef })

  const reduceMotion = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const toggleVideoPlayback = () => {
    const video = heroVideoRef.current
    if (!video) return
    if (video.paused) {
      void video.play().catch(() => setVideoPaused(true))
    } else {
      video.pause()
    }
  }
  return <section className="hero" id="home" aria-labelledby="hero-title" ref={heroRef}>
    {posterSrc && <div className="hero-poster" style={{ backgroundImage: `url(${posterSrc})` }} aria-hidden="true" />}
    {videoSrc && !reduceMotion && !videoUnavailable && <video ref={heroVideoRef} className="hero-video" autoPlay muted loop playsInline preload="none" {...(posterSrc ? { poster: posterSrc } : {})} aria-hidden="true" onLoadedData={() => setVideoPaused(heroVideoRef.current?.paused ?? true)} onPlay={() => setVideoPaused(false)} onPause={() => setVideoPaused(true)} onError={() => setVideoUnavailable(true)}><source src={videoSrc} type="video/mp4" /></video>}
    <div className="hero-shade" />
    <div className="hero-content">
      <p className="eyebrow hero-intro">YOUR NEIGHBOURHOOD PHARMACY <span aria-hidden="true">·</span> BENIN CITY</p>
      <h1 id="hero-title" className="hero-title"><span className="hero-phrase hero-phrase--first"><SplitText text="Care that feels" className="hero-split" tag="span" textAlign="left" splitType="words" effect="rise" trigger="load" delay={75} duration={0.72} /></span>{' '}<em className="hero-phrase hero-phrase--last"><SplitText text="Closer to home" className="hero-split" tag="span" textAlign="left" splitType="words" effect="rise" trigger="load" delay={75} duration={0.72} /></em></h1>
      <p className="hero-copy">A warm welcome and thoughtful pharmacy care, right here in our community.</p>
      <div className="hero-actions"><a className="button button-light" href={ENQUIRY_FORM_URL}>Enquire with us <span aria-hidden="true">↗</span></a><a className="hero-explore" href="#about">Explore Vicson <span aria-hidden="true">↓</span></a></div>
    </div>
    <div className="hero-note"><span className="status-dot" /> Uselu, Benin City</div>
    {videoSrc && !reduceMotion && !videoUnavailable && <button className="hero-video-toggle" type="button" onClick={toggleVideoPlayback} aria-label={videoPaused ? 'Play background video' : 'Pause background video'}>{videoPaused ? 'Play video' : 'Pause video'}</button>}
    <a className="scroll-cue" href="#about" aria-label="Scroll to explore"><span>SCROLL TO EXPLORE</span><i aria-hidden="true" /></a>
  </section>
}
