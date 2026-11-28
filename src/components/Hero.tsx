import React, { useRef, useState } from 'react';
import { useBackgroundVideo } from '../hooks/useBackgroundVideo';
import { getPublicVideo } from '../utils/media';

const HERO_VIDEO = getPublicVideo('DJI_0009.MP4');

const Hero: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoError, setVideoError] = useState(false);

  useBackgroundVideo(videoRef);

  return (
    <section id="home" className="relative overflow-hidden bg-ink min-h-[100svh] min-h-screen flex items-center">
      {/* Background video */}
      <div className="absolute inset-0 z-0">
        {!videoError && (
          <video
            ref={videoRef}
            className="w-full h-full object-cover opacity-50"
            src={HERO_VIDEO}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            aria-hidden="true"
            tabIndex={-1}
            onError={() => setVideoError(true)}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-ink/60 via-ink/40 to-ink/85" />
      </div>

      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-28 md:py-32">
        <div className="text-center">
          <div className="inline-flex items-center px-4 py-2 mb-6 border border-accent/40 bg-accent/10 text-white font-mono text-[12px] tracking-[1.4px] uppercase">
            <span className="inline-block w-1.5 h-1.5 bg-accent mr-2.5" aria-hidden="true" />
            UAV ND · University of Notre Dame
          </div>

          <h1 className="headline text-4xl md:text-6xl lg:text-[4.5rem] text-paper mb-6">
            Building the Future of Unmanned Flight
          </h1>

          <p className="text-lg md:text-xl text-white/95 max-w-3xl mx-auto mb-10 leading-relaxed">
            Undergraduate-led research and development club in autonomous systems, aerial robotics, and real-world UAV applications.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <a href="#competitions" className="btn-primary">Explore Competitions</a>
            <a href="#contact" className="btn-secondary">Get Involved</a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
