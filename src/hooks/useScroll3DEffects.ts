import { useEffect } from 'react';

/**
 * Enhances sections and cards in the editorial portfolio with smooth scroll-linked
 * 3D perspective reveals (`[data-scroll-3d]`) and subtle pointer 3D tilt on desktop.
 * Automatically respects `prefers-reduced-motion: reduce`.
 */
export function useScroll3DEffects(enabled: boolean): void {
  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const targets = Array.from(document.querySelectorAll<HTMLElement>('[data-scroll-3d]'));

    if (reducedMotion || typeof IntersectionObserver === 'undefined') {
      targets.forEach((el) => el.classList.add('is-in-view'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in-view');
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -40px 0px' },
    );

    targets.forEach((el) => observer.observe(el));

    // Subtle interactive 3D card tilt on fine-pointer devices (desktop/laptop)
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
        card.style.setProperty('--tilt-rx', `${(-y * 4.5).toFixed(2)}deg`);
        card.style.setProperty('--tilt-ry', `${(x * 5.2).toFixed(2)}deg`);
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
      observer.disconnect();
      cleanups.forEach((fn) => fn());
    };
  }, [enabled]);
}
