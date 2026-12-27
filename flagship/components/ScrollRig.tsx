'use client';

import { useEffect, type MutableRefObject, type RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import type { Rig } from './Scene';

export function ScrollRig({ section, stage, rig, compact, reduced, onChapter }: {
  section: RefObject<HTMLElement | null>;
  stage: RefObject<HTMLDivElement | null>;
  rig: MutableRefObject<Rig>;
  compact: boolean;
  reduced: boolean;
  onChapter: (index: number) => void;
}) {
  useEffect(() => {
    if (!stage.current || !section.current || reduced) {
      rig.current.progress = 0;
      onChapter(-1);
      return;
    }
    gsap.registerPlugin(ScrollTrigger);
    const lenis = compact ? null : new Lenis({
      duration: 0.95,
      prevent: (element) => element.closest('dialog') !== null,
    });
    const tick = (seconds: number) => lenis?.raf(seconds * 1000);
    lenis?.on('scroll', ScrollTrigger.update);
    if (lenis) gsap.ticker.add(tick);

    let current = -1;
    const trigger = ScrollTrigger.create({
      trigger: section.current,
      pin: stage.current,
      start: 'top top',
      end: () => `+=${Math.round(window.innerHeight * (compact ? 2.25 : 3.1))}`,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onUpdate: ({ progress }) => {
        rig.current.progress = progress;
        const chapter = progress >= 0.73 ? 2 : progress >= 0.46 ? 1 : progress >= 0.21 ? 0 : -1;
        if (chapter !== current) {
          current = chapter;
          onChapter(chapter);
        }
      },
    });
    return () => {
      trigger.kill();
      if (lenis) gsap.ticker.remove(tick);
      lenis?.destroy();
    };
  }, [section, stage, rig, compact, reduced, onChapter]);
  return null;
}
