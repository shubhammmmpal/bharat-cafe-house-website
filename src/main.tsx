import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { AnimatePresence, motion, useScroll, useTransform } from 'motion/react';
import Lenis from 'lenis';
import './style.css';

const FPS = 24;
const FRAMES = 190;
const MAP_URL = 'https://maps.app.goo.gl/xJhaSc6SGTBV2VyN6';
const PHONE = '+919630015355';
const stockImages = {
  cafe: 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=1200&q=85',
  room: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1200&q=85',
  coffee: 'https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&w=1000&q=85',
  table: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1000&q=85',
  thali: 'https://images.unsplash.com/photo-1680993032090-1ef7ea9b51e5?auto=format&fit=crop&w=1400&q=85',
  fresh: 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=1000&q=85',
};

type MenuItem = { name: string; category: string; price: number; note: string; mark?: string };

const menuItems: MenuItem[] = [
  { name: 'Bharat Royal Thali', category: 'Bharat specials', price: 243, note: 'Paneer, seasonal vegetable, dal, rice, three rotis, salad, pickle, papad and a sweet.', mark: 'HOUSE FAVOURITE' },
  { name: 'Bharat Desi Thali', category: 'Bharat specials', price: 199, note: 'A comforting spread of vegetable sabzi, dal, rice, three rotis and salad.' },
  { name: 'Tandoori Paneer', category: 'North Indian', price: 203, note: 'A much-loved North Indian classic, prepared with paneer.' },
  { name: 'Soya Chaap', category: 'North Indian', price: 257, note: 'A hearty, satisfying favourite for the centre of the table.' },
  { name: 'Jain Crispy Corn', category: 'North Indian', price: 257, note: 'A crisp, shareable bite with a lively Indian-spiced finish.' },
  { name: 'Vada Sambhar', category: 'South Indian', price: 95, note: 'A South Indian favourite, served with sambhar.' },
  { name: 'Hot & Sour', category: 'Chinese', price: 203, note: 'A warming classic from the Chinese selection.' },
  { name: 'Jain Virgin Mojito', category: 'Sips', price: 162, note: 'A cool, citrus-led refresher.' },
  { name: 'Jain Lemon Ice Tea', category: 'Sips', price: 162, note: 'Bright lemon and chilled tea, made for a slower afternoon.' },
  { name: 'Jain Cold Coffee', category: 'Sips', price: 189, note: 'A café favourite for coffee and dessert moments.' },
  { name: 'Jain Blue Lagoon', category: 'Sips', price: 176, note: 'A vivid, refreshing sip from the house drinks list.' },
];

const reviews = [
  'A wonderful café with a great ambience, delicious food, and excellent service.',
  'The ambience was very soothing as well as the food quality, the taste of the food was also delicious.',
  'The taste, ambience, service and staff was so amazing.',
];

function Wordmark({ footer = false }: { footer?: boolean }) {
  return <a className={`wordmark${footer ? ' wordmark--footer' : ''}`} href="/" aria-label="Bharat Cafe House home">BHARAT <span>CAFE HOUSE</span></a>;
}

function Header({ onHero = false }: { onHero?: boolean }) {
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => {
    if (!menuOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === 'Escape') setMenuOpen(false); };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [menuOpen]);
  const closeMenu = () => setMenuOpen(false);
  return (
    <header className={`site-header${onHero ? ' site-header--hero' : ' site-header--interior'}`}>
      <Wordmark />
      {!onHero && <a className="header-back" href="/" aria-label="Back to the home page"><span aria-hidden="true">←</span> BACK TO HOME</a>}
      <button className={`menu-toggle${menuOpen ? ' is-open' : ''}`} type="button" aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={menuOpen} aria-controls="site-navigation" onClick={() => setMenuOpen((open) => !open)}>
        <span /><span />
      </button>
      <nav id="site-navigation" className={`site-navigation${menuOpen ? ' is-open' : ''}`} aria-label="Main navigation">
        <a href="/#story" onClick={closeMenu}>OUR STORY</a>
        <a href="/experience" onClick={closeMenu}>THE HOUSE</a>
        <a href="/menu" onClick={closeMenu}>MENU <span className="nav-arrow">↗</span></a>
        <a href="/#reviews" onClick={closeMenu}>GUESTS</a>
        <a className="header-contact" href="/#contact" onClick={closeMenu}>VISIT US</a>
      </nav>
    </header>
  );
}

function Footer() {
  return (
    <footer className="site-footer">
      <Wordmark footer />
      <span>GOOD FOOD. GOOD COMPANY.</span>
      <a href="/#contact">VIJAY NAGAR, INDORE <span>↗</span></a>
    </footer>
  );
}

