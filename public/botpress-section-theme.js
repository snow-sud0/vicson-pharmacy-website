(() => {
  const sections = [
    { id: 'home', color: '#2f473a' },
    { id: 'about', color: '#31523f' },
    { id: 'services', color: '#34483a' },
    { id: 'how-it-works', color: '#5c6a60' },
    { id: 'delivery', color: '#31523f' },
    { id: 'pharmacy-about', color: '#34483a' },
    { id: 'opening-hours', color: '#425347' },
    { id: 'visit', color: '#5c6a60' },
    { id: 'faq', color: '#31523f' },
    { id: 'contact', color: '#34483a' },
    { id: 'site-footer', color: '#536157' },
  ];

  let initialized = false;
  let currentSection = 'home';
  let currentColor = sections[0].color;
  let animationFrame = 0;
  let observer;
  const intersecting = new Map();

  const hexToRgb = (hex) => hex.match(/[\da-f]{2}/gi).map((channel) => Number.parseInt(channel, 16));
  const rgbToHex = (rgb) => `#${rgb.map((channel) => Math.round(channel).toString(16).padStart(2, '0')).join('')}`;

  function setColor(color, animate = true) {
    if (!initialized || color === currentColor) return;
    cancelAnimationFrame(animationFrame);
    const start = hexToRgb(currentColor);
    const end = hexToRgb(color);
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const duration = animate && !reducedMotion ? 300 : 0;
    if (!duration) {
      currentColor = color;
      window.botpress.config({ configuration: { color } });
      return;
    }
    const startedAt = performance.now();
    let lastStep = -1;
    const steps = 10;
    const update = (now) => {
      const progress = Math.min((now - startedAt) / duration, 1);
      const step = Math.min(Math.round(progress * steps), steps);
      if (step !== lastStep) {
        const eased = (step / steps) * (2 - step / steps);
        currentColor = rgbToHex(start.map((channel, index) => channel + (end[index] - channel) * eased));
        window.botpress.config({ configuration: { color: currentColor } });
        lastStep = step;
      }
      if (progress < 1) animationFrame = requestAnimationFrame(update);
      else currentColor = color;
    };
    animationFrame = requestAnimationFrame(update);
  }

  function setSection(id) {
    if (!id || id === currentSection) return;
    const section = sections.find((item) => item.id === id);
    if (!section) return;
    currentSection = id;
    setColor(section.color);
  }

  function chooseCenterSection() {
    const center = window.innerHeight / 2;
    const candidates = [...intersecting.entries()]
      .filter(([, rect]) => rect.top <= center && rect.bottom >= center)
      .sort((a, b) => (a[1].bottom - a[1].top) - (b[1].bottom - b[1].top));
    if (candidates.length) {
      setSection(candidates[0][0]);
      return;
    }
    const nearest = [...intersecting.entries()].sort((a, b) => {
      const distance = (rect) => Math.min(Math.abs(rect.top - center), Math.abs(rect.bottom - center));
      return distance(a[1]) - distance(b[1]);
    })[0];
    if (nearest) setSection(nearest[0]);
  }

  function observeSections() {
    const elements = sections.map(({ id }) => document.getElementById(id)).filter(Boolean);
    if (!elements.length || !('IntersectionObserver' in window)) return;
    observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) intersecting.set(entry.target.id, entry.boundingClientRect);
        else intersecting.delete(entry.target.id);
      }
      chooseCenterSection();
    }, { rootMargin: '-42% 0px -42% 0px', threshold: 0 });
    elements.forEach((element) => observer.observe(element));
  }

  function onInitialized() {
    if (initialized) return;
    initialized = true;
    window.botpress.config({ configuration: { color: currentColor, themeMode: 'light', variant: 'soft', fontFamily: 'inter', headerVariant: 'glass' } });
    observeSections();
  }

  let attempts = 0;
  const waitForBotpress = () => {
    if (window.botpress?.on) {
      window.botpress.on('webchat:initialized', onInitialized);
      return;
    }
    if (attempts++ < 240) window.setTimeout(waitForBotpress, 50);
  };
  waitForBotpress();
})();
