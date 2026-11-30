import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import heroSale from '../assets/p_img1.png';
import heroWinter from '../assets/p_img21.png';
import heroKids from '../assets/p_img9.png';
import heroWelcome from '../assets/p_img2_1.png';

// "Cinematic crossfade" hero: photos crossfade with a slow zoom, text rises in line by line,
// story-style progress bars show the time left. Pauses on hover / when the tab is hidden.
const SLIDE_MS = 5000;

const slides = [
  { tag: 'End of Season Sale', title: 'Up to 50% Off', subtitle: 'Tops, tees & everyday cotton favourites', cta: 'Shop the Sale', image: heroSale, color: '#B22222' },
  { tag: 'New In · Winterwear', title: 'Layer Up in Style', subtitle: 'Relaxed jackets & denim from ₹1,799', cta: 'Explore Winterwear', image: heroWinter, color: '#2f3e46' },
  { tag: 'Kids Collection', title: 'Little Looks, Big Smiles', subtitle: 'Comfy cotton for kids, starting ₹349', cta: 'Shop Kids', image: heroKids, color: '#c9752a' },
  { tag: 'Welcome Offer', title: '15% Off Your First Order', subtitle: 'Join Kana and save on your first purchase', cta: 'Start Shopping', image: heroWelcome, color: '#5b4b8a' },
];

const Hero = () => {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef(null);

  const goTo = (i) => setCurrent((i + slides.length) % slides.length);
  const next = () => goTo(current + 1);
  const prev = () => goTo(current - 1);

  // Auto-advance. Keeps the time left on the current slide when paused, so the timer
  // stays in step with the progress bar (which pauses via animation-play-state).
  const timing = useRef({ slide: 0, remaining: SLIDE_MS });
  useEffect(() => {
    if (timing.current.slide !== current) timing.current = { slide: current, remaining: SLIDE_MS };
    if (paused) return undefined;
    const startedAt = Date.now();
    const timer = setTimeout(() => setCurrent(c => (c + 1) % slides.length), timing.current.remaining);
    return () => {
      clearTimeout(timer);
      if (timing.current.slide === current) {
        timing.current.remaining = Math.max(0, timing.current.remaining - (Date.now() - startedAt));
      }
    };
  }, [current, paused]);

  // Pause while the browser tab is hidden so slides don't race ahead.
  useEffect(() => {
    const onVisibility = () => setPaused(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  const onTouchStart = (e) => { touchX.current = e.touches[0].clientX; };
  const onTouchEnd = (e) => {
    if (touchX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    if (Math.abs(dx) > 40) (dx < 0 ? next : prev)();
    touchX.current = null;
  };

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured offers"
      className="relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] w-screen overflow-hidden bg-neutral-900"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <div className="relative h-[480px] sm:h-[460px] md:h-[440px] lg:h-[540px] xl:h-[600px]">
        {slides.map((slide, i) => {
          const active = i === current;
          return (
            <div
              key={slide.title}
              aria-hidden={!active}
              className={`absolute inset-0 flex items-end md:items-center transition-opacity duration-[1100ms] ease-in-out ${active ? 'opacity-100 z-10' : 'opacity-0 z-0'}`}
              style={{ backgroundColor: slide.color }}
            >
              {/* Photo: full width on phones, right ~60% on tablet/desktop, slow zoom while active */}
              <div className="absolute inset-0 md:left-auto md:w-[60%] overflow-hidden">
                <img
                  src={slide.image}
                  alt=""
                  className={`h-full w-full object-cover object-top transition-transform duration-[7000ms] ease-out motion-reduce:transition-none ${active ? 'scale-100' : 'scale-110'}`}
                />
                {/* blend photo into the slide colour */}
                <div className="absolute inset-0 md:hidden" style={{ backgroundImage: `linear-gradient(0deg, ${slide.color} 30%, transparent 75%)` }} />
              </div>
              {/* Side blend sits outside the clipped photo box and starts 3px before it, so it covers
                  the 1px light seam the photo's edge leaves at fractional pixel positions. */}
              <div
                aria-hidden="true"
                className="absolute inset-y-0 hidden md:block pointer-events-none"
                style={{
                  left: 'calc(40% - 3px)',
                  width: 'calc(27% + 3px)',
                  backgroundImage: `linear-gradient(90deg, ${slide.color} 0, ${slide.color} 6px, transparent 100%)`,
                }}
              />

              {/* Copy */}
              <div className="relative z-10 w-full md:w-[52%] px-6 sm:px-[5vw] md:px-[7vw] lg:px-[9vw] pb-16 md:pb-0 text-white">
                {[
                  <span key="tag" className="block text-[11px] sm:text-xs font-bold uppercase tracking-[0.16em] opacity-90">{slide.tag}</span>,
                  <h1 key="title" className="mt-3 text-[34px] leading-[1.05] sm:text-5xl lg:text-6xl font-bold">{slide.title}</h1>,
                  <p key="sub" className="mt-3 text-base sm:text-lg lg:text-xl opacity-90">{slide.subtitle}</p>,
                  <Link
                    key="cta"
                    to="/collection"
                    tabIndex={active ? 0 : -1}
                    className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold !text-gray-900 shadow-sm transition-transform hover:-translate-y-0.5"
                  >
                    {slide.cta} <span aria-hidden="true">→</span>
                  </Link>,
                ].map((el, k) => (
                  <div
                    key={k}
                    className={`transition-all duration-700 ease-out motion-reduce:transition-none ${active ? 'translate-y-0 opacity-100' : 'translate-y-5 opacity-0'}`}
                    style={{ transitionDelay: active ? `${150 + k * 120}ms` : '0ms' }}
                  >
                    {el}
                  </div>
                ))}
              </div>
            </div>
          );
        })}

        {/* Arrows on desktop only (phones/tablets swipe) */}
        <button
          type="button"
          onClick={prev}
          aria-label="Previous slide"
          className="absolute left-3 md:left-5 top-1/2 z-20 hidden lg:grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full !bg-white/85 !text-gray-900 text-xl shadow-md hover:!bg-white"
        >
          ‹
        </button>
        <button
          type="button"
          onClick={next}
          aria-label="Next slide"
          className="absolute right-3 md:right-5 top-1/2 z-20 hidden lg:grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full !bg-white/85 !text-gray-900 text-xl shadow-md hover:!bg-white"
        >
          ›
        </button>

        {/* Story-style progress bars: the active bar fills over SLIDE_MS, then advances */}
        <div className="absolute bottom-6 left-6 right-6 sm:left-[5vw] sm:right-[5vw] md:left-[7vw] md:right-[7vw] lg:left-[9vw] lg:right-[9vw] z-20 flex gap-2">
          {slides.map((slide, i) => (
            <button
              key={slide.title}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`Go to slide ${i + 1}: ${slide.title}`}
              aria-current={i === current}
              className="relative h-1 flex-1 overflow-hidden rounded-full !bg-white/35 p-0"
            >
              <span
                key={i === current ? `active-${current}` : `idle-${i}`}
                className="absolute inset-0 origin-left rounded-full bg-white"
                style={
                  i === current
                    ? { animation: `hero-progress ${SLIDE_MS}ms linear forwards`, animationPlayState: paused ? 'paused' : 'running' }
                    : { transform: `scaleX(${i < current ? 1 : 0})` }
                }
              />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Hero;
