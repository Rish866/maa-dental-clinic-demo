'use client';

import dynamic from 'next/dynamic';
import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import type { Rig } from './Scene';
import { ScrollRig } from './ScrollRig';
import { chapters } from '../lib/clinic';

const Scene = dynamic(() => import('./Scene'), { ssr: false });

class CanvasBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onError(); }
  render() { return this.state.failed ? null : this.props.children; }
}

export function Hero({ onBook }: { onBook: (treatment?: string) => void }) {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const rig = useRef<Rig>({ progress: 0, pointerX: 0, pointerY: 0 });
  const [mode, setMode] = useState({ compact: false, reduced: true, initialized: false });
  const [scene, setScene] = useState<'idle' | 'loading' | 'ready' | 'fallback'>('idle');
  const [renderStarted, setRenderStarted] = useState(false);
  const [active, setActive] = useState(true);
  const [chapter, setChapter] = useState(-1);
  const onReady = useCallback(() => setScene((current) => current === 'fallback' ? current : 'ready'), []);
  const onCreated = useCallback(() => setRenderStarted(true), []);
  const onError = useCallback(() => setScene('fallback'), []);

  useEffect(() => {
    const compact = window.matchMedia('(max-width: 760px), (pointer: coarse)');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setMode({ compact: compact.matches, reduced: reduced.matches, initialized: true });
    update();
    compact.addEventListener('change', update);
    reduced.addEventListener('change', update);
    // Check support before mounting the renderer.
    const context = document.createElement('canvas').getContext('webgl2');
    context?.getExtension('WEBGL_lose_context')?.loseContext();
    setScene(context ? 'loading' : 'fallback');
    return () => {
      compact.removeEventListener('change', update);
      reduced.removeEventListener('change', update);
    };
  }, []);

  useEffect(() => {
    if (scene !== 'loading') return;
    const timer = window.setTimeout(onError, 10000);
    return () => window.clearTimeout(timer);
  }, [scene, onError]);

  useEffect(() => {
    if (!stage.current) return;
    const observer = new IntersectionObserver(([entry]) => setActive(entry.isIntersecting));
    observer.observe(stage.current);
    return () => observer.disconnect();
  }, []);

  const story = !mode.reduced && scene !== 'fallback' && chapter >= 0 ? chapters[chapter] : null;
  const pin = mode.initialized && !mode.reduced && scene !== 'fallback';
  const progress = scene === 'ready' ? 100 : renderStarted ? 70 : 30;

  return <section className="hero" ref={section} aria-label="Precision dentistry">
    <div className="hero-stage" ref={stage} data-chapter={story ? chapter : 'intro'}
      onPointerMove={(event) => {
        if (mode.reduced || mode.compact || event.pointerType !== 'mouse') return;
        const bounds = event.currentTarget.getBoundingClientRect();
        rig.current.pointerX = (event.clientX - bounds.left) / bounds.width * 2 - 1;
        rig.current.pointerY = 1 - (event.clientY - bounds.top) / bounds.height * 2;
        event.currentTarget.style.setProperty('--parallax-x', `${rig.current.pointerX * 15}px`);
        event.currentTarget.style.setProperty('--parallax-y', `${rig.current.pointerY * 15}px`);
      }}
      onPointerLeave={(event) => {
        rig.current.pointerX = rig.current.pointerY = 0;
        event.currentTarget.style.removeProperty('--parallax-x');
        event.currentTarget.style.removeProperty('--parallax-y');
      }}>
      <div className="hero-art" aria-hidden="true" data-ready={scene === 'ready'}>
        <div className="fallback-art"><div className="fallback-crown" /><div className="fallback-collar" /><div className="fallback-thread" /></div>
        {scene !== 'idle' && scene !== 'fallback' && <CanvasBoundary onError={onError}><Scene rig={rig} compact={mode.compact} reduced={mode.reduced} active={active} onCreated={onCreated} onReady={onReady} onError={onError} /></CanvasBoundary>}
      </div>
      <div className="hero-vignette" aria-hidden="true" />
      <div className="hero-instrument" aria-hidden="true"><span /><span /><span /><span /></div>
      <div className="shell hero-inner">
        <div className="hero-content" key={story?.treatment ?? 'intro'}>
          {story ? <>
            <p className="eyebrow"><span /> {story.category}</p>
            <h2>{story.title.split('\n')[0]}<br /><em>{story.title.split('\n')[1]}</em></h2>
            <p className="hero-description">{story.text}</p>
            <button className="pill gold" type="button" onClick={() => onBook(story.treatment)}>Book a Consultation <span aria-hidden="true">↗</span></button>
          </> : <>
            <p className="eyebrow"><span /> DENTAL &amp; POLYCLINIC · VASHI</p>
            <h1><span>Precision Dentistry,</span><em>Crafted for Calm.</em></h1>
            <p className="hero-description">Implants, aligners, family dentistry and skin consultations in Vashi, Navi Mumbai.</p>
            <button className="pill gold" type="button" onClick={() => onBook()}>Book a Consultation <span aria-hidden="true">↗</span></button>
          </>}
        </div>
        <div className="hero-footer">
          <a href="#treatments"><span aria-hidden="true">↓</span>{pin ? 'Scroll to explore or skip to treatments' : 'Explore treatments'}</a>
          {pin && <div className="story-progress" aria-hidden="true">
            {[0, 1, 2].map((index) => <i key={index} data-current={index === chapter} />)}
          </div>}
        </div>
        {(scene === 'loading' || scene === 'ready') && <div className="preloader" data-complete={scene === 'ready'} role="progressbar" aria-label="Preparing the 3D scene" aria-valuenow={progress}><span>Preparing the 3D scene</span><span>{progress}%</span><i style={{ width: `${progress}%` }} /></div>}
      </div>
    </div>
    {pin && <ScrollRig section={section} stage={stage} rig={rig} compact={mode.compact} reduced={mode.reduced} onChapter={setChapter} />}
  </section>;
}
