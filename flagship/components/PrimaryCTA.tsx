'use client';

import type { PointerEvent, ReactNode } from 'react';

export function PrimaryCTA({ onClick, children = 'Book a Consultation' }: {
  onClick: () => void; children?: ReactNode;
}) {
  function move(event: PointerEvent<HTMLButtonElement>) {
    if (event.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty('--pull-x', `${(event.clientX - rect.left - rect.width / 2) * 0.13}px`);
    event.currentTarget.style.setProperty('--pull-y', `${(event.clientY - rect.top - rect.height / 2) * 0.32}px`);
  }
  function reset(event: PointerEvent<HTMLButtonElement>) {
    event.currentTarget.style.removeProperty('--pull-x');
    event.currentTarget.style.removeProperty('--pull-y');
  }
  return <button className="pill gold magnetic" type="button" onClick={onClick} onPointerMove={move} onPointerLeave={reset} onPointerCancel={reset}>
    <span className="magnetic-label">{children} <span aria-hidden="true">↗</span></span>
  </button>;
}
