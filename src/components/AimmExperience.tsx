import React, { useEffect, useRef, useState } from 'react';
import { Square } from 'lucide-react';
import { detectionChecks, drawDownCam, drawScene, missionFrame, RUN_SECONDS, STILL_TIME, type RingDetection } from '../animations/aimmMission';
import { createRingVision, MASK_SIZE } from '../animations/aimmVision';

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

// The scene from an orbiting camera, plus the drone's downward camera with
// pool-ring detection. Pauses off-screen, in hidden tabs, and for reduced motion.
const AimmExperience: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const sceneRef = useRef<HTMLCanvasElement>(null);
  const camRef = useRef<HTMLCanvasElement>(null);
  const maskRef = useRef<HTMLCanvasElement>(null);
  const progressRef = useRef<HTMLProgressElement>(null);
  const time = useRef(window.matchMedia?.(REDUCED_MOTION).matches ? STILL_TIME : 0);
  const [phase, setPhase] = useState(missionFrame(time.current).phase);
  const [target, setTarget] = useState<{ kind: 'pool' | 'pad' | 'none'; state: 'none' | 'tracking' | 'locked'; checks: string }>({ kind: 'none', state: 'none', checks: '' });
  const [stopped, setStopped] = useState(false);

  useEffect(() => {
    const scene = sceneRef.current;
    const cam = camRef.current;
    const mask = maskRef.current;
    const sceneCtx = scene?.getContext('2d');
    const camCtx = cam?.getContext('2d', { willReadFrequently: true });
    const section = sectionRef.current;
    if (!scene || !cam || !mask || !sceneCtx || !camCtx || !section) return;

    const detect = createRingVision(mask);
    const motion = window.matchMedia?.(REDUCED_MOTION);
    const sizes = { sw: 0, sh: 0, cw: 0, ch: 0 };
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
      if (!sizes.sw || !sizes.cw) return;
      const frame = missionFrame(time.current);
      drawScene(sceneCtx, sizes.sw, sizes.sh, frame);
      let found: RingDetection = { found: false, x: 0.5, y: 0.5, r: 0, w: 0, h: 0, pixels: 0 };
      drawDownCam(camCtx, sizes.cw, sizes.ch, frame, (ctx) => {
        found = detect(ctx, frame.cvTarget);
        return found;
      });
      const locked = frame.cvTarget === 'pad' ? frame.padLock : frame.lock || frame.mode === 'hold';
      const checks = detectionChecks(found, frame.cvTarget)
        .filter((c) => c.ok)
        .map((c) => c.label.split(' · ')[0])
        .join(' · ');
      const next = { kind: frame.cvTarget, state: !found.found ? 'none' : locked ? 'locked' : 'tracking', checks } as const;
      setTarget((prev) => (prev.kind === next.kind && prev.state === next.state && prev.checks === next.checks ? prev : next));
      if (progressRef.current) progressRef.current.value = frame.progress;
      setPhase(frame.phase);
    };

    const resize = () => {
      [sizes.sw, sizes.sh] = fit(scene, sceneCtx);
      [sizes.cw, sizes.ch] = fit(cam, camCtx);
      render();
    };

    const tick = (now: number) => {
      frameId = 0;
      const elapsed = last === undefined ? 0 : Math.min(0.1, (now - last) / 1000);
      last = now;
      time.current = (time.current + elapsed) % RUN_SECONDS;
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
    observer?.observe(scene);
    observer?.observe(cam);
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

  const toggle = () => {
    if (stopped) {
      setStopped(false);
    } else {
      time.current = 0;
      setStopped(true);
    }
  };

  return (
    <section ref={sectionRef} className="border-t border-line bg-[#151b20] lg:col-span-12 lg:order-3" aria-labelledby="aimm-mission-title">
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <div className="relative">
          <canvas
            ref={sceneRef}
            className="block h-[360px] w-full sm:h-[440px] lg:h-[540px]"
            role="img"
            aria-label="Simulated mission: the club's quadcopter takes off from a moving boat, flies to a floating kiddie pool and drops an orange foam dart into it, then holds while the boat completes a buoy slalom, and finally makes a vision-guided precision landing on the moving deck."
          />
          <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-3 px-4 pt-4 sm:px-10 sm:pt-8">
            <div>
              <h4 id="aimm-mission-title" className="font-mono text-[11px] uppercase tracking-[1px] text-white/75 m-0">
                Boat launch, drop and recovery
              </h4>
              <p className="mt-2 mb-0 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[1px] text-[#9edbfa]" role="status">
                <span className="h-1.5 w-1.5 shrink-0 bg-[#9edbfa]" aria-hidden="true" />
                {phase}
              </p>
              <p className="mt-2 mb-0 font-mono text-[10px] uppercase tracking-[1px] text-white/55">Simulated mission</p>
            </div>
            <button
              type="button"
              onClick={toggle}
              className="flex min-h-[44px] shrink-0 items-center gap-2 border border-line bg-[#151b20]/85 px-3 font-mono text-[11px] uppercase tracking-[1px] text-paper hover:text-accent-soft hover:border-accent/50 transition-colors"
              aria-label={stopped ? 'Start the boat mission animation' : 'Stop the boat mission animation and return to the start'}
            >
              <Square className="h-3.5 w-3.5" aria-hidden="true" />
              {stopped ? 'Start' : 'Stop'}
            </button>
          </div>
        </div>

        <div className="border-t lg:border-t-0 lg:border-l border-line bg-[#11171b] p-4 sm:p-6 flex flex-col justify-center">
          <p className="font-mono text-[11px] uppercase tracking-[1px] text-white/70 mb-3 flex items-center gap-2">
            <span className="h-1.5 w-1.5 bg-[#9edbfa]" aria-hidden="true" />
            Down camera
          </p>
          <div className="border border-line w-full max-w-[360px] mx-auto lg:mx-0">
            <canvas
              ref={camRef}
              className="block w-full aspect-square"
              role="img"
              aria-label="Simulated downward camera from the drone: it detects the pool ring to aim the dart drop, then the landing pad on the deck for the precision landing."
            />
          </div>
          <div className="mt-4 grid grid-cols-[minmax(72px,1fr)_minmax(0,2fr)] items-center gap-4 max-w-[360px] mx-auto lg:mx-0 w-full">
            <canvas
              ref={maskRef}
              width={MASK_SIZE}
              height={MASK_SIZE}
              className="block w-full border border-line"
              role="img"
              aria-label="Detection mask in green showing pixels that match the current target: the pool ring, then the landing pad."
            />
            <div className="font-mono text-[10px] uppercase tracking-[1px]">
              <p className="m-0 text-white/65">
                {target.kind === 'pad' ? 'Landing pad mask' : target.kind === 'pool' ? 'Pool ring mask' : 'Vision idle'}
              </p>
              {target.kind === 'none' && <p className="mt-1 mb-0 text-white/55">No target this phase</p>}
              {target.kind !== 'none' && target.state === 'none' && (
                <p className="mt-1 mb-0 text-white/55">Searching for {target.kind === 'pad' ? 'landing pad' : 'pool ring'}</p>
              )}
              {target.kind !== 'none' && target.state === 'tracking' && (
                <p className="mt-1 mb-0 text-[#b7ff25]">{target.kind === 'pad' ? 'Landing pad' : 'Pool ring'} · tracking</p>
              )}
              {target.kind !== 'none' && target.state === 'locked' && (
                <p className="mt-1 mb-0 text-[#b7ff25]">{target.kind === 'pad' ? 'Landing pad' : 'Pool ring'} · locked</p>
              )}
              {target.checks && <p className="mt-1 mb-0 text-[#b7ff25]/80">Detected: {target.checks}</p>}
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-line px-6 py-3 sm:px-10">
        <progress
          ref={progressRef}
          max={1}
          value={0}
          className="block h-px w-full appearance-none bg-white/15 [&::-moz-progress-bar]:bg-[#9edbfa] [&::-webkit-progress-bar]:bg-white/15 [&::-webkit-progress-value]:bg-[#9edbfa]"
          aria-label="Mission progress"
        />
        <div className="mt-2 flex justify-between gap-2 font-mono text-[10px] uppercase tracking-[1px] text-white/55">
          <span>Takeoff</span>
          <span>Dart drop</span>
          <span>Hold · buoy course</span>
          <span>Precision landing</span>
        </div>
      </div>
    </section>
  );
};

export default AimmExperience;
