import React from 'react';
import { Award, Handshake, Users, Briefcase } from 'lucide-react';
import SectionHeader from './SectionHeader';

const Sponsors: React.FC = () => {
  const partnershipBenefits = [
    {
      icon: Users,
      title: "Talent Pipeline",
      description: "Direct access to top engineering students for internships and full-time positions"
    },
    {
      icon: Briefcase,
      title: "Industry Projects",
      description: "Collaborate on real-world UAV projects and cutting-edge research initiatives"
    },
    {
      icon: Award,
      title: "Brand Recognition",
      description: "Showcase your company's commitment to aerospace education and innovation"
    },
    {
      icon: Handshake,
      title: "Networking",
      description: "Connect with faculty, students, and industry professionals at exclusive events"
    }
  ];

  return (
    <section id="sponsors" className="section-padding grain bg-ink">
      <div className="relative z-[2]">
        <SectionHeader
          index="05"
          label="SPONSORS"
          title={<>Partnering for<br />innovation.</>}
          description="What partnering with UAV ND offers your engineering and recruiting teams."
        />

        <div id="partner" className="border border-line p-8 md:p-10 bg-arch-bg flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-14">
          <div>
            <p className="font-mono text-[11px] tracking-[1px] text-accent-light mb-3">SPONSORSHIP</p>
            <h3 className="headline text-[clamp(28px,4vw,42px)] mb-3">Become a sponsor.</h3>
            <p className="text-[14px] text-white/95 max-w-md mb-5">
              Support the next generation of UAV engineers. Your partnership sustains innovation and education.
            </p>
            <p className="text-[14px] leading-[1.7] text-white/95 max-w-md mb-4">
              Our first sponsorship, in 2022, was a partnership with{' '}
              <span className="text-paper font-bold">Boeing</span>.
            </p>
            <p className="text-[14px] leading-[1.7] text-white/95 max-w-md m-0">
              Talk to <span className="text-paper font-bold">Batyrkhan Alimzhanov</span>, Corporate Relations &amp; Funding
              Lead, at <span className="font-mono text-[13px] text-paper">balimzha@nd.edu</span>.
            </p>
            <p className="font-mono text-[12px] text-white/80 mt-3 m-0">
              See the proof:{' '}
              <a href="#aimm" className="text-accent-soft hover:text-paper underline decoration-accent/40 underline-offset-4 transition-colors">competition results</a>
              {' · '}
              <a href="#outcomes" className="text-accent-soft hover:text-paper underline decoration-accent/40 underline-offset-4 transition-colors">where alumni work</a>
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <a href="#contact-form" data-contact-topic="sponsorship" className="btn-primary">Partner with us</a>
            <a href="mailto:balimzha@nd.edu?subject=UAV%20ND%20sponsorship" className="btn-secondary">Email Batyrkhan</a>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-px bg-line border border-line">
          {partnershipBenefits.map((benefit) => {
            const Icon = benefit.icon;
            return (
              <div key={benefit.title} className="bg-dark-surface p-7 hover:bg-[#24282a] transition-colors">
                <div className="w-11 h-11 border border-line flex items-center justify-center text-accent mb-4">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="text-[16px] font-bold text-paper mb-2 uppercase tracking-tight">{benefit.title}</h3>
                <p className="font-mono text-[12px] leading-[1.7] text-white/95">{benefit.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Sponsors;
