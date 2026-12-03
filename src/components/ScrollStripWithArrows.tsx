import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface ScrollStripWithArrowsProps {
  dir?: 'ltr' | 'rtl';
  ariaLabel: string;
  role?: string;
  className?: string;
  hideArrowsWhenFits?: boolean;
  children: React.ReactNode;
}

/** Horizontal scroll container with directional Left/Right arrow buttons and fade masks. */
export const ScrollStripWithArrows: React.FC<ScrollStripWithArrowsProps> = ({
  dir = 'ltr',
  ariaLabel,
  role = 'group',
  className = '',
  hideArrowsWhenFits = true,
  children,
}) => {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const [state, setState] = useState({
    hasOverflow: false,
    canStart: false,
    canEnd: false,
  });

  const updateScroll = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    if (maxScroll <= 2) {
      setState((prev) =>
        prev.hasOverflow || prev.canStart || prev.canEnd
          ? { hasOverflow: false, canStart: false, canEnd: false }
          : prev
      );
      return;
    }
    const scrolled = Math.abs(el.scrollLeft);
    const canStart = scrolled > 2;
    const canEnd = scrolled < maxScroll - 2;
    setState((prev) =>
      prev.hasOverflow === true && prev.canStart === canStart && prev.canEnd === canEnd
        ? prev
        : { hasOverflow: true, canStart, canEnd }
    );
  }, []);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    updateScroll();
    const ro = new ResizeObserver(() => updateScroll());
    ro.observe(el);
    window.addEventListener('resize', updateScroll);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', updateScroll);
    };
  }, [children, updateScroll]);

  const scrollByStep = (direction: 'start' | 'end') => {
    const el = scrollerRef.current;
    if (!el) return;
    const step = Math.max(150, Math.round(el.clientWidth * 0.6));
    const isRtl = dir === 'rtl';
    const delta = direction === 'end' ? (isRtl ? -step : step) : isRtl ? step : -step;
    el.scrollBy({ left: delta, behavior: 'smooth' });
  };

  const showArrows = !hideArrowsWhenFits || state.hasOverflow;

  return (
    <div className={`flex min-w-0 items-center gap-1 ${className}`}>
      {showArrows && (
        <button
          type="button"
          onClick={() => scrollByStep('start')}
          disabled={!state.canStart}
          aria-label={`Scroll ${ariaLabel} backward`}
          className={`relative flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition-colors ${
            state.canStart
              ? 'border-[var(--accent)] bg-[var(--accent-bg)] text-[var(--accent-text)] cursor-pointer hover:brightness-95'
              : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-subtle)] opacity-35 cursor-default'
          }`}
        >
          {dir === 'rtl' ? (
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          {state.canStart && (
            <span
              aria-hidden="true"
              className="absolute top-0.5 right-0.5 h-1.5 w-1.5 rounded-full bg-[var(--accent)]"
            />
          )}
        </button>
      )}

      <div
        ref={scrollerRef}
        role={role}
        aria-label={ariaLabel}
        onScroll={updateScroll}
        className={`tab-scroller flex min-w-0 flex-1 items-center gap-1 overflow-x-auto whitespace-nowrap ${
          state.canStart ? 'more-start' : ''
        } ${state.canEnd ? 'more-end' : ''}`}
      >
        {children}
      </div>

      {showArrows && (
        <button
          type="button"
          onClick={() => scrollByStep('end')}
          disabled={!state.canEnd}
          aria-label={`Scroll ${ariaLabel} forward`}
          className={`relative flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition-colors ${
            state.canEnd
              ? 'border-[var(--accent)] bg-[var(--accent-bg)] text-[var(--accent-text)] cursor-pointer hover:brightness-95'
              : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-subtle)] opacity-35 cursor-default'
          }`}
        >
          {dir === 'rtl' ? (
            <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          {state.canEnd && (
            <span
              aria-hidden="true"
              className="absolute top-0.5 right-0.5 h-1.5 w-1.5 rounded-full bg-[var(--accent)]"
            />
          )}
        </button>
      )}
    </div>
  );
};
