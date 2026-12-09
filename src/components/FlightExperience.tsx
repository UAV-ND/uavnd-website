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
    script.src = `${process.env.PUBLIC_URL || ''}/flight-concept-runtime.js?v=vio-embed-13&t=${Date.now()}`;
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
