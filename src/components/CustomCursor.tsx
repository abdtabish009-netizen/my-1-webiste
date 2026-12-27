import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

export function CustomCursor() {
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState('');
  const [active, setActive] = useState(false);

  useEffect(() => {
    const isFinePointer = window.matchMedia?.('(pointer: fine)').matches;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (!isFinePointer || reduced) return;

    const ring = ringRef.current;
    const dot = dotRef.current;
    if (!ring || !dot) return;

    document.body.classList.add('custom-cursor-active');
    setActive(true);

    const xRing = gsap.quickTo(ring, 'x', { duration: 0.24, ease: 'power3.out' });
    const yRing = gsap.quickTo(ring, 'y', { duration: 0.24, ease: 'power3.out' });
    const xDot = gsap.quickTo(dot, 'x', { duration: 0.08, ease: 'power2.out' });
    const yDot = gsap.quickTo(dot, 'y', { duration: 0.08, ease: 'power2.out' });

    const onMove = (e: PointerEvent) => {
      xRing(e.clientX);
      yRing(e.clientY);
      xDot(e.clientX);
      yDot(e.clientY);

      const target = e.target as HTMLElement | null;
      const tagged = target?.closest?.('[data-cursor]') as HTMLElement | null;
      if (tagged) {
        setLabel(tagged.dataset.cursor || '');
      } else if (target?.closest?.('a, button, input, textarea')) {
        setLabel('•');
      } else {
        setLabel('');
      }
    };

    const onLeave = () => {
      gsap.to([ring, dot], { opacity: 0, duration: 0.18 });
    };
    const onEnter = () => {
      gsap.to([ring, dot], { opacity: 1, duration: 0.18 });
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    document.addEventListener('mouseenter', onEnter);

    return () => {
      document.body.classList.remove('custom-cursor-active');
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      document.removeEventListener('mouseenter', onEnter);
    };
  }, []);

  if (!active) return null;

  const isText = label && label !== '•';
  const isInteractive = Boolean(label);

  return (
    <>
      <div
        ref={ringRef}
        aria-hidden="true"
        className={`pointer-events-none fixed top-0 left-0 z-[70] -translate-x-1/2 -translate-y-1/2 rounded-full flex items-center justify-center transition-[width,height,background-color,border-color] duration-150 ${
          isText
            ? 'w-14 h-14 bg-[#C8232C] border border-[#FCF9F2]/60 text-[#FCF9F2] text-[10px] font-bold tracking-wider uppercase'
            : isInteractive
            ? 'w-10 h-10 bg-[#E45E1B]/20 border border-[#E45E1B]'
            : 'w-7 h-7 border border-[#C8232C]/65 bg-transparent'
        }`}
      >
        {isText ? label : null}
      </div>
      <div
        ref={dotRef}
        aria-hidden="true"
        className={`pointer-events-none fixed top-0 left-0 z-[70] -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-[#C8232C] transition-opacity duration-150 ${
          isText ? 'opacity-0' : 'opacity-100'
        }`}
      />
    </>
  );
}
