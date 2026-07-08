import React, { useRef, useEffect, useCallback, useState } from 'react';
import { gsap } from 'gsap';
import './MagicBento.css';

const DEFAULT_PARTICLE_COUNT = 12;
const DEFAULT_SPOTLIGHT_RADIUS = 300;
const DEFAULT_GLOW_COLOR = '255, 170, 50';
const MOBILE_BREAKPOINT = 768;

/* ── Helpers ── */
function createParticleElement(x: number, y: number, color: string = DEFAULT_GLOW_COLOR): HTMLDivElement {
  const el = document.createElement('div');
  el.className = 'particle';
  el.style.cssText = `
    position: absolute; width: 4px; height: 4px; border-radius: 50%;
    background: rgba(${color}, 1); box-shadow: 0 0 6px rgba(${color}, 0.6);
    pointer-events: none; z-index: 100; left: ${x}px; top: ${y}px;
  `;
  return el;
}

const calculateSpotlightValues = (radius: number) => ({
  proximity: radius * 0.3,
  fadeDistance: radius * 0.6
});

function updateCardGlowProperties(card: HTMLElement, mouseX: number, mouseY: number, glow: number, radius: number) {
  const rect = card.getBoundingClientRect();
  card.style.setProperty('--glow-x', `${((mouseX - rect.left) / rect.width) * 100}%`);
  card.style.setProperty('--glow-y', `${((mouseY - rect.top) / rect.height) * 100}%`);
  card.style.setProperty('--glow-intensity', glow.toString());
  card.style.setProperty('--glow-radius', `${radius}px`);
}

/* ── Hook: attach bento magic to any element ref ── */
interface BentoOptions {
  glowColor?: string;
  particleCount?: number;
  enableTilt?: boolean;
  clickEffect?: boolean;
  enableMagnetism?: boolean;
  enableStars?: boolean;
  disableAnimations?: boolean;
}

function useBentoEffect(ref: React.RefObject<HTMLElement | null>, opts: BentoOptions = {}) {
  const {
    glowColor = DEFAULT_GLOW_COLOR,
    particleCount = DEFAULT_PARTICLE_COUNT,
    enableTilt = true,
    clickEffect = true,
    enableMagnetism = true,
    enableStars = false,
    disableAnimations = false,
  } = opts;

  const particlesRef = useRef<HTMLDivElement[]>([]);
  const timeoutsRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const isHoveredRef = useRef(false);
  const memoizedParticles = useRef<HTMLDivElement[]>([]);
  const particlesInitialized = useRef(false);
  const magnetismAnimRef = useRef<gsap.core.Tween | null>(null);

  const initParticles = useCallback(() => {
    if (particlesInitialized.current || !ref.current) return;
    const { width, height } = ref.current.getBoundingClientRect();
    memoizedParticles.current = Array.from({ length: particleCount }, () =>
      createParticleElement(Math.random() * width, Math.random() * height, glowColor)
    );
    particlesInitialized.current = true;
  }, [particleCount, glowColor, ref]);

  const clearParticles = useCallback(() => {
    timeoutsRef.current.forEach(clearTimeout);
    timeoutsRef.current = [];
    magnetismAnimRef.current?.kill();
    particlesRef.current.forEach((p) =>
      gsap.to(p, { scale: 0, opacity: 0, duration: 0.3, ease: 'back.in(1.7)', onComplete: () => p.remove() })
    );
    particlesRef.current = [];
  }, []);

  const spawnParticles = useCallback(() => {
    if (!ref.current || !isHoveredRef.current) return;
    if (!particlesInitialized.current) initParticles();
    memoizedParticles.current.forEach((p, i) => {
      const id = setTimeout(() => {
        if (!isHoveredRef.current || !ref.current) return;
        const clone = p.cloneNode(true) as HTMLDivElement;
        ref.current.appendChild(clone);
        particlesRef.current.push(clone);
        gsap.fromTo(clone, { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, ease: 'back.out(1.7)' });
        gsap.to(clone, { x: (Math.random() - 0.5) * 100, y: (Math.random() - 0.5) * 100, rotation: Math.random() * 360, duration: 2 + Math.random() * 2, ease: 'none', repeat: -1, yoyo: true });
        gsap.to(clone, { opacity: 0.3, duration: 1.5, ease: 'power2.inOut', repeat: -1, yoyo: true });
      }, i * 100);
      timeoutsRef.current.push(id);
    });
  }, [ref, initParticles]);

  useEffect(() => {
    if (disableAnimations || !ref.current) return;
    const el = ref.current;

    const onEnter = () => {
      isHoveredRef.current = true;
      if (enableStars) spawnParticles();
      if (enableTilt) gsap.to(el, { rotateX: 5, rotateY: 5, duration: 0.3, ease: 'power2.out', transformPerspective: 1000 });
    };
    const onLeave = () => {
      isHoveredRef.current = false;
      if (enableStars) clearParticles();
      if (enableTilt) gsap.to(el, { rotateX: 0, rotateY: 0, duration: 0.3, ease: 'power2.out' });
      if (enableMagnetism) gsap.to(el, { x: 0, y: 0, duration: 0.3, ease: 'power2.out' });
    };
    const onMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left, y = e.clientY - rect.top;
      const cx = rect.width / 2, cy = rect.height / 2;
      if (enableTilt) gsap.to(el, { rotateX: ((y - cy) / cy) * -10, rotateY: ((x - cx) / cx) * 10, duration: 0.1, ease: 'power2.out', transformPerspective: 1000 });
      if (enableMagnetism) magnetismAnimRef.current = gsap.to(el, { x: (x - cx) * 0.05, y: (y - cy) * 0.05, duration: 0.3, ease: 'power2.out' });
    };
    const onClick = (e: MouseEvent) => {
      if (!clickEffect) return;
      const rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left, y = e.clientY - rect.top;
      const d = Math.max(Math.hypot(x, y), Math.hypot(x - rect.width, y), Math.hypot(x, y - rect.height), Math.hypot(x - rect.width, y - rect.height));
      const ripple = document.createElement('div');
      ripple.style.cssText = `position:absolute;width:${d * 2}px;height:${d * 2}px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,0.9) 0%,rgba(${glowColor},0.7) 20%,rgba(${glowColor},0.4) 50%,transparent 75%);left:${x - d}px;top:${y - d}px;pointer-events:none;z-index:1000;`;
      el.appendChild(ripple);
      gsap.fromTo(ripple, { scale: 0, opacity: 1 }, { scale: 1, opacity: 0, duration: 0.9, ease: 'power2.out', onComplete: () => ripple.remove() });
    };

    el.addEventListener('mouseenter', onEnter);
    el.addEventListener('mouseleave', onLeave);
    el.addEventListener('mousemove', onMove);
    el.addEventListener('click', onClick);
    return () => {
      el.removeEventListener('mouseenter', onEnter);
      el.removeEventListener('mouseleave', onLeave);
      el.removeEventListener('mousemove', onMove);
      el.removeEventListener('click', onClick);
      if (enableStars) clearParticles();
    };
  }, [ref, spawnParticles, clearParticles, disableAnimations, enableTilt, enableMagnetism, clickEffect, glowColor, enableStars]);
}

