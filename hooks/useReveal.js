'use client';
import { useEffect, useRef } from 'react';

/**
 * Attach to any container — all children with class "reveal"
 * will animate in when they enter the viewport.
 *
 * Usage:
 *   const ref = useReveal();
 *   <div ref={ref}>
 *     <div className="reveal">...</div>
 *   </div>
 */
export function useReveal(options = {}) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const targets = el.querySelectorAll('.reveal');
    if (!targets.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry, i) => {
          if (entry.isIntersecting) {
            // Stagger by index
            const delay = (entry.target.dataset.delay || 0) * 1000;
            setTimeout(() => entry.target.classList.add('visible'), delay);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, ...options }
    );

    targets.forEach((t, i) => {
      if (!t.dataset.delay) t.dataset.delay = i * 0.08;
      observer.observe(t);
    });

    return () => observer.disconnect();
  }, []);

  return ref;
}