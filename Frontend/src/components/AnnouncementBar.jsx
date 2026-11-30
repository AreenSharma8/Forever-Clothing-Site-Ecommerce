import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FREE_SHIPPING_MIN } from '../assets/shipping';

const ROTATE_MS = 4000;
const CLOSED_KEY = 'dealsClosedAt';
const REAPPEAR_MS = 5 * 60 * 1000; // closed bar comes back after 5 minutes

// Cyber Monday runs for the whole of 1 Dec 2026 (shopper's local time).
const CYBER_MONDAY_START = new Date(2026, 11, 1);
const CYBER_MONDAY_END = new Date(2026, 11, 2);

const icon = (paths) => (
  <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {paths}
  </svg>
);
const TruckIcon = icon(<><path d="M3 6h11v10H3zM14 9h4l3 3v4h-7" /><circle cx="7" cy="17.5" r="1.8" /><circle cx="17.5" cy="17.5" r="1.8" /></>);
const TagIcon = icon(<><path d="M3 12V4h8l10 10-8 8z" /><circle cx="7.5" cy="8.5" r="1.3" /></>);
const GiftIcon = icon(<><rect x="3" y="9" width="18" height="5" rx="1" /><path d="M5 14v6h14v-6M12 9v11M12 9c-1.5-3-5-3-5-1s3 1 5 1zM12 9c1.5-3 5-3 5-1s-3 1-5 1z" /></>);
const BoltIcon = icon(<path d="M13 3 5 14h6l-1 7 8-11h-6z" />);

const buildMessages = (now) => {
  const list = [];
  if (now >= CYBER_MONDAY_START && now < CYBER_MONDAY_END) {
    list.push({
      key: 'cyber-monday',
      badge: 'Cyber Monday',
      icon: BoltIcon,
      text: (
        <>
          <b className="font-semibold sm:hidden">10% off everything</b>
          <b className="hidden font-semibold sm:inline">10% off on all products</b>
          <span className="hidden md:inline"> · today only, 1 Dec</span>
        </>
      ),
      cta: { to: '/collection', label: 'Shop now' },
    });
  }
  list.push(
    {
      key: 'free-delivery',
      icon: TruckIcon,
      text: <>Free delivery on orders of <b className="font-semibold">₹{FREE_SHIPPING_MIN.toLocaleString('en-IN')}+</b></>,
    },
    {
      key: 'first-order',
      icon: GiftIcon,
      text: <><b className="font-semibold">15% off</b> your first purchase</>,
    },
    {
      key: 'season-sale',
      icon: TagIcon,
      text: <>End of Season Sale · <b className="font-semibold">up to 50% off</b></>,
      cta: { to: '/collection', label: 'Explore' },
    },
  );
  return list;
};

const Chevron = ({ dir }) => (
  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={dir === 'left' ? 'm15 18-6-6 6-6' : 'm9 18 6-6-6-6'} />
  </svg>
);

const AnnouncementBar = () => {
  const messages = useMemo(() => buildMessages(new Date()), []);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(() => {
    const closedAt = Number(sessionStorage.getItem(CLOSED_KEY));
    return !closedAt || Date.now() - closedAt > REAPPEAR_MS;
  });

  useEffect(() => {
    if (paused || messages.length < 2) return undefined;
    const timer = setTimeout(() => setIndex(i => (i + 1) % messages.length), ROTATE_MS);
    return () => clearTimeout(timer);
  }, [index, paused, messages.length]);

  if (!visible) return null;

  const go = (step) => setIndex(i => (i + step + messages.length) % messages.length);
  const close = () => {
    setVisible(false);
    sessionStorage.setItem(CLOSED_KEY, String(Date.now()));
  };

  return (
    <div
      role="region"
      aria-label="Offers"
      className="relative bg-[#1c1917] text-white"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="mx-auto flex h-10 items-center gap-2 px-2 sm:px-4">
        {/* Spacer matching the close button so the message stays centred */}
        <span className="h-7 w-7 shrink-0" aria-hidden="true" />
        <button
          type="button"
          onClick={() => go(-1)}
          aria-label="Previous offer"
          className="hidden sm:grid h-7 w-7 shrink-0 place-items-center rounded-full !bg-transparent !text-white/60 hover:!text-white hover:!bg-white/10"
        >
          <Chevron dir="left" />
        </button>

        {/* Messages slide up: the current one in place, the previous above, the rest below. */}
        <div className="relative h-full flex-1 overflow-hidden" aria-live={paused ? 'polite' : 'off'}>
          {messages.map((m, i) => {
            const state = i === index ? 'translate-y-0 opacity-100' : i === (index - 1 + messages.length) % messages.length ? '-translate-y-full opacity-0' : 'translate-y-full opacity-0';
            return (
              <div
                key={m.key}
                aria-hidden={i !== index}
                className={`absolute inset-0 flex items-center justify-center gap-2 px-1 text-[13px] sm:text-sm transition-all duration-500 ease-out motion-reduce:transition-none ${state}`}
              >
                {m.badge && (
                  <span className="shrink-0 rounded bg-secondary px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white sm:text-[11px]">
                    {m.badge}
                  </span>
                )}
                <span className={m.badge ? 'hidden text-amber-300 sm:inline' : 'text-white/70'}>{m.icon}</span>
                <span className="truncate">{m.text}</span>
                {m.cta && (
                  <Link
                    to={m.cta.to}
                    tabIndex={i === index ? 0 : -1}
                    className="shrink-0 font-semibold !text-white underline decoration-white/40 underline-offset-4 hover:decoration-white"
                  >
                    {m.cta.label}
                  </Link>
                )}
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => go(1)}
          aria-label="Next offer"
          className="hidden sm:grid h-7 w-7 shrink-0 place-items-center rounded-full !bg-transparent !text-white/60 hover:!text-white hover:!bg-white/10"
        >
          <Chevron dir="right" />
        </button>

        <button
          type="button"
          onClick={close}
          aria-label="Close offers bar"
          className="grid h-7 w-7 shrink-0 place-items-center rounded-full !bg-transparent !text-white/60 hover:!text-white hover:!bg-white/10"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      </div>
    </div>
  );
};

export default AnnouncementBar;