/* ── BentoCardWrapper ── renders as the CARD ITSELF (no extra wrapper) ── */
interface BentoCardWrapperProps extends React.HTMLAttributes<HTMLDivElement> {
  glowColor?: string;
  particleCount?: number;
  enableTilt?: boolean;
  clickEffect?: boolean;
  enableMagnetism?: boolean;
  enableStars?: boolean;
  disableAnimations?: boolean;
}

export const BentoCardWrapper: React.FC<BentoCardWrapperProps> = ({
  children,
  className = '',
  style,
  glowColor = DEFAULT_GLOW_COLOR,
  particleCount = DEFAULT_PARTICLE_COUNT,
  enableTilt = false,
  clickEffect = true,
  enableMagnetism = false,
  enableStars = false,
  disableAnimations = false,
  ...rest
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  useBentoEffect(cardRef, { glowColor, particleCount, enableTilt, clickEffect, enableMagnetism, enableStars, disableAnimations });

  return (
    <div
      ref={cardRef}
      className={className}
      style={{ position: 'relative', overflow: 'hidden', ...style }}
      {...rest}
    >
      {children}
    </div>
  );
};

/* ── GlobalSpotlight ── */
interface GlobalSpotlightProps {
  gridRef: React.RefObject<HTMLDivElement | null>;
  disableAnimations?: boolean;
  enabled?: boolean;
  spotlightRadius?: number;
  glowColor?: string;
}

export const GlobalSpotlight: React.FC<GlobalSpotlightProps> = ({
  gridRef,
  disableAnimations = false,
  enabled = true,
  spotlightRadius = DEFAULT_SPOTLIGHT_RADIUS,
  glowColor = DEFAULT_GLOW_COLOR,
}) => {
  const spotlightRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (disableAnimations || !gridRef?.current || !enabled) return;

    // Full-viewport overlay so the glow shows over sidebar, topbar, everywhere
    const overlay = document.createElement('div');
    overlay.className = 'global-spotlight';
    overlay.style.cssText = `
      position: fixed; inset: 0; width: 100vw; height: 100vh;
      pointer-events: none;
      background: radial-gradient(circle 220px at var(--cx, -999px) var(--cy, -999px),
        rgba(${glowColor}, 0.07) 0%,
        rgba(${glowColor}, 0.03) 25%,
        rgba(${glowColor}, 0.01) 50%,
        transparent 70%);
      z-index: 99999; opacity: 0;
      mix-blend-mode: screen;
      transition: opacity 0.3s ease;
      will-change: opacity;
    `;
    document.body.appendChild(overlay);
    spotlightRef.current = overlay;

    let rafId: number;
    const handleMouseMove = (e: MouseEvent) => {
      if (!overlay || !gridRef.current) return;

      // Update CSS vars directly — no GSAP needed for position (instant via CSS)
      overlay.style.setProperty('--cx', `${e.clientX}px`);
      overlay.style.setProperty('--cy', `${e.clientY}px`);

      // Cancel previous raf to avoid piling up
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        if (!gridRef.current) return;
        const cards = gridRef.current.querySelectorAll<HTMLElement>('.cb-card');
        const { proximity, fadeDistance } = calculateSpotlightValues(spotlightRadius);
        let minDist = Infinity;

        cards.forEach((card) => {
          const cr = card.getBoundingClientRect();
          // If cursor is inside the card rect, dist = 0 → always full glow
          const insideCard = e.clientX >= cr.left && e.clientX <= cr.right && e.clientY >= cr.top && e.clientY <= cr.bottom;
          const dist = insideCard ? 0 : Math.max(0,
            Math.hypot(e.clientX - (cr.left + cr.width / 2), e.clientY - (cr.top + cr.height / 2)) - Math.max(cr.width, cr.height) / 2
          );
          minDist = Math.min(minDist, dist);
          const glow = dist <= proximity ? 1 : dist <= fadeDistance ? (fadeDistance - dist) / (fadeDistance - proximity) : 0;
          updateCardGlowProperties(card, e.clientX, e.clientY, glow, spotlightRadius);
        });

        const targetOpacity = minDist <= proximity ? 1 : minDist <= fadeDistance ? (fadeDistance - minDist) / (fadeDistance - proximity) : 0;
        overlay.style.opacity = String(targetOpacity);
      });
    };

    const handleLeave = () => {
      cancelAnimationFrame(rafId);
      overlay.style.opacity = '0';
      gridRef.current?.querySelectorAll<HTMLElement>('.cb-card').forEach((c) => c.style.setProperty('--glow-intensity', '0'));
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseleave', handleLeave);
    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleLeave);
      overlay.remove();
    };
  }, [gridRef, disableAnimations, enabled, spotlightRadius, glowColor]);

  return null;
};