function Reveal({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <motion.div className={className} initial={{ opacity: 0, y: 22 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.18 }} transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}>{children}</motion.div>;
}

function HomePage() {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const rafRef = useRef<number | null>(null);
  const progressRef = useRef(0);
  const lastRequestedFrame = useRef(-1);
  const [ready, setReady] = useState(false);
  const [loaderDone, setLoaderDone] = useState(false);
  const [reviewIndex, setReviewIndex] = useState(0);
  const [compact, setCompact] = useState(window.matchMedia('(max-width: 760px)').matches);

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] });
  const primaryOpacity = useTransform(scrollYProgress, compact ? [0, 0.13, 0.23] : [0, 0.17, 0.26], [1, 1, 0]);
  const secondaryOpacity = useTransform(scrollYProgress, compact ? [0, 0.11, 0.20] : [0, 0.14, 0.23], [1, 1, 0]);
  const cueOpacity = useTransform(scrollYProgress, [0, 0.08, 0.15], [1, 0.7, 0]);

  useEffect(() => {
    const startedAt = performance.now();
    const minimumLoaderMs = window.matchMedia('(max-width: 760px)').matches ? 1000 : 3000;
    let revealScheduled = false;
    let revealTimer: number | null = null;
    const revealLoader = () => {
      if (revealScheduled) return;
      revealScheduled = true;
      const remaining = Math.max(0, minimumLoaderMs - (performance.now() - startedAt));
      revealTimer = window.setTimeout(() => setLoaderDone(true), remaining);
    };
    // Keep touch scrolling native on phones so iOS Safari and Motion observe
    // the same real scroll position while the paused video seeks frame by frame.
    const lenis = window.matchMedia('(max-width: 760px)').matches ? null : new Lenis({
      smoothWheel: true,
      syncTouch: false,
      duration: 0.68,
      easing: (progress) => (1 - (1 - progress) ** 2) * 0.45 + progress * 0.55,
      wheelMultiplier: 0.72,
      autoRaf: true,
      anchors: true,
      virtualScroll: (input) => {
        input.deltaY = Math.max(-180, Math.min(180, input.deltaY));
        return true;
      },
    });

    function scheduleSeek(force = false) {
      if (rafRef.current !== null) return;
      rafRef.current = window.requestAnimationFrame(() => {
        rafRef.current = null;
        if (document.visibilityState !== 'visible') return;
        const video = videoRef.current;
        if (!video || !Number.isFinite(video.duration) || video.duration <= 0) return;
        const frame = Math.round(Math.max(0, Math.min(1, progressRef.current)) * (FRAMES - 1));
        if (!force && frame === lastRequestedFrame.current) return;
        lastRequestedFrame.current = frame;
        video.currentTime = frame / FPS;
      });
    }

    const unsubscribe = scrollYProgress.on('change', (progress) => {
      progressRef.current = progress;
      scheduleSeek();
    });
    // Safari on iOS can deliver native touch scrolling before Motion has
    // published its next scroll value. Read the same section progress from
    // the real document scroll as a fallback so every paint seeks the latest
    // requested frame on physical phones too.
    const syncFromNativeScroll = () => {
      const section = sectionRef.current;
      if (!section) return;
      const scrollRange = Math.max(1, section.offsetHeight - window.innerHeight);
      progressRef.current = Math.max(0, Math.min(1, -section.getBoundingClientRect().top / scrollRange));
      scheduleSeek();
    };
    const synchronize = () => {
      progressRef.current = scrollYProgress.get();
      lastRequestedFrame.current = -1;
      scheduleSeek(true);
    };
    const video = videoRef.current;
    const syncFromMetadata = () => {
      if (!video || !Number.isFinite(video.duration) || video.duration <= 0) return;
      video.pause();
      synchronize();
    };
    const markReady = () => {
      if (!video || !Number.isFinite(video.duration) || video.duration <= 0 || video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) return;
      video.pause();
      setReady(true);
      synchronize();
      revealLoader();
    };
    const onVideoError = () => revealLoader();
    const onVisibility = () => { if (document.visibilityState === 'visible') synchronize(); };
    const onPageShow = () => synchronize();
    const onResize = () => setCompact(window.matchMedia('(max-width: 760px)').matches);

    video?.addEventListener('loadedmetadata', syncFromMetadata);
    video?.addEventListener('loadeddata', markReady);
    video?.addEventListener('canplay', markReady);
    video?.addEventListener('error', onVideoError);
    video?.load();
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pageshow', onPageShow);
    window.addEventListener('resize', onResize);
    window.addEventListener('scroll', syncFromNativeScroll, { passive: true });
    lenis?.scrollTo(window.scrollY, { immediate: true });
    markReady();
    syncFromNativeScroll();
    const loaderFailsafe = window.setTimeout(revealLoader, 12000);

    return () => {
      unsubscribe();
      lenis?.destroy();
      video?.removeEventListener('loadedmetadata', syncFromMetadata);
      video?.removeEventListener('loadeddata', markReady);
      video?.removeEventListener('canplay', markReady);
      video?.removeEventListener('error', onVideoError);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pageshow', onPageShow);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', syncFromNativeScroll);
      window.clearTimeout(loaderFailsafe);
      if (revealTimer !== null) window.clearTimeout(revealTimer);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [scrollYProgress]);

  useEffect(() => {
    if (loaderDone) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = previousOverflow; };
  }, [loaderDone]);

  useEffect(() => {
    const timer = window.setInterval(() => setReviewIndex((index) => (index + 1) % reviews.length), 6200);
    return () => window.clearInterval(timer);
  }, []);

  const moveReview = (direction: number) => setReviewIndex((index) => (index + direction + reviews.length) % reviews.length);

  return (
    <main id="top">
      <AnimatePresence>
        {!loaderDone && <motion.div className="intro-loader" initial={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .45, ease: 'easeOut' }} role="status" aria-live="polite" aria-label="Loading Bharat Cafe House">
          <div className="intro-loader__brand"><span>BHARAT</span><small>CAFE HOUSE · INDORE</small></div>
          <div className="loader-scene" aria-hidden="true">
            <span className="loader-orbit loader-orbit--one" /><span className="loader-orbit loader-orbit--two" />
            <div className="loader-stack">
              <i className="loader-bun loader-bun--top" /><i className="loader-lettuce" /><i className="loader-cheese" /><i className="loader-patty" /><i className="loader-bun loader-bun--base" />
            </div>
            <span className="loader-shadow" />
          </div>
          <div className="intro-loader__foot">
            <span>PREPARING SOMETHING GOOD</span><span className="loader-dots"><i /><i /><i /></span>
            <span className="loader-progress" aria-hidden="true"><i /></span>
          </div>
        </motion.div>}
      </AnimatePresence>
      <section className="film" ref={sectionRef} aria-label="Bharat Cafe House campaign film">
        <div className="stage">
          <img className={`film__poster${ready ? ' is-hidden' : ''}`} src="/assets/burger-poster.jpg" alt="" aria-hidden="true" width="1280" height="720" fetchPriority="high" />
          <video ref={videoRef} className={`film__video${ready ? ' is-ready' : ''}`} src="/assets/burger-scroll.mp4" poster="/assets/burger-poster.jpg" muted playsInline preload="auto" aria-label="A cheeseburger opens to reveal its ingredients" />
          <div className="stage-wash" />
          <Header onHero />
          <motion.div className="hero-copy" style={{ opacity: primaryOpacity }}>
            <p className="eyebrow"><span className="eyebrow__dot" /> BHARAT CAFE HOUSE&nbsp; · &nbsp;INDORE</p>
            <h1>Good food<br />brings us<br /><em>together.</em></h1>
            <p className="hero-copy__body">A table for familiar flavours,<br />new favourites and every good gathering.</p>
            <a className="hero-cta" href="/menu">EXPLORE THE MENU <span>↗</span></a>
          </motion.div>
          <motion.div className="hero-aside" style={{ opacity: secondaryOpacity }}>
            <span className="hero-aside__rule" />
            <p>FINE DINE<br />FAMILIAR <em>feelings.</em></p>
          </motion.div>
          <motion.div className="scroll-cue" style={{ opacity: cueOpacity }}><span>SCROLL TO SAVOUR</span><span className="scroll-cue__line" /></motion.div>
          <div className="film-index"><span>VIJAY NAGAR, INDORE</span><span>BHARAT CAFE HOUSE</span></div>
        </div>
      </section>

      <section className="story-section" id="story">
        <div className="section-topline"><span>01&nbsp; / &nbsp;THE BHARAT TABLE</span><span>GOOD FOOD, SHARED OFTEN</span></div>
        <div className="story-layout">
          <Reveal className="story-heading">
            <p className="eyebrow eyebrow--dark">A WARM WELCOME, ALWAYS</p>
            <h2>Come hungry.<br />Leave <em>happy.</em></h2>
          </Reveal>
          <Reveal className="story-copy">
            <p className="story-lede">A little fine-dining feeling, with the warmth of a familiar table.</p>
            <p>At Bharat Cafe House, every visit is an invitation to slow down, settle in and find something you love. From Indian favourites to a comforting South Indian classic or a Chinese craving, there’s room for everyone at the table.</p>
            <a className="text-link" href="/menu">MEET THE MENU <span>↗</span></a>
          </Reveal>
        </div>
        <div className="cuisine-line" aria-label="Our cuisines"><span>NORTH INDIAN</span><i>✳</i><span>SOUTH INDIAN</span><i>✳</i><span>CHINESE</span><i>✳</i><span>MADE FOR SHARING</span></div>
      </section>

      <section className="menu-feature" aria-labelledby="menu-feature-title">
        <div className="menu-feature__copy">
          <p className="eyebrow eyebrow--light"><span className="eyebrow__dot" /> A LITTLE OF EVERYTHING</p>
          <h2 id="menu-feature-title">Flavours to<br />come <em>back for.</em></h2>
          <p>From the Bharat Royal Thali to a cold coffee after a long day, the good stuff is all on the menu.</p>
          <a className="button button--light" href="/menu">VIEW THE FULL MENU <span>↗</span></a>
        </div>
        <div className="feature-object" aria-label="Bharat Cafe House signature thali illustration">
          <div className="feature-object__shadow" />
          <div className="feature-object__plate"><div className="feature-object__rim"><span className="plate-food plate-food--one" /><span className="plate-food plate-food--two" /><span className="plate-food plate-food--three" /><span className="plate-food plate-food--four" /><span className="plate-food plate-food--five" /><span className="plate-food plate-food--six" /></div></div>
          <div className="feature-object__label">BHARAT ROYAL THALI <span>● HOUSE FAVOURITE</span></div>
        </div>
        <span className="menu-feature__number">BH / 01</span>
      </section>

      <section className="home-gallery" aria-labelledby="gallery-title">
        <div className="section-topline"><span>02 / A GLIMPSE OF BHARAT</span><a href="/experience">THE HOUSE &amp; GALLERY ↗</a></div>
        <div className="home-gallery__intro"><p className="eyebrow eyebrow--dark">A LITTLE CAFE DAYDREAM</p><h2 id="gallery-title">A little room<br />for <em>togetherness.</em></h2><p>A visual moodboard of cafe corners, coffee moments and good things to share. Stock images are for design preview; they aren’t photos of Bharat Cafe House.</p></div>
        <a className="gallery-collage" href="/experience" aria-label="Explore the Bharat Cafe House photo moodboard">
          <motion.div className="gallery-tile gallery-tile--large" initial={{ opacity: 0, y: 30, rotateY: 5 }} whileInView={{ opacity: 1, y: 0, rotateY: 0 }} viewport={{ once: true, amount: 0.22 }} transition={{ duration: .7 }}><img src={stockImages.thali} alt="A colourful Indian thali served with breads and curries" loading="lazy" decoding="async" width="1400" height="1100" /><span>GOOD FOOD, MADE TO SHARE</span></motion.div>
          <motion.div className="gallery-tile gallery-tile--coffee" initial={{ opacity: 0, y: 35, rotateY: -9 }} whileInView={{ opacity: 1, y: 0, rotateY: 0 }} viewport={{ once: true, amount: 0.22 }} transition={{ duration: .7, delay: .12 }}><img src={stockImages.coffee} alt="Coffee being prepared in a cafe" loading="lazy" decoding="async" width="1000" height="800" /><span className="gallery-stamp">BH<br />✳</span><strong>YOUR<br />COFFEE<br /><em>PAUSE.</em></strong><small>EXPLORE THE HOUSE ↗</small></motion.div>
          <motion.div className="gallery-tile gallery-tile--note" initial={{ opacity: 0, y: 35, rotateY: 8 }} whileInView={{ opacity: 1, y: 0, rotateY: 0 }} viewport={{ once: true, amount: 0.22 }} transition={{ duration: .7, delay: .2 }}><img src={stockImages.fresh} alt="Freshly prepared colourful cafe food" loading="lazy" decoding="async" width="1000" height="800" /><span>THE BHARAT TABLE</span><strong>Good things<br />happen around<br /><em>a table.</em></strong><small>VIEW THE HOUSE ↗</small></motion.div>
          <motion.div className="gallery-tile gallery-tile--detail" initial={{ opacity: 0, y: 25, rotateY: -6 }} whileInView={{ opacity: 1, y: 0, rotateY: 0 }} viewport={{ once: true, amount: 0.22 }} transition={{ duration: .7, delay: .16 }}><img src={stockImages.cafe} alt="Warm cafe seating and tables" loading="lazy" decoding="async" width="1200" height="1000" /><span>A CORNER TO CALL YOURS</span></motion.div>
        </a>
        <p className="stock-credit">Preview images from <a href="https://unsplash.com/license" target="_blank" rel="noreferrer">Unsplash License ↗</a> · Representative cafe and food imagery, not photographs of this venue.</p>
      </section>

      <section className="reviews-section" id="reviews">
        <div className="section-topline"><span>03&nbsp; / &nbsp;KIND WORDS</span><a href={MAP_URL} target="_blank" rel="noreferrer">READ US ON GOOGLE MAPS ↗</a></div>
        <div className="reviews-layout">
          <Reveal className="reviews-intro">
            <p className="eyebrow eyebrow--dark">A TABLE FULL OF GOOD REVIEWS</p>
            <h2>Good food.<br /><em>Good people.</em></h2>
            <div className="rating-lockup"><strong>4.9</strong><div><span className="stars" aria-label="Rated 4.9 out of 5">★★★★★</span><small>94 GOOGLE REVIEWS</small></div></div>
          </Reveal>
          <div className="review-carousel" aria-live="polite">
            <AnimatePresence mode="wait">
              <motion.article className="review-card" key={reviewIndex} initial={{ opacity: 0, rotateY: 12, y: 14 }} animate={{ opacity: 1, rotateY: 0, y: 0 }} exit={{ opacity: 0, rotateY: -10, y: -8 }} transition={{ duration: 0.42 }}>
                <span className="review-card__quote">“</span>
                <div className="stars" aria-label="5 out of 5 stars">★★★★★</div>
                <blockquote>{reviews[reviewIndex]}</blockquote>
                <span className="review-card__source">GOOGLE GUEST REVIEW</span>
              </motion.article>
            </AnimatePresence>
            <div className="carousel-controls">
              <button type="button" aria-label="Previous guest review" onClick={() => moveReview(-1)}>←</button>
              <span>0{reviewIndex + 1} <i>/</i> 0{reviews.length}</span>
              <button type="button" aria-label="Next guest review" onClick={() => moveReview(1)}>→</button>
            </div>
          </div>
        </div>
      </section>

      <section className="contact-section" id="contact">
        <div className="contact-topline"><span>03&nbsp; / &nbsp;COME ON IN</span><span>WE’RE HERE EVERY DAY</span></div>
        <div className="contact-layout">
          <Reveal className="contact-heading"><p className="eyebrow eyebrow--light">YOUR TABLE IS WAITING</p><h2>Make a little<br /><em>room for joy.</em></h2><a className="button button--light" href={MAP_URL} target="_blank" rel="noreferrer">GET DIRECTIONS <span>↗</span></a></Reveal>
          <div className="contact-details">
            <div><span className="contact-label">FIND US</span><a href={MAP_URL} target="_blank" rel="noreferrer">Shop No. G2, G3, 143<br />Scheme No. 78, Part II<br />Vijay Nagar, Indore<br />Madhya Pradesh 452010 <span>↗</span></a></div>
            <div><span className="contact-label">CALL THE CAFE</span><a href={`tel:${PHONE}`}>096300 15355 <span>↗</span></a></div>
            <div><span className="contact-label">OPEN DAILY</span><p>10:00 AM — 11:30 PM</p></div>
          </div>
        </div>
      </section>
      <section className="home-quick-links"><a href="/experience">HOURS, AMBIENCE &amp; CONTACT <span>↗</span></a><a href={`https://wa.me/919630015355?text=${encodeURIComponent('Hello Bharat Cafe House, I have an inquiry.')}`} target="_blank" rel="noreferrer">CHAT ON WHATSAPP <span>↗</span></a></section>
      <Footer />
    </main>
  );
}

