import { useEffect } from 'react';

/**
 * Smooth, unmistakable scroll-triggered fade-in + 3D rise animations on individual
 * cards and headers (`[data-scroll-3d]`), backed by both a scroll sweep and a
 * MutationObserver so newly mounted tab cards always animate in and NEVER stay hidden.
 */
export function useScroll3DEffects(enabled: boolean): void {
  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return;

    const root = document.documentElement;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const getTargets = () => Array.from(document.querySelectorAll<HTMLElement>('[data-scroll-3d]'));

    if (reducedMotion || typeof IntersectionObserver === 'undefined') {
      root.classList.remove('pf-anim-ready');
      getTargets().forEach((el) => el.classList.add('is-in-view'));
      return;
    }

    const observedSet = new WeakSet<HTMLElement>();

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in-view');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.02, rootMargin: '0px 0px -24px 0px' },
    );

    const revealVisibleNow = () => {
      const triggerY = window.innerHeight * 0.96;
      getTargets().forEach((el) => {
        if (el.classList.contains('is-in-view')) return;
        const rect = el.getBoundingClientRect();
        if (rect.top <= triggerY && rect.bottom >= -40) {
          el.classList.add('is-in-view');
          observer.unobserve(el);
        }
      });
    };

    const registerElements = () => {
      const parentCounters = new Map<HTMLElement | null, number>();
      getTargets().forEach((el) => {
        if (observedSet.has(el)) return;
        observedSet.add(el);
        const parent = el.parentElement;
        const idx = parentCounters.get(parent) ?? 0;
        parentCounters.set(parent, idx + 1);
        el.style.setProperty('--reveal-delay', `${(idx % 4) * 70}ms`);
        observer.observe(el);
      });
      window.requestAnimationFrame(revealVisibleNow);
    };

    root.classList.add('pf-anim-ready');
    registerElements();

    // Watch <main> for newly mounted cards when users switch category tabs
    const mainEl = document.querySelector('main');
    const mutationObserver =
      mainEl && typeof MutationObserver !== 'undefined'
        ? new MutationObserver(() => registerElements())
        : null;
    if (mainEl && mutationObserver) {
      mutationObserver.observe(mainEl, { childList: true, subtree: true });
    }

    window.addEventListener('scroll', revealVisibleNow, { passive: true });
    window.addEventListener('resize', revealVisibleNow, { passive: true });

    // Subtle interactive 3D card tilt on desktop fine-pointer devices
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;
    const tiltCards = isFinePointer
      ? Array.from(document.querySelectorAll<HTMLElement>('.pf-project-card, .pf-hero-visual'))
      : [];

    const cleanups: (() => void)[] = [];
    tiltCards.forEach((card) => {
      const onMove = (event: MouseEvent) => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / Math.max(rect.width, 1) - 0.5;
        const y = (event.clientY - rect.top) / Math.max(rect.height, 1) - 0.5;
        card.style.setProperty('--tilt-rx', `${(-y * 3.8).toFixed(2)}deg`);
        card.style.setProperty('--tilt-ry', `${(x * 4.4).toFixed(2)}deg`);
      };
      const onLeave = () => {
        card.style.setProperty('--tilt-rx', '0deg');
        card.style.setProperty('--tilt-ry', '0deg');
      };
      card.addEventListener('mousemove', onMove);
      card.addEventListener('mouseleave', onLeave);
      cleanups.push(() => {
        card.removeEventListener('mousemove', onMove);
        card.removeEventListener('mouseleave', onLeave);
      });
    });

    return () => {
      root.classList.remove('pf-anim-ready');
      observer.disconnect();
      mutationObserver?.disconnect();
      window.removeEventListener('scroll', revealVisibleNow);
      window.removeEventListener('resize', revealVisibleNow);
      cleanups.forEach((fn) => fn());
    };
  }, [enabled]);
}
