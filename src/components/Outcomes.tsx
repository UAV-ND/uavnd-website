import React from 'react';
import boeingLogo from '../img/boeing.jpg';
import lockheedLogo from '../img/lm.png';
import andurilLogo from '../img/Anduril_Logo_UAS_53b9c9ea1c.jpg';
import pgLogo from '../img/procter-Gamble-0٣-scaled.jpg';
import SectionHeader from './SectionHeader';

const Outcomes: React.FC = () => {
  const alumniCompanies = [
    {
      name: "Boeing",
      logo: boeingLogo,
    },
    {
      name: "Lockheed Martin",
      logo: lockheedLogo,
    },
    {
      name: "Anduril Industries",
      logo: andurilLogo,
    },
    {
      name: "Procter & Gamble",
      logo: pgLogo,
    }
  ];

  return (
    <section id="outcomes" className="section-padding grain bg-dark-surface">
      <div className="relative z-[2]">
        <SectionHeader
          index="06"
          label="OUTCOMES"
          title={<>Where alumni<br />soar.</>}
          description="Graduates applying UAV ND skills at leading aerospace and technology companies."
        />

        <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-line border border-line mb-14">
          {alumniCompanies.map((company) => (
            <div
              key={company.name}
              className="bg-ink p-8 flex flex-col items-center justify-center min-h-[180px]"
            >
              <img
                src={company.logo}
                alt={`${company.name} logo`}
                className="h-16 md:h-20 w-full max-w-[160px] object-contain mb-4 saturate-[0.9]"
              />
              <h3 className="font-mono text-[11px] tracking-[1px] uppercase text-white m-0">
                {company.name}
              </h3>
            </div>
          ))}
        </div>

        <div className="border border-line p-8 md:p-10 bg-arch-bg flex flex-col md:flex-row md:items-end md:justify-between gap-6">
          <div>
            <p className="font-mono text-[11px] tracking-[1px] text-accent-light mb-3">FOR SPONSORS</p>
            <h3 className="headline text-[clamp(28px,4vw,42px)] mb-3">Back the next roster.</h3>
            <p className="text-[14px] text-white/95 max-w-md">
              The engineers who went on to these companies trained here. Meet the members building now, or partner with the club.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <a href="#contact-form" data-contact-topic="sponsorship" className="btn-primary">Partner with us</a>
            <a href="#team" className="btn-secondary">Meet Current Members</a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Outcomes;