function LiveStatus() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(id);
  }, []);
  const parts = new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(now);
  const hour = Number(parts.find((part) => part.type === 'hour')?.value ?? 0);
  const minute = Number(parts.find((part) => part.type === 'minute')?.value ?? 0);
  const open = hour >= 10 && (hour < 23 || (hour === 23 && minute < 30));
  return <div className={`live-status ${open ? 'is-open' : 'is-closed'}`}><span className="live-status__dot" /><strong>{open ? 'OPEN NOW' : 'CLOSED NOW'}</strong><span>{open ? 'Closes at 11:30 PM' : 'Opens at 10:00 AM'}</span></div>;
}

function ExperiencePage() {
  const [name, setName] = useState('');
  const [occasion, setOccasion] = useState('Table inquiry');
  const albumRef = useRef<HTMLElement>(null);
  const { scrollYProgress: albumProgress } = useScroll({ target: albumRef, offset: ['start end', 'end start'] });
  const firstCardTurn = useTransform(albumProgress, [0, .24, .62, 1], [26, 12, 0, -16]);
  const secondCardTurn = useTransform(albumProgress, [0, .28, .68, 1], [-23, -9, 3, 19]);
  const thirdCardTurn = useTransform(albumProgress, [0, .32, .72, 1], [19, 8, -5, -21]);
  const firstCardDepth = useTransform(albumProgress, [0, .4, .75, 1], [55, 0, 85, 10]);
  const secondCardDepth = useTransform(albumProgress, [0, .4, .75, 1], [0, 85, 15, 60]);
  const thirdCardDepth = useTransform(albumProgress, [0, .4, .75, 1], [40, 10, 90, 0]);
  const message = `Hello Bharat Cafe House, this is ${name || '[your name]'}. I’d like to ask about: ${occasion}.`;
  const waLink = `https://wa.me/919630015355?text=${encodeURIComponent(message)}`;
  const features = [
    ['SEATING', 'Indoor or outdoor seating', 'Call to ask about today’s seating options.'],
    ['WORK & CONNECT', 'Wi-Fi and power outlets', 'Please check availability with the cafe.'],
    ['ACCESS', 'Accessibility information', 'Call ahead so the team can help plan your visit.'],
    ['PETS', 'Pet-friendly guidance', 'Please confirm the current policy before visiting.'],
  ];
  const questions = [
    ['What are today’s hours?', 'Open daily, 10:00 AM–11:30 PM. Holiday hours can vary, so please call to confirm.'],
    ['Do you have vegan or oat milk options?', 'Please call the cafe to confirm current ingredients and alternatives.'],
    ['Can I book for a group or private event?', 'Send an inquiry by WhatsApp or call the cafe to discuss availability.'],
    ['Is takeaway available?', 'Please call to confirm current takeaway options and timings.'],
  ];
  return <main className="experience-page">
    <Header />
    <section className="experience-hero">
      <p className="eyebrow eyebrow--dark"><span className="eyebrow__dot" /> BHARAT CAFE HOUSE · VIJAY NAGAR</p>
      <h1>A place to<br /><em>come together.</em></h1>
      <p>Familiar flavours, unhurried moments and a table that’s ready when you are.</p>
      <LiveStatus />
      <a className="experience-hero__scroll" href="#gallery">THE HOUSE, IN A FEW FRAMES ↓</a>
    </section>
    <section className="experience-gallery" id="gallery" ref={albumRef}>
      <div className="section-topline"><span>01 / THE PHOTO ALBUM</span><a href={MAP_URL} target="_blank" rel="noreferrer">OPEN GUEST PHOTOS ↗</a></div>
      <div className="experience-gallery__head"><p className="eyebrow eyebrow--dark">A CLOSER LOOK</p><h2>The little details<br />make <em>the place.</em></h2><p>A three-dimensional cafe and food moodboard for the site preview. These stock scenes are not Bharat Cafe House itself.</p></div>
      <a className="photo-album" href={MAP_URL} target="_blank" rel="noreferrer" aria-label="Open the Bharat Cafe House photo gallery on Google Maps">
        <motion.div className="album-frame album-frame--one" style={{ rotateY: firstCardTurn, z: firstCardDepth }} initial={{ opacity: 0, y: 55 }} whileInView={{ opacity: 1, y: 0 }} whileHover={{ y: -8, rotateX: 4 }} viewport={{ once: true, amount: .15 }} transition={{ duration: .75 }}><img src={stockImages.room} alt="A warm, plant-filled cafe interior" loading="lazy" decoding="async" width="1200" height="900" /><span className="album-icon">✳</span><small>01 / THE ROOM</small><strong>Warm corners.<br /><em>Easy company.</em></strong></motion.div>
        <motion.div className="album-frame album-frame--two" style={{ rotateY: secondCardTurn, z: secondCardDepth }} initial={{ opacity: 0, y: 70 }} whileInView={{ opacity: 1, y: 0 }} whileHover={{ y: -8, rotateX: 4 }} viewport={{ once: true, amount: .15 }} transition={{ duration: .8, delay: .12 }}><img src={stockImages.table} alt="Coffee and a quiet cafe table" loading="lazy" decoding="async" width="1000" height="900" /><span className="album-icon">BH</span><small>02 / THE COFFEE BAR</small><strong>Find your<br /><em>afternoon pause.</em></strong></motion.div>
        <motion.div className="album-frame album-frame--three" style={{ rotateY: thirdCardTurn, z: thirdCardDepth }} initial={{ opacity: 0, y: 55 }} whileInView={{ opacity: 1, y: 0 }} whileHover={{ y: -8, rotateX: 4 }} viewport={{ once: true, amount: .15 }} transition={{ duration: .75, delay: .2 }}><img src={stockImages.thali} alt="Indian thali with an assortment of curries and breads" loading="lazy" decoding="async" width="1200" height="900" /><small>03 / AROUND THE TABLE</small><strong>Good food<br />tastes better<br /><em>together.</em></strong></motion.div>
      </a>
      <p className="gallery-note">Preview moodboard imagery from <a href="https://unsplash.com/license" target="_blank" rel="noreferrer">Unsplash License ↗</a>; these photos do not depict the cafe. <a href={MAP_URL} target="_blank" rel="noreferrer">Visit Bharat Cafe House on Maps ↗</a></p>
    </section>
    <section className="house-story">
      <div><p className="eyebrow eyebrow--light">02 / OUR STORY</p><h2>Familiar flavours.<br /><em>A fresh little ritual.</em></h2></div>
      <div><p>Bharat Cafe House brings North Indian favourites, South Indian classics, Chinese comforts and cafe sips to one welcoming table in Vijay Nagar. Come for a meal, a coffee, or a reason to gather.</p><p>We’re still shaping the story of our coffee sourcing and roast. Call us to ask what’s brewing today.</p><a className="button button--light" href="/menu">DISCOVER THE MENU <span>↗</span></a></div>
    </section>
    <section className="house-details">
      <div className="house-details__intro"><p className="eyebrow eyebrow--dark">03 / MAKE YOURSELF AT HOME</p><h2>Good to<br /><em>know.</em></h2><p>Need a little help planning your visit? Give us a call and we’ll do our best to answer.</p><a className="button" href={`tel:${PHONE}`}>CALL 096300 15355 <span>↗</span></a></div>
      <div className="amenity-list">{features.map(([label, title, desc]) => <article key={label}><span>{label}</span><div><h3>{title}</h3><p>{desc}</p></div><b>ASK ↗</b></article>)}</div>
    </section>
    <section className="visit-panel">
      <div><p className="eyebrow eyebrow--light">04 / HOURS & HELLO</p><h2>We’re here<br /><em>every day.</em></h2><LiveStatus /><p className="holiday-note">Daily hours: 10:00 AM–11:30 PM<br />Holiday timings may vary; please call ahead.</p></div>
      <div className="visit-panel__details"><span>FIND THE CAFE</span><a href={MAP_URL} target="_blank" rel="noreferrer">Shop No. G2, G3, 143, Scheme No. 78, Part II, Vijay Nagar, Indore, Madhya Pradesh 452010 ↗</a><span>CALL OR WHATSAPP</span><a href={`tel:${PHONE}`}>096300 15355 ↗</a><a href={waLink} target="_blank" rel="noreferrer">WHATSAPP US ↗</a><div className="social-note"><span>FOLLOW ALONG</span><p>Social profiles aren’t listed publicly yet. Ask us for the latest updates when you call.</p></div></div>
    </section>
    <section className="inquiry-section" id="inquiry"><div><p className="eyebrow eyebrow--dark">05 / YOUR PLANS, OUR TABLE</p><h2>Let’s plan<br /><em>something lovely.</em></h2><p>Send a quick inquiry about a table, private gathering or catering. We’ll open a WhatsApp message with your details ready to send.</p></div>
      <form className="inquiry-form" onSubmit={(event) => { event.preventDefault(); window.open(waLink, '_blank', 'noopener,noreferrer'); }}><label>Your name<input value={name} onChange={(event) => setName(event.target.value)} placeholder="Name" /></label><label>What are you planning?<select value={occasion} onChange={(event) => setOccasion(event.target.value)}><option>Table inquiry</option><option>Group booking</option><option>Private event</option><option>Catering inquiry</option></select></label><button className="button" type="submit">CONTINUE ON WHATSAPP <span>↗</span></button></form>
    </section>
    <section className="faq-section"><div><p className="eyebrow eyebrow--dark">06 / THE QUICK ANSWERS</p><h2>A few good<br /><em>things to know.</em></h2></div><div className="faq-list">{questions.map(([question, answer]) => <details key={question}><summary>{question}<span>＋</span></summary><p>{answer}</p></details>)}</div></section>
    <Footer />
  </main>;
}

