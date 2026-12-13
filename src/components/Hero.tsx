import React, { useRef, useState } from 'react';
import { useBackgroundVideo } from '../hooks/useBackgroundVideo';
import { getPublicVideo } from '../utils/media';

const HERO_VIDEO = getPublicVideo('DJI_0009.MP4');
const HERO_POSTER = getPublicVideo('hero-poster.jpg');

const RESULTS: { label: string; text: string; href?: string }[] = [
  { label: 'AIMM ICC 2026', text: 'Fastest mission completion time', href: '#aimm' },
  { label: 'Anduril AI Grand Prix 2026', text: 'Advanced to Virtual Qualifier 2', href: '#aigp' },
  { label: 'Alumni', text: 'Boeing · Lockheed Martin · Anduril · P&G', href: '#outcomes' },
];

const Hero: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoError, setVideoError] = useState(false);

  useBackgroundVideo(videoRef);

  return (
    <section id="home" className="relative overflow-hidden bg-ink min-h-[100svh] min-h-screen flex flex-col">
      {/* Background video */}
      <div className="absolute inset-0 z-0">
        {!videoError && (
          <video
            ref={videoRef}
            className="w-full h-full object-cover opacity-50"
            src={HERO_VIDEO}
            poster={HERO_POSTER}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            aria-hidden="true"
            tabIndex={-1}
            onError={() => setVideoError(true)}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-ink/60 via-ink/40 to-ink/85" />
      </div>

      <div className="relative z-10 flex-1 flex items-center w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-12 md:pt-32 md:pb-16">
        <div className="text-center w-full">
          <div className="inline-flex items-center px-4 py-2 mb-6 border border-accent/40 bg-accent/10 text-white font-mono text-[12px] tracking-[1.4px] uppercase">
            <span className="inline-block w-1.5 h-1.5 bg-accent mr-2.5" aria-hidden="true" />
            UAV ND · University of Notre Dame
          </div>

          <h1 className="headline text-4xl md:text-6xl lg:text-[4.5rem] text-paper mb-6 [text-wrap:balance]">
            Building the Future of Unmanned Flight
          </h1>

          <p className="text-lg md:text-xl text-white/95 max-w-3xl mx-auto mb-10 leading-relaxed">
            Undergraduate-led research and development club in autonomous systems, aerial robotics, and real-world UAV applications.
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 sm:gap-4 w-full max-w-[280px] sm:max-w-none mx-auto">
            <a href="#join" className="btn-primary sm:min-w-[200px]">Join UAV ND</a>
            <a href="#partner" className="btn-primary sm:min-w-[200px]">Partner with us</a>
          </div>
        </div>
      </div>

      <div className="relative z-10 border-t border-line bg-ink px-[6%] md:px-[7%]">
        <ul className="grid grid-cols-1 md:grid-cols-3 gap-px bg-line" aria-label="Recent results">
          {RESULTS.map((result) => (
            <li key={result.label} className="bg-ink px-4 md:px-8 py-4 md:py-5">
              <p className="font-mono text-[11px] tracking-[1px] uppercase text-accent-soft mb-1">{result.label}</p>
              <p className="text-[15px] leading-snug text-paper m-0">
                {result.href ? (
                  <a href={result.href} className="underline decoration-white/30 underline-offset-4 hover:decoration-accent-light transition-colors">
                    {result.text}
                  </a>
                ) : (
                  result.text
                )}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default Hero;
