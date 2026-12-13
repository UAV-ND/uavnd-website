import React from 'react';
import { Github, Instagram, Linkedin } from 'lucide-react';
import ndLeprechaun from '../img/nd-leprechaun.png';
import { LAB_ROOM, MEETING_ROOM } from '../data/meetings';

const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

  const socialLinks = [
    { name: 'Instagram', icon: Instagram, href: 'https://www.instagram.com/uavnd_?igsh=MXVicmVyZDV3cTJvcQ==' },
    { name: 'LinkedIn', icon: Linkedin, href: 'https://www.linkedin.com/in/unmanned-aerial-vehicles-of-notre-dame-0655ba388' },
    { name: 'GitHub', icon: Github, href: 'https://github.com/uavnd-hub' },
  ];

  const quickLinks = [
    { name: 'Competitions', href: '#competitions' },
    { name: 'About', href: '#about' },
    { name: 'Team', href: '#team' },
    { name: 'Sponsors', href: '#sponsors' },
    { name: 'Outcomes', href: '#outcomes' },
    { name: 'Contact', href: '#contact' },
    { name: 'Documentation', href: '#documentation' },
  ];

  return (
    <footer className="grain relative overflow-hidden bg-closing text-paper">
      <div className="relative z-[2] px-[6%] md:px-[7%] pt-[55px] md:pt-[78px] pb-6">
        <div className="font-mono text-[11px] tracking-[1px] text-accent-light mb-6">
          NEXT FLIGHT
        </div>

        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8 mb-12 md:mb-[70px]">
          <div className="flex flex-col sm:flex-row sm:items-end gap-4 md:gap-6 min-w-0">
            <img
              src={ndLeprechaun}
              alt="Notre Dame Fighting Irish leprechaun"
              className="h-[clamp(96px,22vw,220px)] w-auto max-w-[40vw] sm:max-w-none object-contain shrink-0 self-start"
            />
            <h2 className="headline text-[clamp(40px,9vw,90px)] max-w-[680px] m-0 leading-[0.95]">
              Ready to<br />build.
            </h2>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 self-start lg:self-end shrink-0">
            <a href="#join" className="btn-primary sm:min-w-[180px]">Join UAV ND</a>
            <a href="#partner" className="btn-primary sm:min-w-[180px]">Partner with us</a>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-10">
          <div>
            <p id="footer-nav-label" className="font-mono text-[11px] tracking-[1px] text-accent-soft mb-3">NAVIGATION</p>
            <nav aria-labelledby="footer-nav-label">
              <ul className="space-y-2">
                {quickLinks.map((link) => (
                  <li key={link.name}>
                    <a
                      href={link.href}
                      className="font-mono text-[12px] text-white/90 hover:text-white transition-colors"
                    >
                      {link.name}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
          <div>
            <p className="font-mono text-[11px] tracking-[1px] text-accent-soft mb-3">CONTACT</p>
            <p className="font-mono text-[12px] text-white/90 mb-1">
              <a href="mailto:uavnd@nd.edu" className="hover:text-white transition-colors">uavnd@nd.edu</a>
            </p>
            <p className="font-mono text-[12px] text-white/90">Lab: {LAB_ROOM}</p>
            <p className="font-mono text-[12px] text-white/90">Meetings: {MEETING_ROOM}</p>
            <p className="font-mono text-[12px] text-white/90">Notre Dame, IN 46556</p>
          </div>
          <div>
            <p className="font-mono text-[11px] tracking-[1px] text-accent-soft mb-3">CHANNELS</p>
            <div className="flex gap-1 -ml-3">
              {socialLinks.map((social) => {
                const Icon = social.icon;
                return (
                  <a
                    key={social.name}
                    href={social.href}
                    className="inline-flex items-center justify-center w-11 h-11 text-white hover:text-accent-soft transition-colors"
                    aria-label={`UAV ND on ${social.name}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </a>
                );
              })}
            </div>
          </div>
        </div>

        <div className="border-t border-white/30 pt-[22px] flex flex-col md:flex-row md:items-center justify-between gap-4 font-mono text-[10px] md:text-[11px] tracking-[0.5px] text-white/85">
          <span>© {currentYear} UAV ND — UNIVERSITY OF NOTRE DAME</span>
          <span>PRECISION · RESTRAINT · REALISM</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