const categories = ['All', 'Bharat specials', 'North Indian', 'South Indian', 'Chinese', 'Sips'];

function MenuPage() {
  const [category, setCategory] = useState('All');
  const [featured, setFeatured] = useState(menuItems[0]);
  const visibleItems = category === 'All' ? menuItems : menuItems.filter((item) => item.category === category);

  useEffect(() => {
    if (visibleItems.length > 0 && !visibleItems.some((item) => item.name === featured.name)) {
      setFeatured(visibleItems[0]);
    }
  }, [category, featured.name]);

  return (
    <main className="menu-page">
      <Header />
      <section className="menu-hero">
        <p className="eyebrow eyebrow--dark"><span className="eyebrow__dot" /> BHARAT CAFE HOUSE&nbsp; · &nbsp;THE MENU</p>
        <h1>A good meal<br />has many <em>chapters.</em></h1>
        <p>North Indian, South Indian, Chinese and the little things that make a meal feel like yours.</p>
        <div className="menu-hero__index"><span>VIJAY NAGAR, INDORE</span><span>01 — 11</span></div>
      </section>

      <section className="menu-explorer" aria-label="Explore the menu">
        <div className="menu-filters" role="group" aria-label="Filter menu by cuisine">
          {categories.map((item) => <button key={item} className={category === item ? 'is-active' : ''} type="button" onClick={() => setCategory(item)}>{item}</button>)}
        </div>
        <div className="menu-explorer__layout">
          <div className="menu-deck-wrap">
            <motion.div className="menu-deck" whileHover={{ rotateY: -2, rotateX: 0, y: -6 }} whileTap={{ rotateY: 1, rotateX: 0, y: -5 }} transition={{ duration: 0.45 }}>
              <div className="menu-deck__sheet menu-deck__sheet--back" />
              <div className="menu-deck__sheet menu-deck__sheet--mid" />
              <div className="menu-deck__cover">
                <span className="menu-deck__monogram">BH</span>
                <span className="menu-deck__small">BHARAT CAFE HOUSE&nbsp; · &nbsp;INDORE</span>
                <div className="menu-deck__dish"><i /><i /><i /><i /></div>
                <h2>THE<br /><em>menu.</em></h2>
                <span className="menu-deck__selected">{featured.category.toUpperCase()}</span>
                <span className="menu-deck__feature">{featured.name}</span>
                <span className="menu-deck__price">₹{featured.price}</span>
                <span className="menu-deck__folio">BH&nbsp; — &nbsp;01</span>
              </div>
            </motion.div>
            <p className="menu-deck-caption">A MENU WITH A LITTLE DEPTH&nbsp; · &nbsp;TILT TO TAKE A CLOSER LOOK</p>
          </div>
          <div className="menu-list">
            <div className="menu-list__heading"><div><p className="eyebrow eyebrow--dark">MADE FOR THE TABLE</p><h2>{category === 'All' ? 'A few favourites.' : `${category}.`}</h2></div><span>{String(visibleItems.length).padStart(2, '0')} DISHES</span></div>
            <div className="menu-list__items">
              <AnimatePresence mode="popLayout">
                {visibleItems.map((item, index) => (
                  <motion.button className={`dish-row${featured.name === item.name ? ' dish-row--selected' : ''}`} key={item.name} type="button" onClick={() => setFeatured(item)} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.28, delay: Math.min(index * 0.025, 0.2) }}>
                    <span className="dish-row__number">{String(menuItems.indexOf(item) + 1).padStart(2, '0')}</span>
                    <span className="dish-row__main"><strong>{item.name}</strong><small>{item.note}</small></span>
                    <span className="dish-row__price">₹{item.price}</span>
                    {item.mark && <span className="dish-row__mark">{item.mark}</span>}
                  </motion.button>
                ))}
              </AnimatePresence>
            </div>
            <p className="menu-note">Sample selection and guide prices from public ordering listings. Items and prices may change; please call to confirm today’s menu.</p>
            <a className="text-link" href={`tel:${PHONE}`}>ASK US ABOUT TODAY’S MENU <span>↗</span></a>
          </div>
        </div>
      </section>
      <section className="menu-bottom-cta"><p className="eyebrow eyebrow--light">WHENEVER YOU’RE READY</p><h2>We’ll save you<br /><em>a place.</em></h2><a className="button button--light" href={MAP_URL} target="_blank" rel="noreferrer">FIND BHARAT CAFE HOUSE <span>↗</span></a></section>
      <Footer />
    </main>
  );
}

function App() {
  if (window.location.pathname === '/menu') return <MenuPage />;
  if (window.location.pathname === '/experience') return <ExperiencePage />;
  return <HomePage />;
}

const root = createRoot(document.getElementById('root')!);
root.render(<React.StrictMode><App /></React.StrictMode>);
if (import.meta.hot) import.meta.hot.dispose(() => root.unmount());