/* ── Standalone demo grid (MagicBento default export) ── */
const useMobileDetection = () => {
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth <= MOBILE_BREAKPOINT);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);
  return isMobile;
};

const demoCards = [
  { title: 'Analytics', description: 'Track your academic progress', label: 'Insights' },
  { title: 'Schedule', description: 'Visualize your week at a glance', label: 'Planning' },
  { title: 'Collaboration', description: 'Work with classmates seamlessly', label: 'Teamwork' },
  { title: 'AI Assistant', description: 'Get instant answers & summaries', label: 'Smart' },
  { title: 'Deadlines', description: 'Never miss another due date', label: 'Tracking' },
  { title: 'Focus Mode', description: 'Deep work, zero distractions', label: 'Productivity' },
];

interface MagicBentoProps {
  textAutoHide?: boolean;
  enableStars?: boolean;
  enableSpotlight?: boolean;
  enableBorderGlow?: boolean;
  disableAnimations?: boolean;
  spotlightRadius?: number;
  particleCount?: number;
  enableTilt?: boolean;
  glowColor?: string;
  clickEffect?: boolean;
  enableMagnetism?: boolean;
}

const MagicBento: React.FC<MagicBentoProps> = ({
  textAutoHide = true,
  enableStars = false,
  enableSpotlight = true,
  enableBorderGlow = true,
  disableAnimations = false,
  spotlightRadius = DEFAULT_SPOTLIGHT_RADIUS,
  particleCount = DEFAULT_PARTICLE_COUNT,
  enableTilt = true,
  glowColor = DEFAULT_GLOW_COLOR,
  clickEffect = true,
  enableMagnetism = true,
}) => {
  const gridRef = useRef<HTMLDivElement>(null);
  const isMobile = useMobileDetection();
  const shouldDisable = disableAnimations || isMobile;

  return (
    <>
      {enableSpotlight && (
        <GlobalSpotlight gridRef={gridRef} disableAnimations={shouldDisable} enabled={true} spotlightRadius={spotlightRadius} glowColor={glowColor} />
      )}
      <div className="card-grid bento-section" ref={gridRef}>
        {demoCards.map((card, i) => (
          <BentoCardWrapper
            key={i}
            className={`magic-bento-card ${textAutoHide ? 'magic-bento-card--text-autohide' : ''} ${enableBorderGlow ? 'magic-bento-card--border-glow' : ''}`}
            disableAnimations={shouldDisable}
            particleCount={particleCount}
            glowColor={glowColor}
            enableTilt={enableTilt}
            clickEffect={clickEffect}
            enableMagnetism={enableMagnetism}
            enableStars={enableStars}
          >
            <div className="magic-bento-card__header">
              <div className="magic-bento-card__label">{card.label}</div>
            </div>
            <div className="magic-bento-card__content">
              <h2 className="magic-bento-card__title">{card.title}</h2>
              <p className="magic-bento-card__description">{card.description}</p>
            </div>
          </BentoCardWrapper>
        ))}
      </div>
    </>
  );
};

export default MagicBento;
