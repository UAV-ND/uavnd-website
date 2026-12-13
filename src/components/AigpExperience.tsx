import React, { useEffect, useRef, useState } from 'react';
import { Square } from 'lucide-react';
import { drawCourse, drawFpv, GATE_COUNT, LOOP_SECONDS, raceFrame, STILL_TIME } from '../animations/aigpRace';
import { createGateVision, MASK_HEIGHT, MASK_WIDTH } from '../animations/aigpVision';

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

// Two synchronized canvases: the course seen from an orbiting camera, and the
// drone's FPV camera feed. Pauses off-screen, in hidden tabs, and for reduced motion.
const AigpExperience: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const courseRef = useRef<HTMLCanvasElement>(null);
  const fpvRef = useRef<HTMLCanvasElement>(null);
  const maskRef = useRef<HTMLCanvasElement>(null);
  const progressRef = useRef<HTMLProgressElement>(null);
  // Reduced motion shows a still frame mid-course, lining up a gate.
  const time = useRef(window.matchMedia?.(REDUCED_MOTION).matches ? STILL_TIME : 0);
  const [phase, setPhase] = useState(raceFrame(time.current).phase);
  const [corners, setCorners] = useState(0);
  const [stopped, setStopped] = useState(false);

  useEffect(() => {
    const course = courseRef.current;
    const fpv = fpvRef.current;
    const mask = maskRef.current;
    const courseCtx = course?.getContext('2d');
    const fpvCtx = fpv?.getContext('2d');
    const section = sectionRef.current;
    if (!course || !fpv || !mask || !courseCtx || !fpvCtx || !section) return;

    const detect = createGateVision(mask);
    const motion = window.matchMedia?.(REDUCED_MOTION);

    const sizes = { cw: 0, ch: 0, fw: 0, fh: 0 };
    let visible = typeof IntersectionObserver === 'undefined';
    let frameId = 0;
    let last: number | undefined;

    const fit = (canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) => {
      const box = canvas.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(box.width * ratio);
      canvas.height = Math.round(box.height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      return [box.width, box.height];
    };

    const render = () => {
      if (!sizes.cw || !sizes.fw) return;
      const frame = raceFrame(time.current);
      drawCourse(courseCtx, sizes.cw, sizes.ch, time.current, frame);
      drawFpv(fpvCtx, sizes.fw, sizes.fh, frame, (ctx, w, h) => setCorners(detect(ctx, w, h)));
      if (progressRef.current) progressRef.current.value = frame.progress;
      setPhase(frame.phase);
    };

    const resize = () => {
      [sizes.cw, sizes.ch] = fit(course, courseCtx);
      [sizes.fw, sizes.fh] = fit(fpv, fpvCtx);
      render();
    };

    const tick = (now: number) => {
      frameId = 0;
      const elapsed = last === undefined ? 0 : Math.min(0.1, (now - last) / 1000);
      last = now;
      time.current = (time.current + elapsed) % LOOP_SECONDS;
      render();
      sync();
    };

    const sync = () => {
      if (!stopped && !motion?.matches && visible && !document.hidden) {
        if (!frameId) frameId = requestAnimationFrame(tick);
      } else {
        cancelAnimationFrame(frameId);
        frameId = 0;
        last = undefined;
      }
    };

    const viewport =
      typeof IntersectionObserver === 'undefined'
        ? null
        : new IntersectionObserver(
            ([entry]) => {
              visible = entry.isIntersecting;
              sync();
            },
            { threshold: 0.05 }
          );
    viewport?.observe(section);

    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(resize);
    observer?.observe(course);
    observer?.observe(fpv);
    if (!observer) window.addEventListener('resize', resize);

    motion?.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    resize();
    sync();

    return () => {
      cancelAnimationFrame(frameId);
      viewport?.disconnect();
      observer?.disconnect();
      window.removeEventListener('resize', resize);
      motion?.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
    };
  }, [stopped]);

  const stop = () => {
    time.current = 0;
    setStopped(true);
  };

  return (
    <section ref={sectionRef} className="border-t border-line bg-[#191d1f] lg:col-span-12 lg:order-3" aria-labelledby="aigp-run-title">
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <div className="relative">
          <canvas
            ref={courseRef}
            className="block h-[360px] w-full sm:h-[440px] lg:h-[520px]"
            role="img"
            aria-label={`Simulated S-shaped race course with ${GATE_COUNT} orange gates. The drone takes off beside gate 1, climbs and descends through the course, then holds airborne across the map after gate 10.`}
          />
          <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-3 px-4 pt-4 sm:px-10 sm:pt-8">
            <div>
              <h4 id="aigp-run-title" className="font-mono text-[11px] uppercase tracking-[1px] text-white/75 m-0">
                Autonomous gate run
              </h4>
              <p className="mt-2 mb-0 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[1px] text-[#FF8A47]" role="status">
                <span className="h-1.5 w-1.5 shrink-0 bg-[#FF6B1A]" aria-hidden="true" />
                {phase}
              </p>
              <p className="mt-2 mb-0 font-mono text-[10px] uppercase tracking-[1px] text-white/55">Simulated course</p>
            </div>
            <button
              type="button"
              onClick={stop}
              disabled={stopped}
              className="flex min-h-[44px] shrink-0 items-center gap-2 border border-line bg-[#191d1f]/85 px-3 font-mono text-[11px] uppercase tracking-[1px] text-paper enabled:hover:text-accent-soft enabled:hover:border-accent/50 disabled:opacity-50 transition-colors"
              aria-label="Stop gate run animation and return to the start"
            >
              <Square className="h-3.5 w-3.5" aria-hidden="true" />
              Stop
            </button>
          </div>
        </div>

        <div className="border-t lg:border-t-0 lg:border-l border-line bg-[#141718] p-4 sm:p-6 flex flex-col justify-center">
          <p className="font-mono text-[11px] uppercase tracking-[1px] text-white/70 mb-3 flex items-center gap-2">
            <span className="h-1.5 w-1.5 bg-[#FF6B1A]" aria-hidden="true" />
            FPV feed
          </p>
          <div className="border border-line">
            <canvas
              ref={fpvRef}
              className="block w-full aspect-video"
              role="img"
              aria-label="Simulated first-person camera feed with outer gate corners in green and inner opening corners in cyan."
            />
          </div>
          <div className="mt-4 grid grid-cols-[minmax(80px,1fr)_minmax(0,2fr)] items-center gap-4">
            <canvas
              ref={maskRef}
              width={MASK_WIDTH}
              height={MASK_HEIGHT}
              className="block w-full border border-line"
              role="img"
              aria-label="HSV mask showing pixels that match the orange gate color."
            />
            <div className="font-mono text-[10px] uppercase tracking-[1px]">
              <p className="m-0 text-white/65">HSV gate mask</p>
              {corners > 0 ? (
                <>
                  <p className="mt-1 mb-0 text-[#b7ff25]">Outer frame · 4 corners</p>
                  <p className={`mt-1 mb-0 ${corners === 8 ? 'text-[#67e8f9]' : 'text-white/55'}`}>
                    {corners === 8 ? 'Inner opening · 4 corners' : 'Searching for inner opening'}
                  </p>
                </>
              ) : (
                <p className="mt-1 mb-0 text-white/55">Searching for gate corners</p>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-line px-6 py-3 sm:px-10">
        <progress
          ref={progressRef}
          max={1}
          value={0}
          className="block h-px w-full appearance-none bg-white/15 [&::-moz-progress-bar]:bg-[#FF6B1A] [&::-webkit-progress-bar]:bg-white/15 [&::-webkit-progress-value]:bg-[#FF6B1A]"
          aria-label="Run progress"
        />
        <div className="mt-2 flex justify-between gap-2 font-mono text-[10px] uppercase tracking-[1px] text-white/55">
          <span>Takeoff</span>
          <span>Gates 1–{GATE_COUNT}</span>
          <span>Airborne finish</span>
        </div>
      </div>
    </section>
  );
};

export default AigpExperience;
