import React, { useEffect, useRef } from 'react';
import { createTarotRenderer } from '../animations/tarotAircraft';
import '../flight-concept.scoped.css';

/**
 * VIO-flight-only stage for Competitions.
 * Plays the GPS-denied visual-inertial odometry sequence.
 */
const FlightExperience: React.FC = () => {
  const rootRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const scene = document.getElementById('scene') as HTMLCanvasElement | null;
    if (!scene) return;

    // Already running against this canvas
    if (window.__UAV_FLIGHT_RUNTIME_READY__ && scene.dataset.runtime === 'vio') {
      return;
    }

    // Remove any previous injector so a fresh runtime can bind to current DOM
    document.querySelectorAll('script[data-uav-flight-runtime]').forEach((el) => el.remove());
    window.__UAV_FLIGHT_RUNTIME_READY__ = false;
    window.__UAV_FLIGHT_RUNTIME__ = undefined;
    window.__UAV_CREATE_TAROT_RENDERER__ = createTarotRenderer;

    const script = document.createElement('script');
    script.src = `${process.env.PUBLIC_URL || ''}/flight-concept-runtime.js?v=vio-embed-14&t=${Date.now()}`;
    script.async = false;
    script.dataset.uavFlightRuntime = 'vio';
    script.onload = () => {
      scene.dataset.runtime = 'vio';
      window.dispatchEvent(new Event('resize'));
    };
    script.onerror = () => {
      console.error('[UAV] flight-concept-runtime.js failed to load');
    };
    document.body.appendChild(script);

    return () => {
      // Keep animation alive across StrictMode remounts in the same session.
    };
  }, []);

  return (
    <section
      id="experience"
      className="is-vio-only"
      aria-label="GPS-denied VIO flight animation"
      ref={rootRef}
    >
      <div id="stage" className="is-vio">
        <canvas
          id="scene"
          role="img"
          aria-label="Simulated GPS-denied flight with visual-inertial odometry feature map and trajectory"
        />
        <div className="canvas-frame" aria-hidden="true" />

        <aside className="vio-panel" id="vio-panel" aria-label="Simulated visual-inertial odometry">
          <div className="vio-status">
            <i />
            <span id="vio-state">TRACKING FEATURES</span>
          </div>
          <div className="vio-metrics">
            <div>
              <small>MAPPED FEATURES</small>
              <strong id="vio-features">0</strong>
            </div>
            <div>
              <small>SIMULATED PATH</small>
              <strong id="vio-distance">0.0 m</strong>
            </div>
          </div>
          <div className="vio-legend">
            <span>
              <i />
              ESTIMATED TRAJECTORY
            </span>
            <span>
              <i className="feature" />
              3D FEATURE LANDMARKS
            </span>
          </div>
          <p className="vio-simulation">
            ILLUSTRATIVE VIO · CAMERA + IMU · NO GPS
            <br />
            SIMULATED LANDMARKS AND TRAJECTORY
          </p>
        </aside>

        {/* Pause control: inline styles beat the scoped `#experience button` reset. */}
        <button
          id="play"
          type="button"
          style={{
            position: 'absolute',
            right: '7%',
            bottom: 24,
            zIndex: 5,
            minHeight: 44,
            padding: '0 14px',
            display: 'inline-flex',
            alignItems: 'center',
            fontFamily: "'IBM Plex Mono', ui-monospace, monospace",
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: '1px',
            textTransform: 'uppercase',
            color: '#F0D48A',
            background: 'rgba(23,25,26,0.85)',
            border: '1px solid rgba(255,255,255,0.15)',
          }}
        >
          <span id="playIcon" style={{ display: 'none' }} aria-hidden="true" />
          <span id="playText">Pause flight</span>
        </button>

        <div className="hero-meta">
          <strong>TAROT 650 / VIO FLIGHT</strong>
          <br />
          <span className="coordinates">GPS-DENIED · CAMERA + IMU</span>
        </div>
      </div>
    </section>
  );
};

declare global {
  interface Window {
    __UAV_FLIGHT_RUNTIME__?: boolean | string;
    __UAV_FLIGHT_RUNTIME_READY__?: boolean;
    __UAV_CREATE_TAROT_RENDERER__?: typeof createTarotRenderer;
  }
}

export default FlightExperience;
